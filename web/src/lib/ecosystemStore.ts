"use client";

import { useEffect, useState } from "react";
import { CANONICAL_PRODUCTS } from "./catalog";

export type VehicleType =
  | "Mini Truck (Tata Ace)"
  | "Pickup Van"
  | "3-Wheeler Cargo Auto"
  | "Medium Truck";

export type OrderStatus = "pending_admin" | "assigned" | "in_transit" | "delivered";

export interface ShgInventoryItem {
  id: string;
  shg_name: string;
  district: string;
  product_name_en: string;
  product_name_or: string;
  category: string;
  available_qty: number;
  unit: string;
  base_price_per_unit: number;
  image: string;
}

export interface VendorOrder {
  id: string;
  vendor_name: string;
  vendor_shop: string;
  product_id: string;
  product_name: string;
  requested_qty: number;
  preferred_shg: string;
  assigned_shg: string;
  needs_transport: boolean;
  vendor_total: number;
  shg_payout: number;
  admin_profit: number;
  status: OrderStatus;
  assigned_vehicle_id: string | null;
  created_at: string;
}

export interface TransportVehicle {
  id: string;
  owner_name: string;
  phone: string;
  vehicle_type: VehicleType;
  vehicle_number: string;
  capacity_kg: number;
  base_district: string;
  rate_per_trip: number;
  status: "available" | "assigned" | "in_transit";
  current_location: string;
  route_progress: number;
  eta: string;
}

export interface TransportCheckpoint {
  label: string;
  time: string;
  done: boolean;
}

export interface TransportRequest {
  id: string;
  requester_role: "shg" | "vendor";
  requester_name: string;
  pickup_location: string;
  drop_location: string;
  cargo_details: string;
  weight_kg: number;
  preferred_date: string;
  assigned_vehicle_id: string | null;
  customer_fee: number;
  driver_payout: number;
  admin_transport_profit: number;
  status: OrderStatus;
  checkpoints: TransportCheckpoint[];
}

export interface MelaEvent {
  id: string;
  title_en: string;
  title_or: string;
  location: string;
  date_range: string;
  stall_fee: number;
  description_en: string;
  description_or: string;
  registered_shgs: string[];
  active: boolean;
}

export interface EcosystemState {
  shgInventory: ShgInventoryItem[];
  vendorOrders: VendorOrder[];
  vehicles: TransportVehicle[];
  transportRequests: TransportRequest[];
  melas: MelaEvent[];
}

const STORAGE_KEY = "sanghaflow_ecosystem_v3";
const SYNC_EVENT = "sanghaflow-ecosystem-update";

const INITIAL_STOCK_BY_SLUG: Record<string, number> = {
  mango_pickle: 180,
  ragi_laddu: 240,
  millet_cookies: 150,
  badi: 320,
  turmeric_powder: 210,
  urad_papad: 190,
};

export const INITIAL_ECOSYSTEM_STATE: EcosystemState = {
  shgInventory: CANONICAL_PRODUCTS.map((p) => ({
    id: p.id,
    shg_name: p.default_shg,
    district: p.default_district,
    product_name_en: p.name_en,
    product_name_or: p.name_or,
    category: p.category,
    available_qty: INITIAL_STOCK_BY_SLUG[p.slug] ?? 150,
    unit: p.unit,
    base_price_per_unit: p.selling_price_per_kg,
    image: p.image,
  })),
  vendorOrders: [
    {
      id: "ord-101",
      vendor_name: "Ramesh Mohanty",
      vendor_shop: "Utkal Fresh Mart",
      product_id: "prod-mango-pickle",
      product_name: "Mango Pickle",
      requested_qty: 50,
      preferred_shg: "Maa Tarini SHG",
      assigned_shg: "Maa Tarini SHG",
      needs_transport: true,
      vendor_total: 10640,
      shg_payout: 9500,
      admin_profit: 1140,
      status: "in_transit",
      assigned_vehicle_id: "veh-1",
      created_at: "2026-12-12 09:00 AM",
    },
    {
      id: "ord-102",
      vendor_name: "Ramesh Mohanty",
      vendor_shop: "Utkal Fresh Mart",
      product_id: "prod-ragi-laddu",
      product_name: "Ragi Laddu",
      requested_qty: 40,
      preferred_shg: "Maa Mangala SHG",
      assigned_shg: "",
      needs_transport: true,
      vendor_total: 10752,
      shg_payout: 9600,
      admin_profit: 1152,
      status: "pending_admin",
      assigned_vehicle_id: null,
      created_at: "2026-12-12 11:30 AM",
    },
  ],
  vehicles: [
    {
      id: "veh-1",
      owner_name: "Odisha Rural Logistics",
      phone: "+91 94370 11223",
      vehicle_type: "Mini Truck (Tata Ace)",
      vehicle_number: "OD-02-AB-4521",
      capacity_kg: 750,
      base_district: "Khordha",
      rate_per_trip: 1400,
      status: "in_transit",
      current_location: "On NH-16 (Khordha Bypass)",
      route_progress: 65,
      eta: "35 mins",
    },
    {
      id: "veh-2",
      owner_name: "Kalinga Agro Movers",
      phone: "+91 98610 44556",
      vehicle_type: "Pickup Van",
      vehicle_number: "OD-05-CD-8812",
      capacity_kg: 1200,
      base_district: "Cuttack",
      rate_per_trip: 1900,
      status: "available",
      current_location: "Cuttack Badambadi Hub",
      route_progress: 0,
      eta: "Ready",
    },
    {
      id: "veh-3",
      owner_name: "Subhadra Cargo Seva",
      phone: "+91 93380 77889",
      vehicle_type: "3-Wheeler Cargo Auto",
      vehicle_number: "OD-13-EF-3304",
      capacity_kg: 450,
      base_district: "Puri",
      rate_per_trip: 850,
      status: "available",
      current_location: "Pipili Craft Chowk",
      route_progress: 0,
      eta: "Ready",
    },
  ],
  transportRequests: [
    {
      id: "tr-201",
      requester_role: "vendor",
      requester_name: "Utkal Fresh Mart (Order #ord-101)",
      pickup_location: "Maa Tarini SHG Hub, Khordha",
      drop_location: "Saheed Nagar, Bhubaneswar",
      cargo_details: "50 kg Mango Pickle Jars",
      weight_kg: 55,
      preferred_date: "2026-12-12",
      assigned_vehicle_id: "veh-1",
      customer_fee: 1750,
      driver_payout: 1400,
      admin_transport_profit: 350,
      status: "in_transit",
      checkpoints: [
        { label: "Pickup Done (Khordha SHG)", time: "09:15 AM", done: true },
        { label: "On NH-16 (Khordha Bypass)", time: "10:40 AM", done: true },
        { label: "Delivered to Bhubaneswar", time: "ETA 12:15 PM", done: false },
      ],
    },
    {
      id: "tr-202",
      requester_role: "shg",
      requester_name: "Maa Tarini SHG",
      pickup_location: "Jatni Block Godown, Khordha",
      drop_location: "Unit-1 Haat, Bhubaneswar",
      cargo_details: "80 kg Ragi & Mustard Oil Raw Stock",
      weight_kg: 80,
      preferred_date: "2026-12-13",
      assigned_vehicle_id: null,
      customer_fee: 1600,
      driver_payout: 1250,
      admin_transport_profit: 350,
      status: "pending_admin",
      checkpoints: [
        { label: "Pickup Scheduled", time: "Pending", done: false },
        { label: "In Transit", time: "Pending", done: false },
        { label: "Delivered", time: "Pending", done: false },
      ],
    },
  ],
  melas: [
    {
      id: "mela-1",
      title_en: "Odisha State Mission Shakti Mela",
      title_or: "ଓଡ଼ିଶା ରାଜ୍ୟ ମିଶନ ଶକ୍ତି ମେଳା",
      location: "IDCO Exhibition Ground, Bhubaneswar",
      date_range: "Dec 20 – Dec 28, 2026",
      stall_fee: 0,
      description_en:
        "Flagship state-level SHG exhibition with free pavilion stalls for pickles, millets, and handlooms.",
      description_or:
        "ଆଚାର, ମାଣ୍ଡିଆ ଏବଂ ହସ୍ତତନ୍ତ ସାମଗ୍ରୀ ପାଇଁ ମାଗଣା ଷ୍ଟଲ୍ ସହିତ ରାଜ୍ୟସ୍ତରୀୟ ମେଳା।",
      registered_shgs: ["Maa Mangala SHG", "Subhadra Handloom SHG"],
      active: true,
    },
    {
      id: "mela-2",
      title_en: "Konark Millet & Craft Mahotsav",
      title_or: "କୋଣାର୍କ ମାଣ୍ଡିଆ ଓ ହସ୍ତଶିଳ୍ପ ମହୋତ୍ସବ",
      location: "Chandrabhaga Fair Ground, Puri",
      date_range: "Jan 05 – Jan 10, 2027",
      stall_fee: 500,
      description_en:
        "High-footfall winter tourist showcase focused on Odisha Millet Mission snacks and Pipili crafts.",
      description_or:
        "ଶୀତକାଳୀନ ପର୍ଯ୍ୟଟକଙ୍କ ପାଇଁ ମାଣ୍ଡିଆ ଖାଦ୍ୟ ଓ ପିପିଲି ହସ୍ତଶିଳ୍ପ ପ୍ରଦର୍ଶନୀ।",
      registered_shgs: ["Maa Tarini SHG"],
      active: true,
    },
    {
      id: "mela-3",
      title_en: "Cuttack Silver City SHG Haat",
      title_or: "କଟକ ରୌପ୍ୟ ନଗରୀ SHG ହାଟ",
      location: "Bali Yatra Lower Ground, Cuttack",
      date_range: "Jan 18 – Jan 24, 2027",
      stall_fee: 300,
      description_en:
        "Regional wholesale & retail buyer-seller meet connecting SHGs with Cuttack grocery chains.",
      description_or:
        "SHG ଏବଂ କଟକ ପାଇକାରୀ ବ୍ୟବସାୟୀଙ୍କ ମଧ୍ୟରେ ସିଧାସଳଖ କ୍ରୟ-ବିକ୍ରୟ ମେଳା।",
      registered_shgs: [],
      active: true,
    },
  ],
};

export function loadEcosystemState(): EcosystemState {
  if (typeof window === "undefined") return INITIAL_ECOSYSTEM_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_ECOSYSTEM_STATE));
      return INITIAL_ECOSYSTEM_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<EcosystemState>;
    return {
      shgInventory: parsed.shgInventory ?? INITIAL_ECOSYSTEM_STATE.shgInventory,
      vendorOrders: parsed.vendorOrders ?? INITIAL_ECOSYSTEM_STATE.vendorOrders,
      vehicles: parsed.vehicles ?? INITIAL_ECOSYSTEM_STATE.vehicles,
      transportRequests:
        parsed.transportRequests ?? INITIAL_ECOSYSTEM_STATE.transportRequests,
      melas: parsed.melas ?? INITIAL_ECOSYSTEM_STATE.melas,
    };
  } catch {
    return INITIAL_ECOSYSTEM_STATE;
  }
}

export function saveEcosystemState(next: EcosystemState): EcosystemState {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(SYNC_EVENT));
    } catch {
      // ignore storage quota errors
    }
  }
  return next;
}

export function updateEcosystemState(
  updater: (prev: EcosystemState) => EcosystemState
): EcosystemState {
  const current = loadEcosystemState();
  const next = updater(current);
  return saveEcosystemState(next);
}

export function useEcosystemStore() {
  const [state, setState] = useState<EcosystemState>(() => loadEcosystemState());

  useEffect(() => {
    const sync = () => setState(loadEcosystemState());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(SYNC_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(SYNC_EVENT, sync);
    };
  }, []);

  const placeVendorOrder = (input: {
    vendor_name: string;
    vendor_shop: string;
    product: ShgInventoryItem;
    requested_qty: number;
    needs_transport: boolean;
  }) => {
    const baseTotal = input.requested_qty * input.product.base_price_per_unit;
    const vendorTotal = Math.round(baseTotal * 1.12);
    const adminProfit = vendorTotal - baseTotal;
    const orderId = `ord-${Date.now().toString().slice(-4)}`;

    updateEcosystemState((prev) => ({
      ...prev,
      vendorOrders: [
        {
          id: orderId,
          vendor_name: input.vendor_name,
          vendor_shop: input.vendor_shop,
          product_id: input.product.id,
          product_name: input.product.product_name_en,
          requested_qty: input.requested_qty,
          preferred_shg: input.product.shg_name,
          assigned_shg: "",
          needs_transport: input.needs_transport,
          vendor_total: vendorTotal,
          shg_payout: baseTotal,
          admin_profit: adminProfit,
          status: "pending_admin",
          assigned_vehicle_id: null,
          created_at: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        ...prev.vendorOrders,
      ],
    }));
  };

  const assignVendorOrder = (input: {
    orderId: string;
    assigned_shg: string;
    vendor_total: number;
    shg_payout: number;
    assigned_vehicle_id: string | null;
    status: OrderStatus;
  }) => {
    updateEcosystemState((prev) => {
      const vehicles = prev.vehicles.map((v) =>
        input.assigned_vehicle_id && v.id === input.assigned_vehicle_id
          ? {
              ...v,
              status:
                input.status === "delivered"
                  ? ("available" as const)
                  : input.status === "in_transit"
                    ? ("in_transit" as const)
                    : ("assigned" as const),
            }
          : v
      );

      return {
        ...prev,
        vehicles,
        vendorOrders: prev.vendorOrders.map((o) =>
          o.id === input.orderId
            ? {
                ...o,
                assigned_shg: input.assigned_shg,
                vendor_total: input.vendor_total,
                shg_payout: input.shg_payout,
                admin_profit: input.vendor_total - input.shg_payout,
                assigned_vehicle_id: input.assigned_vehicle_id,
                status: input.status,
              }
            : o
        ),
      };
    });
  };

  const listVehicle = (input: {
    owner_name: string;
    phone: string;
    vehicle_type: VehicleType;
    vehicle_number: string;
    capacity_kg: number;
    base_district: string;
    rate_per_trip: number;
  }) => {
    const vehicleId = `veh-${Date.now().toString().slice(-4)}`;
    updateEcosystemState((prev) => ({
      ...prev,
      vehicles: [
        {
          id: vehicleId,
          owner_name: input.owner_name,
          phone: input.phone,
          vehicle_type: input.vehicle_type,
          vehicle_number: input.vehicle_number.toUpperCase(),
          capacity_kg: input.capacity_kg,
          base_district: input.base_district,
          rate_per_trip: input.rate_per_trip,
          status: "available",
          current_location: `${input.base_district} Local Stand`,
          route_progress: 0,
          eta: "Ready",
        },
        ...prev.vehicles,
      ],
    }));
  };

  const submitTransportRequest = (input: {
    requester_role: "shg" | "vendor";
    requester_name: string;
    pickup_location: string;
    drop_location: string;
    cargo_details: string;
    weight_kg: number;
    preferred_date: string;
  }) => {
    const reqId = `tr-${Date.now().toString().slice(-4)}`;
    const estDriver = Math.max(800, Math.round(input.weight_kg * 12));
    const estCustomer = Math.round(estDriver * 1.2);
    updateEcosystemState((prev) => ({
      ...prev,
      transportRequests: [
        {
          id: reqId,
          requester_role: input.requester_role,
          requester_name: input.requester_name,
          pickup_location: input.pickup_location,
          drop_location: input.drop_location,
          cargo_details: input.cargo_details,
          weight_kg: input.weight_kg,
          preferred_date: input.preferred_date,
          assigned_vehicle_id: null,
          customer_fee: estCustomer,
          driver_payout: estDriver,
          admin_transport_profit: estCustomer - estDriver,
          status: "pending_admin",
          checkpoints: [
            { label: `Pickup (${input.pickup_location})`, time: "Pending", done: false },
            { label: "In Transit on Highway", time: "Pending", done: false },
            { label: `Delivered (${input.drop_location})`, time: "Pending", done: false },
          ],
        },
        ...prev.transportRequests,
      ],
    }));
  };

  const assignTransportRequest = (input: {
    requestId: string;
    vehicleId: string | null;
    customer_fee: number;
    driver_payout: number;
    status: OrderStatus;
  }) => {
    updateEcosystemState((prev) => {
      const vehicles = prev.vehicles.map((v) =>
        input.vehicleId && v.id === input.vehicleId
          ? {
              ...v,
              status:
                input.status === "in_transit"
                  ? ("in_transit" as const)
                  : input.status === "delivered"
                    ? ("available" as const)
                    : ("assigned" as const),
              route_progress:
                input.status === "delivered"
                  ? 100
                  : input.status === "in_transit"
                    ? Math.max(v.route_progress, 45)
                    : 10,
            }
          : v
      );

      return {
        ...prev,
        vehicles,
        transportRequests: prev.transportRequests.map((tr) =>
          tr.id === input.requestId
            ? {
                ...tr,
                assigned_vehicle_id: input.vehicleId,
                customer_fee: input.customer_fee,
                driver_payout: input.driver_payout,
                admin_transport_profit: input.customer_fee - input.driver_payout,
                status: input.status,
                checkpoints: tr.checkpoints.map((cp, idx) =>
                  input.status === "delivered"
                    ? { ...cp, done: true, time: cp.time === "Pending" ? "Completed" : cp.time }
                    : input.status === "in_transit" && idx === 0
                      ? { ...cp, done: true, time: cp.time === "Pending" ? "Done" : cp.time }
                      : cp
                ),
              }
            : tr
        ),
      };
    });
  };

  const updateTripProgress = (input: {
    requestId?: string;
    vehicleId: string;
    current_location: string;
    route_progress: number;
    eta: string;
    status: OrderStatus;
    checkpointIndex?: number;
  }) => {
    updateEcosystemState((prev) => ({
      ...prev,
      vehicles: prev.vehicles.map((v) =>
        v.id === input.vehicleId
          ? {
              ...v,
              current_location: input.current_location,
              route_progress: input.route_progress,
              eta: input.eta,
              status:
                input.status === "delivered"
                  ? "available"
                  : input.status === "in_transit"
                    ? "in_transit"
                    : "assigned",
            }
          : v
      ),
      transportRequests: prev.transportRequests.map((tr) => {
        const matches = input.requestId
          ? tr.id === input.requestId
          : tr.assigned_vehicle_id === input.vehicleId && tr.status !== "delivered";
        if (!matches) return tr;
        return {
          ...tr,
          status: input.status,
          checkpoints: tr.checkpoints.map((cp, idx) => {
            if (input.status === "delivered") {
              return { ...cp, done: true, time: cp.time === "Pending" ? "Delivered" : cp.time };
            }
            if (input.checkpointIndex !== undefined && idx <= input.checkpointIndex) {
              return {
                ...cp,
                done: true,
                time:
                  cp.time === "Pending"
                    ? new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                    : cp.time,
              };
            }
            return cp;
          }),
        };
      }),
      vendorOrders: prev.vendorOrders.map((vo) =>
        vo.assigned_vehicle_id === input.vehicleId && vo.status !== "delivered"
          ? { ...vo, status: input.status }
          : vo
      ),
    }));
  };

  const applyForMelaStall = (melaId: string, shgName: string) => {
    updateEcosystemState((prev) => ({
      ...prev,
      melas: prev.melas.map((m) =>
        m.id === melaId && !m.registered_shgs.includes(shgName)
          ? { ...m, registered_shgs: [...m.registered_shgs, shgName] }
          : m
      ),
    }));
  };

  const upsertMela = (mela: MelaEvent) => {
    updateEcosystemState((prev) => {
      const exists = prev.melas.some((m) => m.id === mela.id);
      return {
        ...prev,
        melas: exists
          ? prev.melas.map((m) => (m.id === mela.id ? mela : m))
          : [mela, ...prev.melas],
      };
    });
  };

  const toggleMelaActive = (melaId: string) => {
    updateEcosystemState((prev) => ({
      ...prev,
      melas: prev.melas.map((m) => (m.id === melaId ? { ...m, active: !m.active } : m)),
    }));
  };

  const deleteMela = (melaId: string) => {
    updateEcosystemState((prev) => ({
      ...prev,
      melas: prev.melas.filter((m) => m.id !== melaId),
    }));
  };

  return {
    state,
    placeVendorOrder,
    assignVendorOrder,
    listVehicle,
    submitTransportRequest,
    assignTransportRequest,
    updateTripProgress,
    applyForMelaStall,
    upsertMela,
    toggleMelaActive,
    deleteMela,
  };
}
