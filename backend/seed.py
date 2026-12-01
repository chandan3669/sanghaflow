"""Idempotent seed script for SanghaFlow Odisha SHG clusters, products, BOMs, and sample plans."""

from datetime import date, timedelta
from app.database import Base, SessionLocal, engine
from app.models import Product, ProductBOM, RawMaterial, SHG
from app.schemas import ProductionPlanCreate
from app.services.bom_pool_engine import create_plan_and_update_pools


def current_week_monday() -> str:
    today = date.today()
    monday = today - timedelta(days=today.weekday())
    return monday.isoformat()


SHG_SEED = [
    {"name": "Maa Tarini SHG", "cluster_block": "Khordha", "district": "Khordha", "member_count": 14, "contact_phone": "+91-9437011001"},
    {"name": "Maa Mangala SHG", "cluster_block": "Khordha", "district": "Khordha", "member_count": 12, "contact_phone": "+91-9437011002"},
    {"name": "Jaya Jagannath SHG", "cluster_block": "Khordha", "district": "Khordha", "member_count": 15, "contact_phone": "+91-9437011003"},
    {"name": "Maa Samaleswari SHG", "cluster_block": "Puri", "district": "Puri", "member_count": 11, "contact_phone": "+91-9437011004"},
    {"name": "Subhadra Shakti SHG", "cluster_block": "Puri", "district": "Puri", "member_count": 13, "contact_phone": "+91-9437011005"},
    {"name": "Pipili Chandua SHG", "cluster_block": "Pipili", "district": "Puri", "member_count": 16, "contact_phone": "+91-9437011006"},
    {"name": "Maa Sarala SHG", "cluster_block": "Pipili", "district": "Puri", "member_count": 12, "contact_phone": "+91-9437011007"},
    {"name": "Bhubaneswari SHG", "cluster_block": "Pipili", "district": "Puri", "member_count": 10, "contact_phone": "+91-9437011008"},
    {"name": "Maa Chandi SHG", "cluster_block": "Cuttack", "district": "Cuttack", "member_count": 14, "contact_phone": "+91-9437011009"},
    {"name": "Mahanadi Mahila Mandal", "cluster_block": "Cuttack", "district": "Cuttack", "member_count": 15, "contact_phone": "+91-9437011010"},
]

RAW_MATERIALS_SEED = [
    {"name": "Ragi Flour (Mandia)", "commodity_key": None, "unit": "kg", "retail_price_per_kg": 58.0, "wholesale_price_per_kg": 44.0, "moq_kg": 100.0, "supplier_name": "Koraput Millet Collective"},
    {"name": "Jaggery (Gur)", "commodity_key": None, "unit": "kg", "retail_price_per_kg": 65.0, "wholesale_price_per_kg": 50.0, "moq_kg": 80.0, "supplier_name": "Nayagarh Sugarcane Co-op"},
    {"name": "Desi Ghee / Groundnut Oil", "commodity_key": None, "unit": "kg", "retail_price_per_kg": 180.0, "wholesale_price_per_kg": 145.0, "moq_kg": 50.0, "supplier_name": "Cuttack Agro Mill"},
    {"name": "Whole Wheat Flour (Atta)", "commodity_key": "Wheat", "unit": "kg", "retail_price_per_kg": 42.0, "wholesale_price_per_kg": 33.0, "moq_kg": 120.0, "supplier_name": "Sambalpur Grain Mandi"},
    {"name": "Raw Mango (Kancha Amba)", "commodity_key": None, "unit": "kg", "retail_price_per_kg": 55.0, "wholesale_price_per_kg": 38.0, "moq_kg": 100.0, "supplier_name": "Dhenkanal Mango Growers"},
    {"name": "Mustard Oil", "commodity_key": None, "unit": "kg", "retail_price_per_kg": 165.0, "wholesale_price_per_kg": 132.0, "moq_kg": 60.0, "supplier_name": "Balasore Oil Mill"},
    {"name": "Urad Dal (Biri)", "commodity_key": None, "unit": "kg", "retail_price_per_kg": 135.0, "wholesale_price_per_kg": 108.0, "moq_kg": 100.0, "supplier_name": "Bargarh Pulse Traders"},
    {"name": "Raw Turmeric (Haldi)", "commodity_key": None, "unit": "kg", "retail_price_per_kg": 110.0, "wholesale_price_per_kg": 82.0, "moq_kg": 120.0, "supplier_name": "Kandhamal Spice FPO"},
    {"name": "Spice & Salt Mix (Jeera-Chili-Salt)", "commodity_key": None, "unit": "kg", "retail_price_per_kg": 140.0, "wholesale_price_per_kg": 105.0, "moq_kg": 40.0, "supplier_name": "Cuttack Malgodown Spices"},
    {"name": "Cardamom & Sesame Seeds", "commodity_key": None, "unit": "kg", "retail_price_per_kg": 220.0, "wholesale_price_per_kg": 175.0, "moq_kg": 30.0, "supplier_name": "Cuttack Malgodown Spices"},
]

PRODUCTS_SEED = [
    {
        "name": "Ragi Laddu",
        "category": "Millet Sweets",
        "selling_price_per_kg": 240.0,
        "packaging_cost_per_kg": 18.0,
        "bom": [
            ("Ragi Flour (Mandia)", 0.55, 4.0),
            ("Jaggery (Gur)", 0.35, 3.0),
            ("Desi Ghee / Groundnut Oil", 0.12, 2.0),
            ("Cardamom & Sesame Seeds", 0.05, 2.0),
        ],
    },
    {
        "name": "Millet Cookies",
        "category": "Bakery",
        "selling_price_per_kg": 260.0,
        "packaging_cost_per_kg": 22.0,
        "bom": [
            ("Ragi Flour (Mandia)", 0.45, 5.0),
            ("Whole Wheat Flour (Atta)", 0.25, 3.0),
            ("Jaggery (Gur)", 0.25, 2.0),
            ("Desi Ghee / Groundnut Oil", 0.15, 2.0),
        ],
    },
    {
        "name": "Mango Pickle",
        "category": "Pickles & Preserves",
        "selling_price_per_kg": 190.0,
        "packaging_cost_per_kg": 25.0,
        "bom": [
            ("Raw Mango (Kancha Amba)", 0.70, 10.0),
            ("Mustard Oil", 0.22, 3.0),
            ("Spice & Salt Mix (Jeera-Chili-Salt)", 0.15, 2.0),
        ],
    },
    {
        "name": "Urad Papad",
        "category": "Traditional Snacks",
        "selling_price_per_kg": 210.0,
        "packaging_cost_per_kg": 16.0,
        "bom": [
            ("Urad Dal (Biri)", 0.85, 5.0),
            ("Spice & Salt Mix (Jeera-Chili-Salt)", 0.08, 2.0),
            ("Mustard Oil", 0.04, 2.0),
        ],
    },
    {
        "name": "Badi",
        "category": "Sun-Dried Staples",
        "selling_price_per_kg": 175.0,
        "packaging_cost_per_kg": 14.0,
        "bom": [
            ("Urad Dal (Biri)", 0.90, 6.0),
            ("Spice & Salt Mix (Jeera-Chili-Salt)", 0.06, 2.0),
        ],
    },
    {
        "name": "Turmeric Powder",
        "category": "Spices",
        "selling_price_per_kg": 220.0,
        "packaging_cost_per_kg": 15.0,
        "bom": [
            ("Raw Turmeric (Haldi)", 1.15, 8.0),
        ],
    },
]


def run_seed() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # 1. Seed SHGs
        shg_map = {}
        for item in SHG_SEED:
            obj = db.query(SHG).filter(SHG.name == item["name"]).first()
            if obj is None:
                obj = SHG(**item, state="Odisha")
                db.add(obj)
                db.flush()
            shg_map[obj.name] = obj

        # 2. Seed Raw Materials
        rm_map = {}
        for item in RAW_MATERIALS_SEED:
            obj = db.query(RawMaterial).filter(RawMaterial.name == item["name"]).first()
            if obj is None:
                obj = RawMaterial(**item)
                db.add(obj)
                db.flush()
            rm_map[obj.name] = obj

        # 3. Seed Products & BOMs
        prod_map = {}
        for p_data in PRODUCTS_SEED:
            prod = db.query(Product).filter(Product.name == p_data["name"]).first()
            if prod is None:
                prod = Product(
                    name=p_data["name"],
                    category=p_data["category"],
                    selling_price_per_kg=p_data["selling_price_per_kg"],
                    packaging_cost_per_kg=p_data["packaging_cost_per_kg"],
                    unit="kg",
                )
                db.add(prod)
                db.flush()
            prod_map[prod.name] = prod

            for rm_name, qty_per_kg, wastage_pct in p_data["bom"]:
                rm = rm_map[rm_name]
                bom = (
                    db.query(ProductBOM)
                    .filter(
                        ProductBOM.product_id == prod.id,
                        ProductBOM.raw_material_id == rm.id,
                    )
                    .first()
                )
                if bom is None:
                    bom = ProductBOM(
                        product_id=prod.id,
                        raw_material_id=rm.id,
                        qty_per_kg_product=qty_per_kg,
                        wastage_pct=wastage_pct,
                    )
                    db.add(bom)

        db.commit()

        # 4. Seed sample production plans for current week
        # Designed to create both MOQ-unlocked pools and near-MOQ (~80-90%) pools
        week = current_week_monday()
        sample_plans = [
            # Khordha cluster: Ragi Laddu (140 + 80 = 220 kg) + Millet Cookies (120 kg)
            # -> Ragi Flour: 220*0.55*1.04 + 120*0.45*1.05 = 125.84 + 56.7 = 182.54 kg (MOQ 100 -> UNLOCKED)
            # -> Jaggery: 220*0.35*1.03 + 120*0.25*1.02 = 79.31 + 30.6 = 109.91 kg (MOQ 80 -> UNLOCKED)
            # -> Desi Ghee: 220*0.12*1.02 + 120*0.15*1.02 = 26.93 + 18.36 = 45.29 kg (MOQ 50 -> 90.58% NEAR MOQ!)
            ("seed-plan-khordha-01", "Maa Tarini SHG", "Ragi Laddu", 140.0),
            ("seed-plan-khordha-02", "Maa Mangala SHG", "Ragi Laddu", 80.0),
            ("seed-plan-khordha-03", "Jaya Jagannath SHG", "Millet Cookies", 120.0),
            # Puri cluster: Mango Pickle (110 kg)
            # -> Raw Mango: 110*0.70*1.10 = 84.7 kg (MOQ 100 -> 84.7% NEAR MOQ!)
            ("seed-plan-puri-01", "Maa Samaleswari SHG", "Mango Pickle", 65.0),
            ("seed-plan-puri-02", "Subhadra Shakti SHG", "Mango Pickle", 45.0),
            # Pipili cluster: Urad Papad (55 kg) + Badi (40 kg)
            # -> Urad Dal: 55*0.85*1.05 + 40*0.90*1.06 = 49.09 + 38.16 = 87.25 kg (MOQ 100 -> 87.25% NEAR MOQ!)
            ("seed-plan-pipili-01", "Pipili Chandua SHG", "Urad Papad", 55.0),
            ("seed-plan-pipili-02", "Maa Sarala SHG", "Badi", 40.0),
            # Cuttack cluster: Turmeric Powder (110 kg)
            # -> Raw Turmeric: 110*1.15*1.08 = 136.62 kg (MOQ 120 -> UNLOCKED!)
            ("seed-plan-cuttack-01", "Maa Chandi SHG", "Turmeric Powder", 60.0),
            ("seed-plan-cuttack-02", "Mahanadi Mahila Mandal", "Turmeric Powder", 50.0),
        ]

        for sync_id, shg_name, prod_name, qty in sample_plans:
            payload = ProductionPlanCreate(
                client_sync_id=sync_id,
                shg_id=shg_map[shg_name].id,
                product_id=prod_map[prod_name].id,
                target_qty_kg=qty,
                target_week=week,
            )
            create_plan_and_update_pools(db, payload)

        print(f"Seeded SanghaFlow database successfully for week {week}.")
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()
