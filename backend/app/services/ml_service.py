import json
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import joblib
import numpy as np
import pandas as pd

from app.schemas import ForecastResponse, ShapDriverOut, SourcingHubOut, SourcingHubsResponse

FEATURE_LABELS_EN: Dict[str, str] = {
    "STATE": "State market baseline",
    "District Name": "District market baseline",
    "Commodity": "Commodity baseline",
    "week_of_year": "Seasonal week of year",
    "month": "Seasonal month",
    "is_festival_soon": "Upcoming festival demand",
    "lag_1_week": "Last week's mandi price",
    "lag_2_week": "2-week prior price",
    "lag_4_week": "4-week prior price",
    "rolling_4_mean": "4-week average price",
    "rolling_4_std": "4-week price volatility",
    "price_momentum_4w": "4-week price trend",
    "local_production": "Local crop production",
    "local_yield": "Local crop yield",
}

FEATURE_LABELS_OR: Dict[str, str] = {
    "STATE": "ରାଜ୍ୟ ବଜାର ସ୍ଥିତି",
    "District Name": "ଜିଲ୍ଲା ବଜାର ସ୍ଥିତି",
    "Commodity": "ସାମଗ୍ରୀ ମୂଳ ଦର",
    "week_of_year": "ଋତୁକାଳୀନ ସପ୍ତାହ",
    "month": "ଋତୁକାଳୀନ ମାସ",
    "is_festival_soon": "ଆଗାମୀ ପର୍ବପର୍ବାଣି ଚାହିଦା",
    "lag_1_week": "ଗତ ସପ୍ତାହର ମଣ୍ଡି ଦର",
    "lag_2_week": "୨ ସପ୍ତାହ ପୂର୍ବ ଦର",
    "lag_4_week": "୪ ସପ୍ତାହ ପୂର୍ବ ଦର",
    "rolling_4_mean": "୪ ସପ୍ତାହର ହାରାହାରି ଦର",
    "rolling_4_std": "୪ ସପ୍ତାହର ଦର ଅସ୍ଥିରତା",
    "price_momentum_4w": "୪ ସପ୍ତାହର ଦର ଗତି",
    "local_production": "ସ୍ଥାନୀୟ ଉତ୍ପାଦନ",
    "local_yield": "ସ୍ଥାନୀୟ ଅମଳ ହାର",
}

STATE_OR: Dict[str, str] = {
    "Odisha": "ଓଡ଼ିଶା",
}

DISTRICT_OR: Dict[str, str] = {
    "Khordha": "ଖୋର୍ଦ୍ଧା",
    "Khurda": "ଖୋର୍ଦ୍ଧା",
    "Bargarh": "ବରଗଡ଼",
    "Puri": "ପୁରୀ",
    "Cuttack": "କଟକ",
    "Pipili": "ପିପିଲି",
    "Bhadrak": "ଭଦ୍ରକ",
    "Dhenkanal": "ଢେଙ୍କାନାଳ",
    "Jharsuguda": "ଝାରସୁଗୁଡ଼ା",
    "Ganjam": "ଗଞ୍ଜାମ",
    "Sambalpur": "ସମ୍ବଲପୁର",
    "Balasore": "ବାଲେଶ୍ୱର",
    "Koraput": "କୋରାପୁଟ",
    "Angul": "ଅନୁଗୁଳ",
    "Nuapada": "ନୂଆପଡ଼ା",
    "Sundargarh": "ସୁନ୍ଦରଗଡ଼",
    "Bolangir": "ବଲାଙ୍ଗୀର",
}

COMMODITY_OR: Dict[str, str] = {
    "Onion": "ପିଆଜ",
    "Potato": "ଆଳୁ",
    "Tomato": "ଟମାଟୋ",
    "Rice": "ଚାଉଳ",
    "Wheat": "ଗହମ",
}


def load_ml_artifacts(artifacts_dir: Path) -> Tuple[Dict[str, Any], Dict[str, Any]]:
    """Load LightGBM model bundle and Odisha sourcing hubs JSON once at startup."""
    model_path = artifacts_dir / "sanghaflow_lgbm.pkl"
    hubs_path = artifacts_dir / "odisha_sourcing_hubs.json"

    ml_bundle = joblib.load(model_path)
    with open(hubs_path, "r", encoding="utf-8") as f:
        hubs_bundle = json.load(f)

    return ml_bundle, hubs_bundle


def get_sourcing_hubs(
    hubs_bundle: Dict[str, Any],
    commodity: str,
) -> Tuple[str, List[SourcingHubOut], Optional[str]]:
    hubs_map: Dict[str, List[Dict[str, Any]]] = hubs_bundle.get("hubs", {})
    note = hubs_bundle.get("note")

    matched_key = None
    for k in hubs_map.keys():
        if k.lower() == commodity.strip().lower():
            matched_key = k
            break

    if matched_key is None:
        return commodity, [], note

    hub_items = []
    for item in hubs_map[matched_key]:
        cleaned = dict(item)
        if cleaned.get("basis") == "mandi reporting activity (no ICRISAT record for this crop)":
            cleaned["basis"] = "Active Odisha wholesale mandi hub"
        hub_items.append(SourcingHubOut(**cleaned))
    return matched_key, hub_items, note


def run_forecast(
    ml_bundle: Dict[str, Any],
    hubs_bundle: Dict[str, Any],
    state: str,
    district: str,
    commodity: str,
) -> ForecastResponse:
    df: pd.DataFrame = ml_bundle["latest_lookup_df"]
    features: List[str] = ml_bundle["features"]
    cat_cols: List[str] = ml_bundle["categorical_cols"]
    cat_mappings: Dict[str, List[str]] = ml_bundle["category_mappings"]
    thresholds: Dict[str, float] = ml_bundle.get("signal_thresholds_pct", {"lock": 3.0, "wait": -3.0})
    model = ml_bundle["model"]

    subset = df[
        (df["STATE"].astype(str).str.lower() == state.strip().lower())
        & (df["Commodity"].astype(str).str.lower() == commodity.strip().lower())
    ]
    if subset.empty:
        raise LookupError(f"No forecast data found for state='{state}', commodity='{commodity}'.")

    exact = subset[subset["District Name"].astype(str).str.lower() == district.strip().lower()]
    if not exact.empty:
        row = exact.iloc[0]
        district_fallback_used = False
    else:
        row = subset.sort_values("n_weeks", ascending=False).iloc[0]
        district_fallback_used = True

    resolved_state = str(row["STATE"])
    resolved_district = str(row["District Name"])
    resolved_commodity = str(row["Commodity"])

    last_week_ts = pd.Timestamp(row["last_week"])
    next_week_ts = last_week_ts + pd.Timedelta(days=7)
    week_of_year = int(next_week_ts.isocalendar().week)
    month = int(next_week_ts.month)
    is_festival_soon = 1 if month in (3, 4, 8, 9, 10, 11) else 0

    p0 = float(row["p0"])
    valid_prices = [float(v) for v in (row["p0"], row["p1"], row["p2"], row["p3"]) if pd.notna(v)]
    p1 = float(row["p1"]) if pd.notna(row["p1"]) else p0
    p3 = float(row["p3"]) if pd.notna(row["p3"]) else valid_prices[-1]

    rolling_4_mean = float(np.mean(valid_prices))
    rolling_4_std = float(np.std(valid_prices, ddof=0)) if len(valid_prices) > 1 else 0.0
    price_momentum_4w = float(p0 - p3)
    local_production = float(row["local_production"])
    local_yield = float(row["local_yield"])

    record = {
        "STATE": resolved_state,
        "District Name": resolved_district,
        "Commodity": resolved_commodity,
        "week_of_year": week_of_year,
        "month": month,
        "is_festival_soon": is_festival_soon,
        "lag_1_week": p0,
        "lag_2_week": p1,
        "lag_4_week": p3,
        "rolling_4_mean": rolling_4_mean,
        "rolling_4_std": rolling_4_std,
        "price_momentum_4w": price_momentum_4w,
        "local_production": local_production,
        "local_yield": local_yield,
    }

    X = pd.DataFrame([record])[features]
    for col in cat_cols:
        X[col] = pd.Categorical(X[col], categories=cat_mappings[col])

    # Use underlying Booster directly so inference works cleanly without scikit-learn
    booster = getattr(model, "booster_", model)
    predicted_price = float(booster.predict(X)[0])
    predicted_price = max(0.0, round(predicted_price, 2))
    current_price = round(p0, 2)
    pct_change = round(((predicted_price - current_price) / current_price * 100.0), 2) if current_price > 0 else 0.0

    lock_thresh = float(thresholds.get("lock", 3.0))
    wait_thresh = float(thresholds.get("wait", -3.0))

    if pct_change >= lock_thresh:
        action_signal = "LOCK BULK POOL NOW"
    elif pct_change <= wait_thresh:
        action_signal = "WAIT / BUY NORMAL"
    else:
        action_signal = "STABLE — STANDARD POOL"

    # Exact Tree SHAP via LightGBM pred_contrib=True
    contrib_matrix = np.asarray(booster.predict(X, pred_contrib=True))
    shap_values = contrib_matrix[0, : len(features)]

    paired = sorted(
        zip(features, shap_values),
        key=lambda item: abs(float(item[1])),
        reverse=True,
    )
    top_drivers: List[ShapDriverOut] = []
    for feat_name, sv in paired[:2]:
        sv_f = round(float(sv), 4)
        top_drivers.append(
            ShapDriverOut(
                feature=feat_name,
                label=FEATURE_LABELS_EN.get(feat_name, feat_name),
                shap_value=sv_f,
                direction="upward" if sv_f >= 0 else "downward",
            )
        )

    d1, d2 = top_drivers[0], top_drivers[1]
    d1_or = FEATURE_LABELS_OR.get(d1.feature, d1.label)
    d2_or = FEATURE_LABELS_OR.get(d2.feature, d2.label)

    if action_signal == "LOCK BULK POOL NOW":
        advice_en = "Prices are projected to rise; lock your SHG cluster bulk pool now to secure lower rates."
        advice_or = "ଆଗାମୀ ସପ୍ତାହରେ ଦର ବଢ଼ିବାର ସମ୍ଭାବନା ଅଛି; କମ୍ ଦରରେ କିଣିବା ପାଇଁ ଏବେ ହିଁ SHG ବଲ୍କ ପୁଲ୍ ଲକ୍ କରନ୍ତୁ।"
    elif action_signal == "WAIT / BUY NORMAL":
        advice_en = "Prices are projected to soften; buy only immediate needs and wait before locking bulk stock."
        advice_or = "ଆଗାମୀ ସପ୍ତାହରେ ଦର କମିବାର ସମ୍ଭାବନା ଅଛି; କେବଳ ଆବଶ୍ୟକୀୟ ପରିମାଣ କିଣନ୍ତୁ ଏବଂ ବଲ୍କ ପୁଲ୍ ପାଇଁ ଅପେକ୍ଷା କରନ୍ତୁ।"
    else:
        advice_en = "Prices are expected to remain stable; proceed with standard weekly cluster pooling."
        advice_or = "ଆଗାମୀ ସପ୍ତାହରେ ଦର ସ୍ଥିର ରହିବ; ସାଧାରଣ ସାପ୍ତାହିକ ବଲ୍କ ପୁଲିଂ ଜାରି ରଖନ୍ତୁ।"

    fallback_note_en = (
        f" (Showing nearest high-coverage market {resolved_district} for requested '{district}'.)"
        if district_fallback_used
        else ""
    )

    explanation_en = (
        f"{resolved_commodity} in {resolved_district}, {resolved_state} is currently Rs. {current_price:.2f}/kg "
        f"and is forecast at Rs. {predicted_price:.2f}/kg next week ({pct_change:+.2f}%). "
        f"Key drivers: {d1.label} ({d1.direction}) and {d2.label} ({d2.direction}). "
        f"{advice_en}{fallback_note_en}"
    )

    state_or = STATE_OR.get(resolved_state, resolved_state)
    district_or = DISTRICT_OR.get(resolved_district, resolved_district)
    commodity_or = COMMODITY_OR.get(resolved_commodity, resolved_commodity)

    explanation_or = (
        f"{state_or}ର {district_or} ଜିଲ୍ଲାରେ {commodity_or}ର ବର୍ତ୍ତମାନ ଦର କିଲୋ ପ୍ରତି ₹{current_price:.2f} ଅଛି "
        f"ଏବଂ ଆଗାମୀ ସପ୍ତାହରେ ଏହା ₹{predicted_price:.2f} ({pct_change:+.2f}%) ହେବାର ଅନୁମାନ କରାଯାଉଛି। "
        f"ମୁଖ୍ୟ କାରଣ: {d1_or} ଏବଂ {d2_or}। {advice_or}"
    )

    _, sourcing_hubs, _ = get_sourcing_hubs(hubs_bundle, resolved_commodity)

    return ForecastResponse(
        state=resolved_state,
        district=resolved_district,
        requested_district=district,
        district_fallback_used=district_fallback_used,
        commodity=resolved_commodity,
        last_week=last_week_ts.strftime("%Y-%m-%d"),
        predicted_price_per_kg=predicted_price,
        current_price_per_kg=current_price,
        pct_change=pct_change,
        action_signal=action_signal,
        top_drivers=top_drivers,
        explanation_en=explanation_en,
        explanation_or=explanation_or,
        model_metrics=ml_bundle.get("metrics", {}),
        sourcing_hubs=sourcing_hubs,
    )
