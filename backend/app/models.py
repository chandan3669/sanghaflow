import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from app.database import Base


def _uuid() -> str:
    return str(uuid.uuid4())


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class SHG(Base):
    __tablename__ = "shgs"

    id = Column(String(36), primary_key=True, default=_uuid)
    name = Column(String(150), nullable=False, unique=True)
    cluster_block = Column(String(100), nullable=False, index=True)
    district = Column(String(100), nullable=False, index=True)
    state = Column(String(100), nullable=False, default="Odisha")
    member_count = Column(Integer, nullable=False, default=12)
    contact_phone = Column(String(20), nullable=True)
    created_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)

    production_plans = relationship("ProductionPlan", back_populates="shg", cascade="all, delete-orphan")


class Product(Base):
    __tablename__ = "products"

    id = Column(String(36), primary_key=True, default=_uuid)
    name = Column(String(150), nullable=False, unique=True)
    category = Column(String(100), nullable=False)
    selling_price_per_kg = Column(Float, nullable=False)
    packaging_cost_per_kg = Column(Float, nullable=False, default=15.0)
    unit = Column(String(20), nullable=False, default="kg")
    created_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)

    bom_items = relationship("ProductBOM", back_populates="product", cascade="all, delete-orphan")
    production_plans = relationship("ProductionPlan", back_populates="product")


class RawMaterial(Base):
    __tablename__ = "raw_materials"

    id = Column(String(36), primary_key=True, default=_uuid)
    name = Column(String(150), nullable=False, unique=True)
    commodity_key = Column(String(100), nullable=True)
    unit = Column(String(20), nullable=False, default="kg")
    retail_price_per_kg = Column(Float, nullable=False)
    wholesale_price_per_kg = Column(Float, nullable=False)
    moq_kg = Column(Float, nullable=False)
    supplier_name = Column(String(150), nullable=True)
    created_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)

    bom_items = relationship("ProductBOM", back_populates="raw_material")
    bulk_pools = relationship("BulkPool", back_populates="raw_material")


class ProductBOM(Base):
    __tablename__ = "product_boms"
    __table_args__ = (
        UniqueConstraint("product_id", "raw_material_id", name="uq_product_raw_material"),
    )

    id = Column(String(36), primary_key=True, default=_uuid)
    product_id = Column(String(36), ForeignKey("products.id", ondelete="CASCADE"), nullable=False, index=True)
    raw_material_id = Column(String(36), ForeignKey("raw_materials.id", ondelete="CASCADE"), nullable=False, index=True)
    qty_per_kg_product = Column(Float, nullable=False)
    wastage_pct = Column(Float, nullable=False, default=0.0)

    product = relationship("Product", back_populates="bom_items")
    raw_material = relationship("RawMaterial", back_populates="bom_items")


class ProductionPlan(Base):
    __tablename__ = "production_plans"

    id = Column(String(36), primary_key=True, default=_uuid)
    client_sync_id = Column(String(64), nullable=False, unique=True, index=True)
    shg_id = Column(String(36), ForeignKey("shgs.id", ondelete="CASCADE"), nullable=False, index=True)
    product_id = Column(String(36), ForeignKey("products.id", ondelete="CASCADE"), nullable=False, index=True)
    target_qty_kg = Column(Float, nullable=False)
    target_week = Column(String(10), nullable=False, index=True)
    status = Column(String(30), nullable=False, default="PLANNED")
    created_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)

    shg = relationship("SHG", back_populates="production_plans")
    product = relationship("Product", back_populates="production_plans")


class BulkPool(Base):
    __tablename__ = "bulk_pools"
    __table_args__ = (
        UniqueConstraint("cluster_block", "raw_material_id", "target_week", name="uq_pool_cluster_material_week"),
    )

    id = Column(String(36), primary_key=True, default=_uuid)
    cluster_block = Column(String(100), nullable=False, index=True)
    raw_material_id = Column(String(36), ForeignKey("raw_materials.id", ondelete="CASCADE"), nullable=False, index=True)
    target_week = Column(String(10), nullable=False, index=True)
    total_qty_kg = Column(Float, nullable=False, default=0.0)
    moq_kg = Column(Float, nullable=False)
    moq_reached = Column(Boolean, nullable=False, default=False)
    moq_progress_pct = Column(Float, nullable=False, default=0.0)
    estimated_savings_inr = Column(Float, nullable=False, default=0.0)
    potential_savings_inr = Column(Float, nullable=False, default=0.0)
    contributing_shg_count = Column(Integer, nullable=False, default=0)
    status = Column(String(30), nullable=False, default="COLLECTING")
    updated_at = Column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)

    raw_material = relationship("RawMaterial", back_populates="bulk_pools")


class DemandForecast(Base):
    __tablename__ = "demand_forecasts"

    id = Column(String(36), primary_key=True, default=_uuid)
    state = Column(String(100), nullable=False, index=True)
    district = Column(String(100), nullable=False, index=True)
    commodity = Column(String(100), nullable=False, index=True)
    predicted_price_per_kg = Column(Float, nullable=False)
    current_price_per_kg = Column(Float, nullable=False)
    pct_change = Column(Float, nullable=False)
    action_signal = Column(String(50), nullable=False)
    explanation_en = Column(Text, nullable=False)
    explanation_or = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)
