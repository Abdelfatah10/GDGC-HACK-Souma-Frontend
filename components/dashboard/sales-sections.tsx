"use client";

import {
  CalendarClock,
  Pencil,
  Plus,
  ShoppingBag,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/toast";
import {
  ApiError,
  catalogApi,
  dealsApi,
  merchantsApi,
  shoppingApi,
} from "@/lib/api";
import type {
  Campaign,
  Coupon,
  Deal,
  Order,
  Product,
  Reservation,
  Store,
} from "@/lib/types";
import { DataCard, SectionHeader, StatusBadge } from "./dashboard-shared";

export function DealsSection() {
  const { toast } = useToast();
  const [deals, setDeals] = useState<Deal[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [storeId, setStoreId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("FLASH_SALE");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [variantId, setVariantId] = useState("");
  const [dealPrice, setDealPrice] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [maxPerCustomer, setMaxPerCustomer] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadPage() {
      const [dealRes, storeRes, productRes] = await Promise.allSettled([
        dealsApi.listManagedDeals({ limit: 30 }),
        merchantsApi.listStores(),
        catalogApi.listProducts({ limit: 50 }),
      ]);
      if (cancelled) return;

      setDeals(
        dealRes.status === "fulfilled" &&
          Array.isArray(dealRes.value.data.deals)
          ? dealRes.value.data.deals
          : [],
      );
      setStores(
        storeRes.status === "fulfilled" && Array.isArray(storeRes.value.data)
          ? storeRes.value.data
          : [],
      );
      setProducts(
        productRes.status === "fulfilled" &&
          Array.isArray(productRes.value.data)
          ? productRes.value.data
          : [],
      );
      setLoading(false);
    }

    void loadPage();
    return () => {
      cancelled = true;
    };
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setStoreId(stores[0]?.id ?? "");
    setTitle("");
    setDescription("");
    setType("FLASH_SALE");
    setStartAt("");
    setEndAt("");
    setSelectedProductId("");
    setVariantId("");
    setDealPrice("");
    setQuantity("1");
    setMaxPerCustomer("");
    setFormOpen(false);
  };

  const openCreate = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEdit = (deal: Deal) => {
    setEditingId(deal.id);
    setStoreId(deal.storeId);
    setTitle(deal.title);
    setDescription(deal.description ?? "");
    setType(deal.type);
    setStartAt(new Date(deal.startDate).toISOString().slice(0, 16));
    setEndAt(new Date(deal.endDate).toISOString().slice(0, 16));
    setSelectedProductId("");
    setVariantId("");
    setDealPrice("");
    setQuantity("1");
    setMaxPerCustomer("");
    setFormOpen(true);
  };

  const handleProductChange = (productId: string) => {
    setSelectedProductId(productId);
    const product = products.find((item) => item.id === productId);
    const firstVariant = product?.variants?.[0];
    setVariantId(firstVariant?.id ?? "");
    setDealPrice(
      firstVariant ? String(Math.round(firstVariant.basePrice * 0.9)) : "",
    );
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedStart = new Date(startAt);
    const parsedEnd = new Date(endAt);
    const price = Number(dealPrice);
    const itemQuantity = Number(quantity);
    const maxQuantity = maxPerCustomer ? Number(maxPerCustomer) : null;

    if (
      !title.trim() ||
      !storeId ||
      !startAt ||
      !endAt ||
      !Number.isFinite(parsedStart.getTime()) ||
      !Number.isFinite(parsedEnd.getTime()) ||
      parsedStart >= parsedEnd
    ) {
      toast.error("Invalid deal", "Complete the title, store, and date range.");
      return;
    }

    if (
      !editingId &&
      (!variantId ||
        !Number.isFinite(price) ||
        price <= 0 ||
        !Number.isInteger(itemQuantity) ||
        itemQuantity <= 0 ||
        (maxQuantity !== null &&
          (!Number.isInteger(maxQuantity) ||
            maxQuantity <= 0 ||
            maxQuantity > itemQuantity)))
    ) {
      toast.error(
        "Invalid deal item",
        "Select a product variant and enter valid price and quantity.",
      );
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim() || null,
        type,
        startAt: parsedStart.toISOString(),
        endAt: parsedEnd.toISOString(),
      };

      if (editingId) {
        const res = await dealsApi.updateDeal(editingId, payload);
        setDeals((current) =>
          current.map((deal) =>
            deal.id === editingId ? res.data.deal : deal,
          ),
        );
        toast.success("Deal updated", res.data.deal.title);
      } else {
        const res = await dealsApi.createDeal({
          ...payload,
          storeId,
          fulfillmentMethods: ["PICKUP", "DELIVERY"],
          items: [
            {
              variantId,
              dealPrice: price,
              quantity: itemQuantity,
              ...(maxQuantity !== null
                ? { maxPerCustomer: maxQuantity }
                : {}),
            },
          ],
        });
        setDeals((current) => [res.data.deal, ...current]);
        toast.success("Deal created", res.data.deal.title);
      }
      resetForm();
    } catch (err) {
      toast.error(
        editingId ? "Update failed" : "Create failed",
        err instanceof ApiError
          ? err.message
          : "Could not save the deal.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Deals"
        description="Manage flash sales, clearance offers, and bundle promotions."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-medium text-primary-foreground"
          >
            <Plus aria-hidden="true" className="size-3.5" />
            New Deal
          </button>
        }
      />

      {formOpen ? (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-border bg-card p-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">
              {editingId ? "Edit deal" : "Create deal"}
            </h2>
            <button
              type="button"
              onClick={resetForm}
              aria-label="Close deal form"
              className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground">
              Title
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
                className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground">
              Store
              <select
                value={storeId}
                onChange={(event) => setStoreId(event.target.value)}
                required
                disabled={Boolean(editingId)}
                className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
              >
                <option value="">Select store</option>
                {stores.map((store) => (
                  <option key={store.id} value={store.id}>
                    {store.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground">
              Deal type
              <select
                value={type}
                onChange={(event) => setType(event.target.value)}
                className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="FLASH_SALE">Flash sale</option>
                <option value="CLEARANCE">Clearance</option>
                <option value="OVERSTOCK">Overstock</option>
                <option value="SEASONAL">Seasonal</option>
                <option value="NEAR_EXPIRY">Near expiry</option>
                <option value="BUNDLE">Bundle</option>
                <option value="QUANTITY">Quantity</option>
                <option value="GROUP_BUY">Group buy</option>
                <option value="LAST_PIECES">Last pieces</option>
                <option value="EXCLUSIVE">Exclusive</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground">
              Description
              <input
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground">
              Starts
              <input
                type="datetime-local"
                value={startAt}
                onChange={(event) => setStartAt(event.target.value)}
                required
                className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground">
              Ends
              <input
                type="datetime-local"
                value={endAt}
                onChange={(event) => setEndAt(event.target.value)}
                required
                className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
          </div>

          {!editingId ? (
            <div className="mt-4 rounded-xl border border-border p-4">
              <p className="text-xs font-semibold text-foreground">Deal product</p>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground">
                  Product
                  <select
                    value={selectedProductId}
                    onChange={(event) =>
                      handleProductChange(event.target.value)
                    }
                    required
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">
                      Select product (e.g. Smartphone A1)
                    </option>
                    <optgroup label="Examples">
                      <option value="" disabled>
                        Ultrabook Laptop
                      </option>
                      <option value="" disabled>
                        Wireless Earbuds
                      </option>
                      <option value="" disabled>
                        Bluetooth Speaker
                      </option>
                    </optgroup>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground">
                  Variant
                  <select
                    value={variantId}
                    onChange={(event) => setVariantId(event.target.value)}
                    required
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">Select variant</option>
                    {products
                      .find((product) => product.id === selectedProductId)
                      ?.variants?.map((variant) => (
                        <option key={variant.id} value={variant.id}>
                          {variant.name ?? variant.sku}
                        </option>
                      ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground">
                  Deal price (DZD)
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={dealPrice}
                    onChange={(event) => setDealPrice(event.target.value)}
                    required
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground">
                  Quantity
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={quantity}
                    onChange={(event) => setQuantity(event.target.value)}
                    required
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-medium text-foreground">
                  Max per customer
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={maxPerCustomer}
                    onChange={(event) =>
                      setMaxPerCustomer(event.target.value)
                    }
                    className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
              </div>
            </div>
          ) : null}

          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-9 items-center rounded-xl bg-primary px-4 text-xs font-medium text-primary-foreground disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Save changes"
                  : "Create deal"}
            </button>
          </div>
        </form>
      ) : null}
      <DataCard title={`Managed Deals (${deals.length})`}>
        {loading ? (
          <div className="p-5 text-xs text-muted-foreground">Loading...</div>
        ) : deals.length === 0 ? (
          <p className="p-5 text-xs text-muted-foreground">No deals found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-border border-b text-xs text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Title</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Discount</th>
                  <th className="px-5 py-3 font-medium">Ends</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {deals.map((d) => (
                  <tr key={d.id} className="hover:bg-muted/30">
                    <td className="px-5 py-3 font-medium text-foreground">{d.title}</td>
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{d.type}</td>
                    <td className="px-5 py-3 text-xs font-semibold text-primary">
                      {d.discountPercent ? `-${d.discountPercent}%` : "—"}
                    </td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">
                      {new Date(d.endDate).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge
                        label={d.status}
                        tone={d.status === "ACTIVE" ? "success" : "warning"}
                      />
                    </td>
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => openEdit(d)}
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-[11px] font-medium text-foreground hover:bg-muted"
                      >
                        <Pencil aria-hidden="true" className="size-3.5" />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DataCard>
    </div>
  );
}

export function CampaignsSection() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dealsApi
      .listManagedCampaigns({ limit: 20 })
      .then((res) =>
        setCampaigns(Array.isArray(res.data) ? res.data : []),
      )
      .catch(() => setCampaigns([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Campaigns"
        description="Coordinate multi-deal marketing campaigns and scheduled launches."
      />
      {loading ? (
        <p className="text-xs text-muted-foreground">Loading...</p>
      ) : campaigns.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card p-6 text-xs text-muted-foreground">
          No campaigns found.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((c) => (
            <div key={c.id} className="rounded-2xl border border-border bg-card p-5">
              <StatusBadge
                label={c.status}
                tone={c.status === "ACTIVE" ? "success" : "primary"}
              />
              <h3 className="mt-3 text-base font-semibold text-foreground">{c.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {c.description || "No description"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CouponsSection() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dealsApi
      .listCoupons({ limit: 30 })
      .then((res) =>
        setCoupons(Array.isArray(res.data) ? res.data : []),
      )
      .catch(() => setCoupons([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Coupons"
        description="Promo codes, minimum order rules, and redemption limits."
      />
      <DataCard title={`Coupons (${coupons.length})`}>
        {loading ? (
          <div className="p-5 text-xs text-muted-foreground">Loading...</div>
        ) : coupons.length === 0 ? (
          <p className="p-5 text-xs text-muted-foreground">No coupons found.</p>
        ) : (
          <div className="divide-y divide-border px-5">
            {coupons.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-3 py-3.5 text-sm">
                <div>
                  <p className="font-mono text-xs font-semibold text-foreground">{c.code}</p>
                  <p className="text-xs text-muted-foreground">
                    {c.discountPercent ? `${c.discountPercent}% off` : `${c.discountAmount ?? 0} DZD off`}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">
                    {c.usedCount} / {c.maxUses ?? "∞"} used
                  </span>
                  <StatusBadge
                    label={c.isActive ? "Active" : "Inactive"}
                    tone={c.isActive ? "success" : "neutral"}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </div>
  );
}

export function OrdersSection() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    shoppingApi
      .listOrders({ limit: 30 })
      .then((res) =>
        setOrders(Array.isArray(res.data) ? res.data : []),
      )
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Orders"
        description="Process customer orders, fulfillment methods, and payment statuses."
      />
      <DataCard title={`Orders (${orders.length})`}>
        {loading ? (
          <div className="p-5 text-xs text-muted-foreground">Loading...</div>
        ) : orders.length === 0 ? (
          <p className="p-5 text-xs text-muted-foreground">No orders found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-border border-b text-xs text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Order ID</th>
                  <th className="px-5 py-3 font-medium">Fulfillment</th>
                  <th className="px-5 py-3 font-medium">Payment</th>
                  <th className="px-5 py-3 font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-muted/30">
                    <td className="px-5 py-3 font-mono text-xs font-medium text-foreground">{o.id}</td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">{o.fulfillmentMethod}</td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">{o.paymentStatus}</td>
                    <td className="px-5 py-3 font-mono text-xs text-foreground">
                      {o.totalAmount.toLocaleString()} DZD
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge label={o.status} tone="primary" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DataCard>
    </div>
  );
}

export function ReservationsSection() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    shoppingApi
      .listReservations({ limit: 30 })
      .then((res) =>
        setReservations(Array.isArray(res.data) ? res.data : []),
      )
      .catch(() => setReservations([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Reservations"
        description="In-store pickup holds and expiration timers."
      />
      <DataCard title={`Reservations (${reservations.length})`}>
        {loading ? (
          <div className="p-5 text-xs text-muted-foreground">Loading...</div>
        ) : reservations.length === 0 ? (
          <p className="p-5 text-xs text-muted-foreground">No reservations found.</p>
        ) : (
          <div className="divide-y divide-border px-5">
            {reservations.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-3 py-3.5 text-sm">
                <div>
                  <p className="font-mono text-xs font-medium text-foreground">{r.id}</p>
                  <p className="text-xs text-muted-foreground">
                    Expires {new Date(r.expiresAt).toLocaleString()}
                  </p>
                </div>
                <StatusBadge label={r.status} tone="primary" />
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </div>
  );
}

export function ShipmentsSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Shipments"
        description="Track courier labels, in-transit parcels, and delivery statuses."
      />
      <DataCard title="Shipments" subtitle="Select an order in Orders to view or create shipments">
        <p className="p-5 text-xs text-muted-foreground">
          No active shipments loaded.
        </p>
      </DataCard>
    </div>
  );
}

const ORDERS_TABS = [
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "reservations", label: "Reservations", icon: CalendarClock },
] as const;

export function OrdersHubSection({
  initialTab = "orders",
}: {
  initialTab?: string;
}) {
  const validTab = ORDERS_TABS.some((t) => t.id === initialTab)
    ? initialTab
    : "orders";
  const [activeTab, setActiveTab] = useState(validTab);

  return (
    <div className="space-y-6">
      <div className="border-border border-b">
        <nav aria-label="Orders sections" className="-mb-px flex flex-wrap gap-6">
          {ORDERS_TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={
                  isActive
                    ? "inline-flex items-center gap-2 border-primary border-b-2 pb-3 text-sm font-medium text-primary"
                    : "inline-flex items-center gap-2 border-transparent border-b-2 pb-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                }
              >
                <Icon aria-hidden="true" className="size-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {activeTab === "reservations" ? (
        <ReservationsSection />
      ) : (
        <OrdersSection />
      )}
    </div>
  );
}
