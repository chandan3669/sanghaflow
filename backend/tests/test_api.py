import uuid
import pytest
from fastapi.testclient import TestClient

from app.main import app
from seed import run_seed


@pytest.fixture(scope="module")
def client():
    run_seed()
    with TestClient(app) as test_client:
        yield test_client


def test_health(client: TestClient):
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["ml_loaded"] is True
    assert data["hubs_loaded"] is True


def test_catalog_and_locations(client: TestClient):
    shgs = client.get("/api/v1/shgs")
    assert shgs.status_code == 200
    assert len(shgs.json()) >= 10

    products = client.get("/api/v1/products")
    assert products.status_code == 200
    prods = products.json()
    assert len(prods) >= 6
    assert all(len(p["bom_items"]) >= 1 for p in prods)

    rms = client.get("/api/v1/raw-materials")
    assert rms.status_code == 200
    assert len(rms.json()) >= 10

    meta = client.get("/api/v1/meta/locations")
    assert meta.status_code == 200
    meta_json = meta.json()
    assert "Odisha" in meta_json["states"]
    assert "Odisha" in meta_json["districts_by_state"]
    assert "Onion" in meta_json["commodities"]


def test_live_forecast_shap_en_or_and_hubs(client: TestClient):
    resp = client.get("/api/v1/forecasts?state=Odisha&district=Khordha&commodity=Onion")
    assert resp.status_code == 200
    data = resp.json()

    assert data["state"] == "Odisha"
    assert data["commodity"] == "Onion"
    assert data["requested_district"] == "Khordha"
    assert data["district_fallback_used"] is True
    assert data["predicted_price_per_kg"] > 0
    assert data["current_price_per_kg"] > 0
    assert data["action_signal"] in {
        "LOCK BULK POOL NOW",
        "WAIT / BUY NORMAL",
        "STABLE — STANDARD POOL",
    }
    assert len(data["top_drivers"]) == 2
    assert len(data["explanation_en"]) > 20
    assert len(data["explanation_or"]) > 20
    assert len(data["sourcing_hubs"]) >= 1

    hubs_resp = client.get("/api/v1/sourcing-hubs/Rice")
    assert hubs_resp.status_code == 200
    assert hubs_resp.json()["commodity"] == "Rice"
    assert len(hubs_resp.json()["hubs"]) == 5


def test_auto_bom_moq_unlock_and_idempotency(client: TestClient):
    shgs = client.get("/api/v1/shgs").json()
    khordha_shg = next(s for s in shgs if s["cluster_block"] == "Khordha")
    products = client.get("/api/v1/products").json()
    ragi_laddu = next(p for p in products if p["name"] == "Ragi Laddu")

    sync_id = f"test-plan-{uuid.uuid4().hex[:12]}"
    test_week = "2099-01-05"

    pools_before = client.get(f"/api/v1/pools?cluster_block=Khordha&target_week={test_week}").json()
    ragi_before = next(
        (p["total_qty_kg"] for p in pools_before if "Ragi Flour" in p["raw_material_name"]),
        0.0,
    )

    payload = {
        "client_sync_id": sync_id,
        "shg_id": khordha_shg["id"],
        "product_id": ragi_laddu["id"],
        "target_qty_kg": 200.0,
        "target_week": test_week,
    }

    r1 = client.post("/api/v1/plans", json=payload)
    assert r1.status_code == 200
    d1 = r1.json()
    assert d1["duplicate"] is False
    assert len(d1["bom_decomposition"]) == 4

    ragi_line = next(
        line for line in d1["bom_decomposition"] if "Ragi Flour" in line["raw_material_name"]
    )
    # 200 * 0.55 * 1.04 = 114.4 kg >= 100 kg MOQ
    assert ragi_line["gross_qty_kg"] == pytest.approx(114.4, rel=1e-2)
    assert ragi_line["moq_reached"] is True
    assert ragi_line["moq_progress_pct"] == 100.0

    # Idempotent retry with same client_sync_id
    r2 = client.post("/api/v1/plans", json=payload)
    assert r2.status_code == 200
    d2 = r2.json()
    assert d2["duplicate"] is True
    assert d2["plan"]["id"] == d1["plan"]["id"]

    # Verify pool quantity increased by 114.4 once and did NOT double on retry
    pools = client.get(f"/api/v1/pools?cluster_block=Khordha&target_week={test_week}").json()
    ragi_pool = next(p for p in pools if "Ragi Flour" in p["raw_material_name"])
    assert ragi_pool["total_qty_kg"] == pytest.approx(ragi_before + 114.4, rel=1e-2)
    assert ragi_pool["estimated_savings_inr"] > 0

    summary = client.get(f"/api/v1/pools/summary?cluster_block=Khordha&target_week={test_week}").json()
    assert summary["moq_unlocked_count"] >= 1
    assert summary["total_estimated_savings_inr"] > 0


def test_batch_sync_idempotency(client: TestClient):
    shgs = client.get("/api/v1/shgs").json()
    puri_shg = next(s for s in shgs if s["cluster_block"] == "Puri")
    products = client.get("/api/v1/products").json()
    pickle = next(p for p in products if p["name"] == "Mango Pickle")

    existing_sync_id = f"test-batch-existing-{uuid.uuid4().hex[:10]}"
    new_sync_id = f"test-batch-new-{uuid.uuid4().hex[:10]}"
    week = "2099-02-02"

    # Seed one plan first
    r_seed = client.post(
        "/api/v1/plans",
        json={
            "client_sync_id": existing_sync_id,
            "shg_id": puri_shg["id"],
            "product_id": pickle["id"],
            "target_qty_kg": 50.0,
            "target_week": week,
        },
    )
    assert r_seed.status_code == 200

    batch_payload = {
        "items": [
            {
                "client_sync_id": existing_sync_id,
                "shg_id": puri_shg["id"],
                "product_id": pickle["id"],
                "target_qty_kg": 50.0,
                "target_week": week,
            },
            {
                "client_sync_id": new_sync_id,
                "shg_id": puri_shg["id"],
                "product_id": pickle["id"],
                "target_qty_kg": 80.0,
                "target_week": week,
            },
            {
                "client_sync_id": f"test-batch-bad-{uuid.uuid4().hex[:8]}",
                "shg_id": "non-existent-shg-id",
                "product_id": pickle["id"],
                "target_qty_kg": 20.0,
                "target_week": week,
            },
        ]
    }

    b1 = client.post("/api/v1/sync/batch", json=batch_payload)
    assert b1.status_code == 200
    bd1 = b1.json()
    assert bd1["synced_count"] == 1
    assert bd1["duplicate_count"] == 1
    assert bd1["failed_count"] == 1
    assert len(bd1["updated_pools"]) >= 1

    # Replay same batch -> new_sync_id is now a duplicate
    b2 = client.post("/api/v1/sync/batch", json=batch_payload)
    assert b2.status_code == 200
    bd2 = b2.json()
    assert bd2["synced_count"] == 0
    assert bd2["duplicate_count"] == 2
    assert bd2["failed_count"] == 1


def test_margin_guard(client: TestClient):
    products = client.get("/api/v1/products").json()
    badi = next(p for p in products if p["name"] == "Badi")

    r_retail = client.post(
        "/api/v1/margin-check",
        json={"product_id": badi["id"], "target_qty_kg": 100.0, "use_wholesale_rate": False},
    )
    assert r_retail.status_code == 200
    retail_data = r_retail.json()
    assert retail_data["margin_status"] == "LOW_MARGIN_WARNING"
    assert retail_data["net_margin_pct"] < 15.0
    assert retail_data["margin_uplift_pct"] > 0
    assert retail_data["profit_uplift_inr"] > 0

    r_wholesale = client.post(
        "/api/v1/margin-check",
        json={"product_id": badi["id"], "target_qty_kg": 100.0, "use_wholesale_rate": True},
    )
    assert r_wholesale.status_code == 200
    ws_data = r_wholesale.json()
    assert ws_data["margin_status"] == "HEALTHY"
    assert ws_data["net_margin_pct"] >= 20.0
