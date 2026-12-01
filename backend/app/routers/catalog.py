from typing import List
from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Product, ProductBOM, RawMaterial, SHG
from app.schemas import (
    LocationsMetaOut,
    ProductBOMItemOut,
    ProductOut,
    RawMaterialOut,
    SHGOut,
)

router = APIRouter(prefix="/api/v1", tags=["Catalog & Metadata"])


@router.get("/shgs", response_model=List[SHGOut])
def list_shgs(db: Session = Depends(get_db)):
    return db.query(SHG).order_by(SHG.cluster_block, SHG.name).all()


@router.get("/products", response_model=List[ProductOut])
def list_products(db: Session = Depends(get_db)):
    products = (
        db.query(Product)
        .options(joinedload(Product.bom_items).joinedload(ProductBOM.raw_material))
        .order_by(Product.name)
        .all()
    )
    result: List[ProductOut] = []
    for p in products:
        bom_out = [
            ProductBOMItemOut(
                id=b.id,
                raw_material_id=b.raw_material_id,
                raw_material_name=b.raw_material.name,
                unit=b.raw_material.unit,
                qty_per_kg_product=b.qty_per_kg_product,
                wastage_pct=b.wastage_pct,
                retail_price_per_kg=b.raw_material.retail_price_per_kg,
                wholesale_price_per_kg=b.raw_material.wholesale_price_per_kg,
            )
            for b in p.bom_items
        ]
        result.append(
            ProductOut(
                id=p.id,
                name=p.name,
                category=p.category,
                selling_price_per_kg=p.selling_price_per_kg,
                packaging_cost_per_kg=p.packaging_cost_per_kg,
                unit=p.unit,
                bom_items=bom_out,
            )
        )
    return result


@router.get("/raw-materials", response_model=List[RawMaterialOut])
def list_raw_materials(db: Session = Depends(get_db)):
    return db.query(RawMaterial).order_by(RawMaterial.name).all()


@router.get("/meta/locations", response_model=LocationsMetaOut)
def get_locations_metadata(request: Request):
    ml_bundle = request.app.state.ml_bundle
    df = ml_bundle["latest_lookup_df"]

    states = sorted(df["STATE"].dropna().astype(str).unique().tolist())
    districts_by_state = {}
    for st in states:
        dists = sorted(
            df.loc[df["STATE"] == st, "District Name"]
            .dropna()
            .astype(str)
            .unique()
            .tolist()
        )
        districts_by_state[st] = dists

    commodities = sorted(df["Commodity"].dropna().astype(str).unique().tolist())

    return LocationsMetaOut(
        states=states,
        districts_by_state=districts_by_state,
        commodities=commodities,
    )
