"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Download,
  DollarSign,
  Package,
  Pencil,
  Plus,
  ShoppingBag,
  Store,
  TriangleAlert,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/toast";
import {
  analyticsApi,
  ApiError,
  catalogApi,
  inventoryApi,
  locationsApi,
  merchantsApi,
  shoppingApi,
} from "@/lib/api";
import type {
  Brand,
  Category,
  Commune,
  Product,
  ProductCondition,
  ProductStatus,
  Order,
  Store as StoreModel,
  StoreBranch,
  Wilaya,
} from "@/lib/types";
import {
  branchCreateSchema,
  createProductSchema,
  productStatusSchema,
  storeCreateSchema,
  storeUpdateSchema,
  updateProductSchema,
} from "@/lib/validators";
import {
  DataCard,
  SectionHeader,
  StatusBadge,
} from "./dashboard-shared";

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function orderStatusClass(status: string) {
  switch (status.toUpperCase()) {
    case "DELIVERED":
    case "COMPLETED":
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
    case "PROCESSING":
    case "PENDING":
      return "bg-blue-500/10 text-blue-700 dark:text-blue-400";
    case "SHIPPED":
      return "bg-violet-500/10 text-violet-700 dark:text-violet-400";
    default:
      return "bg-muted text-muted-foreground";
  }
}

function readTopProducts(summary: Record<string, unknown> | null) {
  const rows = summary?.topProducts;
  if (!Array.isArray(rows)) return [];

  const products = rows.flatMap((row) => {
    const record = asRecord(row);
    const name = record?.productName;
    const revenue = asNumber(record?.revenue);
    return typeof name === "string" && revenue !== null
      ? [{ name, revenue }]
      : [];
  });
  const totalRevenue = products.reduce((sum, product) => sum + product.revenue, 0);
  const colors = ["#7c3aed", "#3b82f6", "#22c55e", "#f59e0b", "#fb7185"];

  return products.slice(0, 5).map((product, index) => ({
    ...product,
    share: totalRevenue > 0 ? (product.revenue / totalRevenue) * 100 : 0,
    color: colors[index] ?? colors[0]!,
  }));
}

export function DashboardOverviewSection({
  onNavigate,
}: {
  onNavigate: (section: string) => void;
}) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [inventoryItems, setInventoryItems] = useState<Record<string, unknown>[]>([]);
  const [summary, setSummary] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      const results = await Promise.allSettled([
        analyticsApi.getMerchantDashboard(),
        merchantsApi.listStores(),
        inventoryApi.list({ limit: 20 }),
      ]);
      if (cancelled) return;

      const dashboard =
        results[0].status === "fulfilled"
          ? asRecord(results[0].value.data)
          : null;
      const stores =
        results[1].status === "fulfilled" && Array.isArray(results[1].value.data)
          ? results[1].value.data
          : [];
      const inventory =
        results[2].status === "fulfilled" && Array.isArray(results[2].value.data)
          ? results[2].value.data
          : [];

      setSummary(dashboard);
      setInventoryItems(inventory);

      const storeOrders = stores.length
        ? await Promise.allSettled(
            stores
              .slice(0, 3)
              .map((store) =>
                shoppingApi.listStoreOrders(store.id, { limit: 5 }),
              ),
          )
        : [];
      if (cancelled) return;

      const liveOrders = storeOrders
        .flatMap((result) =>
          result.status === "fulfilled" && Array.isArray(result.value.data)
            ? result.value.data
            : [],
        )
        .sort(
          (first, second) =>
            new Date(second.createdAt).getTime() -
            new Date(first.createdAt).getTime(),
        )
        .slice(0, 5);
      setOrders(liveOrders);

    }

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, []);

  const totals = asRecord(summary?.totals);
  const revenue = asNumber(totals?.settledRevenue) ?? 0;
  const orderCount = asNumber(totals?.orderCount) ?? 0;
  const productCount =
    asNumber(summary?.productCount) ?? inventoryItems.length;
  const lowStockCount = asNumber(summary?.lowStockItems) ?? 0;
  const topProducts = readTopProducts(summary);
  const inventoryRows = [
    {
      label: "Inventory Records",
      value: inventoryItems.length,
      color: "text-foreground",
    },
  ];
  const recentOrders = orders.map((order) => ({
        id: `#${order.id.slice(0, 8)}`,
        customer: "Shopper",
        date: new Date(order.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        status: order.status,
        total: order.totalAmount,
      }));

  const productStops: string[] = [];
  let runningShare = 0;
  for (const product of topProducts) {
    const start = runningShare;
    runningShare += product.share;
    productStops.push(`${product.color} ${start}% ${runningShare}%`);
  }
  const donutStyle = {
    background:
      productStops.length > 0
        ? `conic-gradient(${productStops.join(", ")})`
        : "conic-gradient(var(--muted) 0% 100%)",
  };

  const handleExport = () => {
    const rows = [
      ["Metric", "Value"],
      ["Total Sales", `${revenue} DZD`],
      ["Orders", String(orderCount)],
      ["Products", String(productCount)],
      ["Low Stock Items", String(lowStockCount)],
    ];
    const csv = rows.map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "souma-dashboard-summary.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Welcome back, Souma
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Here&apos;s what&apos;s happening with your business today.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-card px-3 text-xs text-muted-foreground">
            <CalendarDays aria-hidden="true" className="size-3.5" />
            Last 30 days
          </span>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Download aria-hidden="true" className="size-3.5" />
            Export
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Sales",
            value: `${revenue.toLocaleString()} DZD`,
            icon: DollarSign,
            iconClass: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
          },
          {
            label: "Orders",
            value: orderCount.toLocaleString(),
            icon: ShoppingBag,
            iconClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
          },
          {
            label: "Products",
            value: productCount.toLocaleString(),
            icon: Package,
            iconClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
          },
          {
            label: "Low Stock Items",
            value: lowStockCount.toLocaleString(),
            icon: TriangleAlert,
            iconClass: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
          },
        ].map(({ label, value, icon: Icon, iconClass }) => (
          <div
            key={label}
            className="rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-muted-foreground">{label}</p>
              <span className={`grid size-9 place-items-center rounded-xl ${iconClass}`}>
                <Icon aria-hidden="true" className="size-4" />
              </span>
            </div>
            <div className="mt-3 flex items-end justify-between gap-2">
              <p className="text-xl font-semibold tracking-tight text-foreground">
                {value}
              </p>
            </div>
            <p className="mt-1 text-[10px] text-muted-foreground">
              vs. previous 30 days
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <section className="rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Sales Overview
              </h2>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Daily sales trend
              </p>
            </div>
            <span className="rounded-lg border border-border px-2.5 py-1 text-[10px] text-muted-foreground">
              Last 30 days
            </span>
          </div>
          <div className="mt-4 grid h-52 place-items-center rounded-xl bg-muted/30 px-6 text-center text-xs text-muted-foreground">
            Daily sales history is not available for this account yet.
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-sm sm:p-5">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Top Products</h2>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              By settled revenue
            </p>
          </div>
          {topProducts.length > 0 ? (
            <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:justify-center">
              <div
                role="img"
                aria-label="Top products sales distribution"
                className="relative size-40 shrink-0 rounded-full"
                style={donutStyle}
              >
                <div className="absolute inset-5 flex flex-col items-center justify-center rounded-full bg-card text-center">
                  <span className="font-semibold text-foreground">
                    {revenue.toLocaleString()} DZD
                  </span>
                  <span className="mt-0.5 text-[10px] text-muted-foreground">
                    Total Sales
                  </span>
                </div>
              </div>
              <ul className="w-full space-y-3">
                {topProducts.map((product) => (
                  <li
                    key={product.name}
                    className="flex items-center justify-between gap-2 text-[11px]"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: product.color }}
                      />
                      <span className="truncate text-foreground">{product.name}</span>
                    </span>
                    <span className="shrink-0 text-muted-foreground">
                      {product.revenue.toLocaleString()} DZD ({Math.round(product.share)}%)
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-5 rounded-xl bg-muted/30 p-6 text-center text-xs text-muted-foreground">
              Product sales will appear here after your first order.
            </p>
          )}
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <DataCard
          title="Recent Orders"
          subtitle="Latest orders across your stores"
          action={
            <button
              type="button"
              onClick={() => onNavigate("Orders")}
              className="text-xs font-medium text-primary hover:underline"
            >
              View all
            </button>
          }
        >
          {recentOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-[11px]">
                <thead className="text-muted-foreground">
                  <tr className="border-b border-border">
                    <th className="px-4 py-2.5 font-medium">Order ID</th>
                    <th className="px-4 py-2.5 font-medium">Customer</th>
                    <th className="px-4 py-2.5 font-medium">Date</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="text-foreground">
                      <td className="px-4 py-3 font-medium text-primary">{order.id}</td>
                      <td className="px-4 py-3">{order.customer}</td>
                      <td className="px-4 py-3 text-muted-foreground">{order.date}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-md px-2 py-1 text-[10px] ${orderStatusClass(order.status)}`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-medium">
                        {order.total.toLocaleString()} DZD
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="p-5 text-xs text-muted-foreground">
              No recent orders found.
            </p>
          )}
        </DataCard>

        <DataCard
          title="Inventory Summary"
          action={
            <button
              type="button"
              onClick={() => onNavigate("Inventory")}
              className="text-xs font-medium text-primary hover:underline"
            >
              View all
            </button>
          }
        >
          <div className="divide-y divide-border px-4">
            {inventoryRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-3 py-3 text-xs"
              >
                <span className="text-muted-foreground">{row.label}</span>
                <span className={`font-semibold ${row.color}`}>
                  {row.value.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </DataCard>
      </div>
    </div>
  );
}

export function MyStoresSection() {
  const { toast } = useToast();
  const [stores, setStores] = useState<StoreModel[]>([]);
  const [wilayas, setWilayas] = useState<Wilaya[]>([]);
  const [communes, setCommunes] = useState<Commune[]>([]);
  const [loading, setLoading] = useState(true);

  // Store form state
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [selectedWilayaId, setSelectedWilayaId] = useState("");
  const [communeId, setCommuneId] = useState("");
  const [address, setAddress] = useState("");
  const [status, setStatus] = useState<"ACTIVE" | "INACTIVE">("ACTIVE");
  const [saving, setSaving] = useState(false);

  // Branches drawer/panel state
  const [activeStore, setActiveStore] = useState<StoreModel | null>(null);
  const [branches, setBranches] = useState<StoreBranch[]>([]);
  const [loadingBranches, setLoadingBranches] = useState(false);
  const [branchName, setBranchName] = useState("");
  const [branchAddress, setBranchAddress] = useState("");

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      merchantsApi.listStores(),
      locationsApi.listWilayas().catch(() => ({ data: [] as Wilaya[] })),
    ])
      .then(([storesRes, wilayasRes]) => {
        if (cancelled) return;
        setStores(Array.isArray(storesRes.data) ? storesRes.data : []);
        const wList = Array.isArray(wilayasRes.data) ? wilayasRes.data : [];
        setWilayas(wList);
        if (wList[0]) setSelectedWilayaId(String(wList[0].id));
      })
      .catch((err) => {
        if (!cancelled && err instanceof ApiError && err.statusCode !== 401) {
          toast.error("Stores error", err.message);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [toast]);

  useEffect(() => {
    const wId = Number(selectedWilayaId);
    if (!wId) return;
    locationsApi
      .listCommunes(wId)
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : [];
        setCommunes(list);
        if (list[0]) setCommuneId(String(list[0].id));
      })
      .catch(() => {});
  }, [selectedWilayaId]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setPhone("");
    setEmail("");
    setAddress("");
    setStatus("ACTIVE");
    setFormOpen(false);
  };

  const openCreate = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEdit = (store: StoreModel) => {
    setEditingId(store.id);
    setName(store.name);
    setDescription(store.description ?? "");
    setPhone(store.phone ?? "");
    setEmail(store.email ?? "");
    setCommuneId(String(store.communeId));
    setAddress(store.address ?? "");
    setStatus(store.status === "INACTIVE" ? "INACTIVE" : "ACTIVE");
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const basePayload = {
      name,
      description: description.trim() || null,
      phone: phone.trim() || null,
      email: email.trim() || null,
      communeId: Number(communeId),
      address: address.trim() || null,
    };

    if (editingId) {
      const parsed = storeUpdateSchema.safeParse({ ...basePayload, status });
      if (!parsed.success) {
        toast.error(
          "Validation error",
          parsed.error.issues[0]?.message ?? "Invalid store fields.",
        );
        return;
      }
      setSaving(true);
      try {
        const res = await merchantsApi.updateStore(editingId, parsed.data);
        setStores((prev) =>
          prev.map((s) => (s.id === editingId ? res.data : s)),
        );
        toast.success("Store updated", res.data.name);
        resetForm();
      } catch (err) {
        toast.error(
          "Update failed",
          err instanceof ApiError ? err.message : "Could not update store.",
        );
      } finally {
        setSaving(false);
      }
    } else {
      const parsed = storeCreateSchema.safeParse(basePayload);
      if (!parsed.success) {
        toast.error(
          "Validation error",
          parsed.error.issues[0]?.message ?? "Invalid store fields.",
        );
        return;
      }
      setSaving(true);
      try {
        const res = await merchantsApi.createStore(parsed.data);
        setStores((prev) => [res.data, ...prev]);
        toast.success("Store created", res.data.name);
        resetForm();
      } catch (err) {
        toast.error(
          "Create failed",
          err instanceof ApiError ? err.message : "Could not create store.",
        );
      } finally {
        setSaving(false);
      }
    }
  };

  const handleDelete = async (store: StoreModel) => {
    try {
      await merchantsApi.deleteStore(store.id);
      setStores((prev) => prev.filter((s) => s.id !== store.id));
      if (activeStore?.id === store.id) setActiveStore(null);
      toast.success("Store deleted", store.name);
    } catch (err) {
      toast.error(
        "Delete failed",
        err instanceof ApiError ? err.message : "Could not delete store.",
      );
    }
  };

  const openBranches = async (store: StoreModel) => {
    setActiveStore(store);
    setLoadingBranches(true);
    try {
      const res = await merchantsApi.listBranches(store.id);
      setBranches(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      toast.error(
        "Branches error",
        err instanceof ApiError ? err.message : "Could not load branches.",
      );
    } finally {
      setLoadingBranches(false);
    }
  };

  const handleAddBranch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeStore) return;
    const parsed = branchCreateSchema.safeParse({
      name: branchName,
      communeId: activeStore.communeId,
      address: branchAddress.trim() || null,
    });
    if (!parsed.success) {
      toast.error(
        "Validation error",
        parsed.error.issues[0]?.message ?? "Invalid branch details.",
      );
      return;
    }

    try {
      const res = await merchantsApi.createBranch(activeStore.id, parsed.data);
      setBranches((prev) => [...prev, res.data]);
      setBranchName("");
      setBranchAddress("");
      toast.success("Branch added", res.data.name);
    } catch (err) {
      toast.error(
        "Branch error",
        err instanceof ApiError ? err.message : "Could not create branch.",
      );
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="My Stores"
        description="Create, update, and manage your storefronts and branches."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus aria-hidden="true" className="size-3.5" />
            <span>Add Store</span>
          </button>
        }
      />

      {formOpen ? (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-border bg-card p-5"
        >
          <div className="flex items-center justify-between border-border border-b pb-3">
            <h3 className="text-sm font-semibold text-foreground">
              {editingId ? "Edit Store" : "Create Store"}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              aria-label="Close form"
              className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="store-name" className="text-xs font-medium text-foreground">
                Store name
              </label>
              <input
                id="store-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Souma Flagship"
                className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="store-wilaya" className="text-xs font-medium text-foreground">
                  Wilaya
                </label>
                <select
                  id="store-wilaya"
                  value={selectedWilayaId}
                  onChange={(e) => setSelectedWilayaId(e.target.value)}
                  className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {wilayas.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.id} - {w.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="store-commune" className="text-xs font-medium text-foreground">
                  Commune
                </label>
                <select
                  id="store-commune"
                  required
                  value={communeId}
                  onChange={(e) => setCommuneId(e.target.value)}
                  className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {communes.length === 0 ? (
                    <option value={communeId || "1601"}>
                      Commune #{communeId || "1601"}
                    </option>
                  ) : (
                    communes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="store-phone" className="text-xs font-medium text-foreground">
                Phone (optional)
              </label>
              <input
                id="store-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+213555012345"
                className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="store-email" className="text-xs font-medium text-foreground">
                Email (optional)
              </label>
              <input
                id="store-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="store@souma.app"
                className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="store-address" className="text-xs font-medium text-foreground">
                Address (optional)
              </label>
              <input
                id="store-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="12 Rue Didouche Mourad"
                className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            {editingId ? (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="store-status" className="text-xs font-medium text-foreground">
                  Status
                </label>
                <select
                  id="store-status"
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as "ACTIVE" | "INACTIVE")
                  }
                  className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>
            ) : null}

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="store-desc" className="text-xs font-medium text-foreground">
                Description (optional)
              </label>
              <textarea
                id="store-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your storefront..."
                className="rounded-xl border border-border bg-background p-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="h-9 rounded-xl bg-primary px-4 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Store"
                  : "Create Store"}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="h-9 rounded-xl border border-border px-4 text-xs font-medium text-foreground hover:bg-muted"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {loading ? (
        <div className="h-32 animate-pulse rounded-2xl border border-border bg-muted/40" />
      ) : stores.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card p-6 text-xs text-muted-foreground">
          No stores found for this merchant account. Click &ldquo;Add Store&rdquo; to create one.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => (
            <div
              key={store.id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5"
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Store aria-hidden="true" className="size-5" />
                  </span>
                  <StatusBadge
                    label={store.status}
                    tone={store.status === "ACTIVE" ? "success" : "neutral"}
                  />
                </div>
                <h3 className="mt-4 text-base font-semibold text-foreground">
                  {store.name}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {store.commune?.name ?? `Commune #${store.communeId}`}
                  {store.address ? ` · ${store.address}` : ""}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-border border-t pt-3">
                <button
                  type="button"
                  onClick={() => openBranches(store)}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Branches
                </button>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(store)}
                    aria-label={`Edit ${store.name}`}
                    className="inline-flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <Pencil aria-hidden="true" className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(store)}
                    aria-label={`Delete ${store.name}`}
                    className="inline-flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-red-500"
                  >
                    <Trash2 aria-hidden="true" className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeStore ? (
        <DataCard
          title={`Branches · ${activeStore.name}`}
          subtitle="Manage physical locations for this store"
          action={
            <button
              type="button"
              onClick={() => setActiveStore(null)}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Close
            </button>
          }
        >
          <div className="space-y-4 p-5">
            <form onSubmit={handleAddBranch} className="flex flex-wrap gap-2">
              <input
                type="text"
                required
                value={branchName}
                onChange={(e) => setBranchName(e.target.value)}
                placeholder="Branch name"
                className="h-9 flex-1 rounded-xl border border-border bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <input
                type="text"
                value={branchAddress}
                onChange={(e) => setBranchAddress(e.target.value)}
                placeholder="Address (optional)"
                className="h-9 flex-1 rounded-xl border border-border bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <button
                type="submit"
                className="h-9 rounded-xl bg-primary px-3.5 text-xs font-medium text-primary-foreground"
              >
                Add Branch
              </button>
            </form>

            {loadingBranches ? (
              <p className="text-xs text-muted-foreground">Loading branches...</p>
            ) : branches.length === 0 ? (
              <p className="text-xs text-muted-foreground">No branches yet.</p>
            ) : (
              <div className="divide-y divide-border">
                {branches.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-medium text-foreground">{b.name}</p>
                      <p className="text-muted-foreground">
                        {b.address || `Commune #${b.communeId}`}
                      </p>
                    </div>
                    <StatusBadge
                      label={b.isActive ? "Active" : "Inactive"}
                      tone={b.isActive ? "success" : "neutral"}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </DataCard>
      ) : null}
    </div>
  );
}

export function ProductsSection() {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [brandId, setBrandId] = useState("");
  const [condition, setCondition] = useState<ProductCondition>("NEW");
  const [status, setStatus] = useState<ProductStatus>("ACTIVE");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const loadCatalog = async () => {
      const [prodRes, catRes, brandRes] = await Promise.allSettled([
        catalogApi.listProducts({ limit: 50 }),
        catalogApi.listCategories(),
        catalogApi.listBrands(),
      ]);
      if (cancelled) return;

      const productList =
        prodRes.status === "fulfilled" && Array.isArray(prodRes.value.data)
          ? prodRes.value.data
          : [];
      const categoryList =
        catRes.status === "fulfilled" && Array.isArray(catRes.value.data)
          ? catRes.value.data
          : [];
      const brandList =
        brandRes.status === "fulfilled" && Array.isArray(brandRes.value.data)
          ? brandRes.value.data
          : [];
      setProducts(productList);
      setCategories(categoryList);
      setBrands(brandList);
      if (categoryList[0]) {
        setCategoryId((current) => current || categoryList[0].id);
      }
      setLoading(false);
    };

    void loadCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setCategoryId(categories[0]?.id ?? "");
    setBrandId("");
    setCondition("NEW");
    setStatus("ACTIVE");
    setFormOpen(false);
  };

  const openCreate = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setCategoryId(categories[0]?.id ?? "");
    setBrandId("");
    setCondition("NEW");
    setStatus("ACTIVE");
    setFormOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditingId(product.id);
    setName(product.name);
    setDescription(product.description ?? "");
    setCategoryId(product.categoryId);
    setBrandId(product.brandId ?? "");
    setCondition(product.condition);
    setStatus(product.status);
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const payload = {
      name,
      description: description.trim() || null,
      categoryId,
      brandId: brandId || null,
      condition,
      status,
    };

    if (editingId) {
      const parsed = updateProductSchema.safeParse(payload);
      if (!parsed.success) {
        toast.error(
          "Validation error",
          parsed.error.issues[0]?.message ?? "Invalid product fields.",
        );
        return;
      }
      setSaving(true);
      try {
        const res = await catalogApi.updateProduct(editingId, parsed.data);
        setProducts((prev) =>
          prev.map((p) => (p.id === editingId ? res.data : p)),
        );
        toast.success("Product updated", res.data.name);
        resetForm();
      } catch (err) {
        toast.error(
          "Update failed",
          err instanceof ApiError ? err.message : "Could not update product.",
        );
      } finally {
        setSaving(false);
      }
    } else {
      const parsed = createProductSchema.safeParse(payload);
      if (!parsed.success) {
        toast.error(
          "Validation error",
          parsed.error.issues[0]?.message ?? "Invalid product fields.",
        );
        return;
      }
      setSaving(true);
      try {
        const res = await catalogApi.createProduct(parsed.data);
        setProducts((prev) => [res.data, ...prev]);
        toast.success("Product created", res.data.name);
        resetForm();
      } catch (err) {
        toast.error(
          "Create failed",
          err instanceof ApiError ? err.message : "Could not create product.",
        );
      } finally {
        setSaving(false);
      }
    }
  };

  const handleStatusChange = async (id: string, nextStatus: ProductStatus) => {
    const parsed = productStatusSchema.safeParse({ status: nextStatus });
    if (!parsed.success) return;
    try {
      const res = await catalogApi.updateProductStatus(id, parsed.data);
      setProducts((prev) => prev.map((p) => (p.id === id ? res.data : p)));
      toast.success("Status updated", `${res.data.name} → ${nextStatus}`);
    } catch (err) {
      toast.error(
        "Status update failed",
        err instanceof ApiError ? err.message : "Could not update status.",
      );
    }
  };

  const handleDelete = async (product: Product) => {
    try {
      await catalogApi.deleteProduct(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      toast.success("Product deleted", product.name);
    } catch (err) {
      toast.error(
        "Delete failed",
        err instanceof ApiError ? err.message : "Could not delete product.",
      );
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Products"
        description="Create, edit, update status, and delete catalog products."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus aria-hidden="true" className="size-3.5" />
            <span>New Product</span>
          </button>
        }
      />

      {formOpen ? (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-border bg-card p-5"
        >
          <div className="flex items-center justify-between border-border border-b pb-3">
            <h3 className="text-sm font-semibold text-foreground">
              {editingId ? "Edit Product" : "Create Product"}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              aria-label="Close form"
              className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="prod-name" className="text-xs font-medium text-foreground">
                Product name
              </label>
              <input
                id="prod-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Wireless ANC Headphones"
                className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="prod-cat" className="text-xs font-medium text-foreground">
                Category
              </label>
              <select
                id="prod-cat"
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="" disabled>
                  Select category...
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="prod-brand" className="text-xs font-medium text-foreground">
                Brand (optional)
              </label>
              <select
                id="prod-brand"
                value={brandId}
                onChange={(e) => setBrandId(e.target.value)}
                className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">No brand</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="prod-cond" className="text-xs font-medium text-foreground">
                  Condition
                </label>
                <select
                  id="prod-cond"
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as ProductCondition)}
                  className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="NEW">NEW</option>
                  <option value="USED">USED</option>
                  <option value="REFURBISHED">REFURBISHED</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="prod-status" className="text-xs font-medium text-foreground">
                  Status
                </label>
                <select
                  id="prod-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProductStatus)}
                  className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label htmlFor="prod-desc" className="text-xs font-medium text-foreground">
                Description
              </label>
              <textarea
                id="prod-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short product description..."
                className="rounded-xl border border-border bg-background p-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="h-9 rounded-xl bg-primary px-4 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Product"
                  : "Create Product"}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="h-9 rounded-xl border border-border px-4 text-xs font-medium text-foreground hover:bg-muted"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      <DataCard title={`Product Catalog (${products.length})`}>
        {loading ? (
          <div className="p-5 text-xs text-muted-foreground">Loading...</div>
        ) : products.length === 0 ? (
          <div className="flex items-center gap-2 p-5 text-xs text-muted-foreground">
            <Package className="size-4" />
            <span>No products found.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-border border-b text-xs text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Product</th>
                  <th className="px-5 py-3 font-medium">Category</th>
                  <th className="px-5 py-3 font-medium">Condition</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/30">
                    <td className="px-5 py-3">
                      <p className="font-medium text-foreground">{p.name}</p>
                      {p.brand?.name ? (
                        <p className="text-xs text-muted-foreground">
                          {p.brand.name}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">
                      {p.category?.name ?? "—"}
                    </td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">
                      {p.condition}
                    </td>
                    <td className="px-5 py-3">
                      <select
                        aria-label={`Change status for ${p.name}`}
                        value={p.status}
                        onChange={(e) =>
                          handleStatusChange(p.id, e.target.value as ProductStatus)
                        }
                        className="h-7 rounded-lg border border-border bg-background px-2 text-xs font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="INACTIVE">INACTIVE</option>
                        <option value="ARCHIVED">ARCHIVED</option>
                      </select>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          aria-label={`Edit ${p.name}`}
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          <Pencil aria-hidden="true" className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          aria-label={`Delete ${p.name}`}
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-red-500"
                        >
                          <Trash2 aria-hidden="true" className="size-3.5" />
                        </button>
                      </div>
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

export function InventorySection() {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    inventoryApi
      .list({ limit: 30 })
      .then((res) =>
        setItems(Array.isArray(res.data) ? res.data : []),
      )
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Inventory"
        description="Track stock levels and reserved quantities per branch."
      />
      <DataCard title={`Branch Stock (${items.length})`}>
        {loading ? (
          <div className="p-5 text-xs text-muted-foreground">Loading...</div>
        ) : items.length === 0 ? (
          <p className="p-5 text-xs text-muted-foreground">
            No inventory records found.
          </p>
        ) : (
          <div className="divide-y divide-border px-5">
            {items.map((item, idx) => (
              <div
                key={String(item.id ?? idx)}
                className="flex items-center justify-between py-3 text-xs"
              >
                <span className="font-mono text-foreground">
                  {String(item.id ?? idx)}
                </span>
                <span className="text-muted-foreground">
                  Qty: {String(item.quantity ?? 0)}
                </span>
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </div>
  );
}

export function StockMovementsSection() {
  const [movements, setMovements] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    inventoryApi
      .listMovements({ limit: 30 })
      .then((res) =>
        setMovements(Array.isArray(res.data) ? res.data : []),
      )
      .catch(() => setMovements([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Stock Movements"
        description="Audit trail of purchases, sales, transfers, and adjustments."
      />
      <DataCard title={`Recent Movements (${movements.length})`}>
        {loading ? (
          <div className="p-5 text-xs text-muted-foreground">Loading...</div>
        ) : movements.length === 0 ? (
          <p className="p-5 text-xs text-muted-foreground">
            No stock movements recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-border px-5">
            {movements.map((m, i) => {
              const qty = Number(m.quantity ?? 0);
              return (
                <div
                  key={String(m.id ?? i)}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-xl bg-muted text-foreground">
                      {qty >= 0 ? (
                        <ArrowUpRight className="size-4 text-emerald-500" />
                      ) : (
                        <ArrowDownRight className="size-4 text-amber-500" />
                      )}
                    </span>
                    <span className="font-mono text-xs text-foreground">
                      {String(m.type ?? "MOVEMENT")}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-semibold text-foreground">
                    {qty > 0 ? `+${qty}` : qty}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </DataCard>
    </div>
  );
}
