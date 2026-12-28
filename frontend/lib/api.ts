// Dual-mode API client:
// - When NEXT_PUBLIC_API_URL is set to a live backend URL, all requests go to that backend.
// - When running standalone (e.g., public preview without a hosted backend), requests run
//   against a persistent local workspace store seeded with realistic retail business data.

const CONFIGURED_API = process.env.NEXT_PUBLIC_API_URL?.trim() || "";
const STORE_KEY = "stockpulse_workspace_v1";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("stockpulse_token");
}

export function getStoredUser() {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("stockpulse_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setAuthSession(token: string, user: unknown) {
  if (typeof window === "undefined") return;
  localStorage.setItem("stockpulse_token", token);
  localStorage.setItem("stockpulse_user", JSON.stringify(user));
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("stockpulse_token");
  localStorage.removeItem("stockpulse_user");
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

// ---------- Persistent Standalone Workspace Store ----------
function seedStore() {
  const categories = [
    { id: "cat-1", name: "Groceries & Staples", slug: "groceries-staples", description: "Daily cooking essentials, rice, flour, oils, and pulses", color: "#10B981", icon: "Wheat", active: true },
    { id: "cat-2", name: "Electronics", slug: "electronics", description: "Consumer accessories, cables, power banks, and lighting", color: "#2563EB", icon: "Cpu", active: true },
    { id: "cat-3", name: "Beverages", slug: "beverages", description: "Tea, coffee, juices, and bottled refreshments", color: "#F59E0B", icon: "Coffee", active: true },
    { id: "cat-4", name: "Personal Care", slug: "personal-care", description: "Skincare, hygiene, haircare, and wellness goods", color: "#8B5CF6", icon: "Sparkles", active: true },
    { id: "cat-5", name: "Household Supplies", slug: "household-supplies", description: "Cleaning liquids, detergents, and home essentials", color: "#06B6D4", icon: "Home", active: true },
  ];

  const suppliers = [
    { id: "sup-1", name: "Bharat Agro Wholesale", contactPerson: "Rajesh Gupta", phone: "+91 98201 11223", email: "sales@bharatagro.in", city: "Bengaluru", gstin: "29AABCB1122C1Z5", paymentTerms: "Net 30", outstandingBalance: 18500, active: true },
    { id: "sup-2", name: "Deccan Tech Distributors", contactPerson: "Suresh Reddy", phone: "+91 98490 22334", email: "orders@deccantech.in", city: "Bengaluru", gstin: "29AABCD2233D1Z8", paymentTerms: "Net 15", outstandingBalance: 32400, active: true },
    { id: "sup-3", name: "Nilgiri Tea & Beverages", contactPerson: "Meena Iyer", phone: "+91 94430 33445", email: "supply@nilgiribev.in", city: "Coimbatore", gstin: "33AABCN3344E1Z2", paymentTerms: "Net 30", outstandingBalance: 0, active: true },
    { id: "sup-4", name: "Saffron Care Traders", contactPerson: "Vikram Patel", phone: "+91 98980 44556", email: "dispatch@saffroncare.in", city: "Ahmedabad", gstin: "24AABCS4455F1Z1", paymentTerms: "Net 21", outstandingBalance: 9200, active: true },
    { id: "sup-5", name: "Kaveri Home Essentials", contactPerson: "Ananya Rao", phone: "+91 99001 55667", email: "trade@kaverihome.in", city: "Bengaluru", gstin: "29AABCK5566G1Z9", paymentTerms: "Net 30", outstandingBalance: 4800, active: true },
  ];

  const customers = [
    { id: "cust-1", fullName: "Rohan Kulkarni", phone: "+91 98450 10001", email: "rohan.k@gmail.com", city: "Bengaluru", totalPurchases: 14850, totalOrders: 7, active: true },
    { id: "cust-2", fullName: "Neha Verma", phone: "+91 98450 10002", email: "neha.verma@gmail.com", city: "Bengaluru", totalPurchases: 22410, totalOrders: 6, active: true },
    { id: "cust-3", fullName: "Apex Cafe & Bistro", phone: "+91 98450 10003", email: "billing@apexcafe.in", city: "Bengaluru", gstin: "29AAECA9012M1Z4", totalPurchases: 48690, totalOrders: 8, active: true },
    { id: "cust-4", fullName: "Karthik Menon", phone: "+91 98450 10004", email: "karthik.menon@gmail.com", city: "Bengaluru", totalPurchases: 11240, totalOrders: 5, active: true },
    { id: "cust-5", fullName: "Divya Krishnan", phone: "+91 98450 10005", email: "divya.k@outlook.com", city: "Bengaluru", totalPurchases: 9860, totalOrders: 4, active: true },
  ];

  const products = [
    { id: "p-1", name: "India Gate Basmati Rice 5kg", sku: "GRO-RICE-001", barcode: "8901234500011", category: categories[0], supplier: suppliers[0], purchasePrice: 490, sellingPrice: 620, gstRate: 5, currentStock: 48, minStockLevel: 15, unit: "bag" },
    { id: "p-2", name: "Aashirvaad Chakki Atta 10kg", sku: "GRO-ATTA-002", barcode: "8901234500028", category: categories[0], supplier: suppliers[0], purchasePrice: 395, sellingPrice: 485, gstRate: 0, currentStock: 62, minStockLevel: 20, unit: "bag" },
    { id: "p-3", name: "Fortune Sunlite Oil 5L Jar", sku: "GRO-OIL-003", barcode: "8901234500035", category: categories[0], supplier: suppliers[0], purchasePrice: 610, sellingPrice: 745, gstRate: 5, currentStock: 8, minStockLevel: 12, unit: "jar" },
    { id: "p-4", name: "Tata Toor Dal Premium 1kg", sku: "GRO-DAL-004", barcode: "8901234500042", category: categories[0], supplier: suppliers[0], purchasePrice: 142, sellingPrice: 185, gstRate: 5, currentStock: 95, minStockLevel: 25, unit: "pack" },
    { id: "p-5", name: "USB-C Fast Charger 65W GaN", sku: "ELC-CHG-005", barcode: "8901234500059", category: categories[1], supplier: suppliers[1], purchasePrice: 980, sellingPrice: 1499, gstRate: 18, currentStock: 24, minStockLevel: 8, unit: "pcs" },
    { id: "p-6", name: "Wireless Earbuds Pro ANC", sku: "ELC-AUD-006", barcode: "8901234500066", category: categories[1], supplier: suppliers[1], purchasePrice: 1150, sellingPrice: 1899, gstRate: 18, currentStock: 5, minStockLevel: 10, unit: "pcs" },
    { id: "p-7", name: "20000mAh Power Bank PD", sku: "ELC-PWB-007", barcode: "8901234500073", category: categories[1], supplier: suppliers[1], purchasePrice: 1290, sellingPrice: 1999, gstRate: 18, currentStock: 0, minStockLevel: 6, unit: "pcs" },
    { id: "p-8", name: "Philips 12W LED Bulb Pack", sku: "ELC-LED-008", barcode: "8901234500080", category: categories[1], supplier: suppliers[1], purchasePrice: 320, sellingPrice: 499, gstRate: 12, currentStock: 54, minStockLevel: 15, unit: "pack" },
    { id: "p-9", name: "Tata Tea Gold 500g", sku: "BEV-TEA-009", barcode: "8901234500097", category: categories[2], supplier: suppliers[2], purchasePrice: 240, sellingPrice: 310, gstRate: 5, currentStock: 72, minStockLevel: 20, unit: "pack" },
    { id: "p-10", name: "Nescafe Classic Jar 200g", sku: "BEV-COF-010", barcode: "8901234500103", category: categories[2], supplier: suppliers[2], purchasePrice: 460, sellingPrice: 610, gstRate: 18, currentStock: 31, minStockLevel: 10, unit: "jar" },
    { id: "p-11", name: "Real Mixed Fruit Juice 1L", sku: "BEV-JUI-011", barcode: "8901234500110", category: categories[2], supplier: suppliers[2], purchasePrice: 88, sellingPrice: 125, gstRate: 12, currentStock: 9, minStockLevel: 18, unit: "pack" },
    { id: "p-12", name: "Organic Green Tea 25 Bags", sku: "BEV-GRN-012", barcode: "8901234500127", category: categories[2], supplier: suppliers[2], purchasePrice: 145, sellingPrice: 210, gstRate: 5, currentStock: 44, minStockLevel: 12, unit: "box" },
    { id: "p-13", name: "Dove Moisturizing Soap 4x100g", sku: "PRC-SOP-013", barcode: "8901234500134", category: categories[3], supplier: suppliers[3], purchasePrice: 190, sellingPrice: 265, gstRate: 18, currentStock: 58, minStockLevel: 15, unit: "pack" },
    { id: "p-14", name: "Nivea Soft Light Cream 200ml", sku: "PRC-CRM-014", barcode: "8901234500141", category: categories[3], supplier: suppliers[3], purchasePrice: 210, sellingPrice: 315, gstRate: 18, currentStock: 4, minStockLevel: 10, unit: "jar" },
    { id: "p-15", name: "Colgate Total Toothpaste 240g", sku: "PRC-DEN-015", barcode: "8901234500158", category: categories[3], supplier: suppliers[3], purchasePrice: 135, sellingPrice: 195, gstRate: 18, currentStock: 67, minStockLevel: 20, unit: "pack" },
    { id: "p-16", name: "Himalaya Herbal Shampoo 700ml", sku: "PRC-SHM-016", barcode: "8901234500165", category: categories[3], supplier: suppliers[3], purchasePrice: 310, sellingPrice: 455, gstRate: 18, currentStock: 29, minStockLevel: 10, unit: "bottle" },
    { id: "p-17", name: "Surf Excel Liquid Matic 2L", sku: "HSH-DET-017", barcode: "8901234500172", category: categories[4], supplier: suppliers[4], purchasePrice: 360, sellingPrice: 495, gstRate: 18, currentStock: 38, minStockLevel: 12, unit: "bottle" },
    { id: "p-18", name: "Vim Dishwash Gel Lemon 750ml", sku: "HSH-DSH-018", barcode: "8901234500189", category: categories[4], supplier: suppliers[4], purchasePrice: 140, sellingPrice: 199, gstRate: 18, currentStock: 82, minStockLevel: 20, unit: "bottle" },
    { id: "p-19", name: "Lizol Floor Cleaner Citrus 2L", sku: "HSH-FLR-019", barcode: "8901234500196", category: categories[4], supplier: suppliers[4], purchasePrice: 285, sellingPrice: 399, gstRate: 18, currentStock: 0, minStockLevel: 10, unit: "bottle" },
    { id: "p-20", name: "Harpic Toilet Cleaner 1L", sku: "HSH-BTH-020", barcode: "8901234500202", category: categories[4], supplier: suppliers[4], purchasePrice: 155, sellingPrice: 215, gstRate: 18, currentStock: 41, minStockLevel: 12, unit: "bottle" },
  ];

  const now = Date.now();
  const methods = ["UPI", "CASH", "CARD", "UPI", "BANK_TRANSFER"];
  const sales = Array.from({ length: 24 }, (_, idx) => {
    const p = products[idx % 12];
    const c = customers[idx % customers.length];
    const qty = (idx % 4) + 1;
    const subtotal = p.sellingPrice * qty;
    const gstAmount = Math.round((subtotal * p.gstRate) / 100 * 100) / 100;
    const costOfGoods = p.purchasePrice * qty;
    const totalAmount = subtotal + gstAmount;
    return {
      id: `sale-${idx + 1}`,
      invoiceNumber: `INV-2026-${String(idx + 1).padStart(4, "0")}`,
      customer: c,
      customerName: c.fullName,
      saleDate: new Date(now - (23 - idx) * 86400000).toISOString(),
      subtotal,
      discountAmount: 0,
      gstAmount,
      totalAmount,
      costOfGoods,
      profitAmount: subtotal - costOfGoods,
      paymentMethod: methods[idx % methods.length],
      paymentStatus: "PAID",
      orderStatus: "COMPLETED",
      items: [{ product: p, productName: p.name, sku: p.sku, quantity: qty, unitPrice: p.sellingPrice, costPrice: p.purchasePrice, discountAmount: 0, gstRate: p.gstRate, gstAmount, totalAmount }],
    };
  });

  const purchases = [
    { id: "po-1", purchaseNumber: "PO-2026-001", supplier: suppliers[0], purchaseDate: new Date(now - 14 * 86400000).toISOString(), subtotal: 48500, gstAmount: 2425, discountAmount: 0, totalAmount: 50925, paymentStatus: "PAID", status: "RECEIVED", items: [] },
    { id: "po-2", purchaseNumber: "PO-2026-002", supplier: suppliers[1], purchaseDate: new Date(now - 8 * 86400000).toISOString(), subtotal: 62000, gstAmount: 11160, discountAmount: 0, totalAmount: 73160, paymentStatus: "PARTIAL", status: "RECEIVED", items: [] },
    { id: "po-3", purchaseNumber: "PO-2026-003", supplier: suppliers[3], purchaseDate: new Date(now - 3 * 86400000).toISOString(), subtotal: 26800, gstAmount: 4824, discountAmount: 0, totalAmount: 31624, paymentStatus: "PENDING", status: "ORDERED", items: [] },
  ];

  const transactions = sales.slice(-8).map((s, idx) => ({
    id: `tx-${idx + 1}`,
    product: s.items[0].product,
    transactionType: "SALE",
    quantityChange: -s.items[0].quantity,
    previousStock: s.items[0].product.currentStock + s.items[0].quantity,
    newStock: s.items[0].product.currentStock,
    reason: `Invoice ${s.invoiceNumber}`,
    createdAt: s.saleDate,
  }));

  const notifications = products
    .filter((p) => p.currentStock <= p.minStockLevel)
    .map((p) => ({
      id: `notif-${p.id}`,
      type: p.currentStock === 0 ? "OUT_OF_STOCK" : "LOW_STOCK",
      severity: p.currentStock === 0 ? "CRITICAL" : "WARNING",
      title: `${p.currentStock === 0 ? "Out of Stock" : "Low Stock"}: ${p.name}`,
      message: p.currentStock === 0
        ? `Current stock is 0 ${p.unit} (Minimum level: ${p.minStockLevel}). Reorder immediately.`
        : `Only ${p.currentStock} ${p.unit} remaining (Minimum level: ${p.minStockLevel}). Restock recommended.`,
      product: p,
      read: false,
      resolved: false,
      createdAt: new Date(now - 3600000).toISOString(),
    }));

  const settings = {
    businessName: "StockPulse Retail Mart",
    tagline: "Smart Inventory, Billing & Business Growth",
    address: "42 MG Road, Indiranagar, Bengaluru, Karnataka 560038",
    phone: "+91 80 4567 8910",
    email: "hello@stockpulse.in",
    gstin: "29AABCS1429B1Z1",
    currencySymbol: "₹",
    currencyCode: "INR",
    defaultGstRate: 18,
    invoicePrefix: "INV",
    allowNegativeStock: false,
    lowStockNotifications: true,
  };

  const users = [
    { id: "u-admin", fullName: "Aarav Sharma", email: "admin@stockpulse.in", phone: "+91 98765 43210", password: "Admin@123", role: "ADMIN" },
    { id: "u-staff", fullName: "Priya Nair", email: "staff@stockpulse.in", phone: "+91 98765 43211", password: "Staff@123", role: "STAFF" },
  ];

  return { categories, suppliers, customers, products, sales, purchases, transactions, notifications, settings, users };
}

type Store = ReturnType<typeof seedStore>;

function loadStore(): Store {
  if (typeof window === "undefined") return seedStore();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  const initial = seedStore();
  localStorage.setItem(STORE_KEY, JSON.stringify(initial));
  return initial;
}

function saveStore(store: Store) {
  if (typeof window !== "undefined") localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

async function localDispatch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const store = loadStore();
  const method = (options.method || "GET").toUpperCase();
  const [rawPath, queryStr = ""] = endpoint.split("?");
  const params = new URLSearchParams(queryStr);
  const body = options.body ? JSON.parse(String(options.body)) : {};

  // ---- AUTH ----
  if (rawPath === "/auth/register" && method === "POST") {
    const email = String(body.email || "").trim().toLowerCase();
    if (!email || !body.password) throw new Error("Email and password are required");
    if (String(body.password).length < 8) {
      throw new Error("Password must be at least 8 characters long");
    }
    if (store.users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error("Unable to create account with the provided details");
    }
    // Security: public self-registration always receives the least-privilege STAFF role.
    const newUser = {
      id: uid("u"),
      fullName: String(body.fullName || "Staff Member").trim(),
      email,
      phone: String(body.phone || ""),
      password: String(body.password),
      role: "STAFF",
    };
    store.users.push(newUser);
    saveStore(store);
    const { password: _, ...safeUser } = newUser;
    return { token: `sp-${uid("tok")}`, user: safeUser } as T;
  }

  if (rawPath === "/auth/login" && method === "POST") {
    const email = String(body.email || "").trim().toLowerCase();
    const user = store.users.find((u) => u.email.toLowerCase() === email);
    if (!user || user.password !== body.password) {
      throw new Error("Invalid email or password");
    }
    if ((user as any).accountStatus === "BLOCKED") {
      throw new Error("Your account has been blocked by the administrator.");
    }
    (user as any).lastLoginAt = new Date().toISOString();
    saveStore(store);
    const { password: _, ...safeUser } = user;
    return { token: `sp-${uid("tok")}`, user: safeUser } as T;
  }

  if (rawPath === "/auth/forgot-password" && method === "POST") {
    return "Password recovery instructions have been prepared." as T;
  }

  // ---- DASHBOARD ----
  if (rawPath === "/dashboard/summary") {
    const invValue = store.products.reduce((s, p) => s + Number(p.purchasePrice) * p.currentStock, 0);
    const today = new Date().toISOString().slice(0, 10);
    const monthPrefix = today.slice(0, 7);
    const totalRevenue = store.sales.reduce((s, x) => s + Number(x.totalAmount), 0);
    const totalProfit = store.sales.reduce((s, x) => s + Number(x.profitAmount), 0);
    const totalGst = store.sales.reduce((s, x) => s + Number(x.gstAmount), 0);
    return {
      totalProducts: store.products.length,
      totalInventoryValue: invValue,
      totalSalesToday: store.sales.filter((s) => s.saleDate.slice(0, 10) === today).reduce((a, b) => a + b.totalAmount, 0),
      totalSalesThisMonth: store.sales.filter((s) => s.saleDate.slice(0, 7) === monthPrefix).reduce((a, b) => a + b.totalAmount, 0),
      totalRevenue,
      totalProfit,
      totalGst,
      totalOrders: store.sales.length,
      lowStockProducts: store.products.filter((p) => p.currentStock > 0 && p.currentStock <= p.minStockLevel).length,
      outOfStockProducts: store.products.filter((p) => p.currentStock === 0).length,
      totalCustomers: store.customers.length,
      totalSuppliers: store.suppliers.length,
      unreadNotifications: store.notifications.filter((n) => !n.read).length,
    } as T;
  }

  if (rawPath === "/dashboard/sales-chart") {
    const days = Number(params.get("days") || 30);
    const buckets: Record<string, { date: string; revenue: number; profit: number; orders: number }> = {};
    for (let i = Math.min(days, 30) - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const label = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
      buckets[d.toISOString().slice(0, 10)] = { date: label, revenue: 0, profit: 0, orders: 0 };
    }
    store.sales.forEach((s) => {
      const key = s.saleDate.slice(0, 10);
      if (buckets[key]) {
        buckets[key].revenue += Number(s.totalAmount);
        buckets[key].profit += Number(s.profitAmount);
        buckets[key].orders += 1;
      }
    });
    return Object.values(buckets) as T;
  }

  if (rawPath === "/dashboard/top-products") {
    const map: Record<string, { name: string; sku: string; unitsSold: number; revenue: number }> = {};
    store.sales.forEach((s) => s.items.forEach((it) => {
      const k = it.sku || it.productName;
      if (!map[k]) map[k] = { name: it.productName, sku: k, unitsSold: 0, revenue: 0 };
      map[k].unitsSold += it.quantity;
      map[k].revenue += it.totalAmount;
    }));
    return Object.values(map).sort((a, b) => b.revenue - a.revenue).slice(0, 5) as T;
  }

  if (rawPath === "/dashboard/category-sales") {
    const map: Record<string, number> = {};
    store.sales.forEach((s) => s.items.forEach((it) => {
      const cat = it.product?.category?.name || "Other";
      map[cat] = (map[cat] || 0) + Number(it.totalAmount);
    }));
    return Object.entries(map).map(([category, revenue]) => ({ category, revenue })) as T;
  }

  // ---- CATEGORIES ----
  if (rawPath === "/categories" && method === "GET") return store.categories as T;
  if (rawPath === "/categories" && method === "POST") {
    const cat = { id: uid("cat"), name: body.name, slug: String(body.name).toLowerCase().replace(/[^a-z0-9]+/g, "-"), description: body.description || "", color: body.color || "#2563EB", icon: "Tags", active: true };
    store.categories.push(cat); saveStore(store); return cat as T;
  }
  if (rawPath.startsWith("/categories/") && method === "DELETE") {
    const id = rawPath.split("/")[2];
    store.categories = store.categories.filter((c) => c.id !== id); saveStore(store); return undefined as T;
  }

  // ---- PRODUCTS ----
  if (rawPath === "/products" && method === "GET") {
    const q = (params.get("search") || "").toLowerCase();
    const catId = params.get("categoryId") || "";
    const content = store.products.filter((p) =>
      (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)) &&
      (!catId || p.category?.id === catId)
    );
    return { content } as T;
  }
  if (rawPath === "/products" && method === "POST") {
    const category = store.categories.find((c) => c.id === body.categoryId) || store.categories[0];
    const prod = {
      id: uid("p"), name: body.name, sku: body.sku || `SKU-${Math.floor(10000 + Math.random() * 90000)}`,
      barcode: body.barcode || "", category, supplier: store.suppliers[0],
      purchasePrice: Number(body.purchasePrice || 0), sellingPrice: Number(body.sellingPrice || 0),
      gstRate: Number(body.gstRate ?? 18), currentStock: Number(body.currentStock || 0),
      minStockLevel: Number(body.minStockLevel ?? 10), unit: body.unit || "pcs",
    };
    store.products.unshift(prod); saveStore(store); return prod as T;
  }
  if (rawPath.startsWith("/products/") && method === "PUT") {
    const id = rawPath.split("/")[2];
    const idx = store.products.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error("Product not found");
    const cat = store.categories.find((c) => c.id === body.categoryId) || store.products[idx].category;
    store.products[idx] = { ...store.products[idx], ...body, category: cat };
    saveStore(store); return store.products[idx] as T;
  }
  if (rawPath.startsWith("/products/") && method === "DELETE") {
    const id = rawPath.split("/")[2];
    store.products = store.products.filter((p) => p.id !== id); saveStore(store); return undefined as T;
  }

  // ---- INVENTORY ----
  if (rawPath === "/inventory") return store.products as T;
  if (rawPath === "/inventory/low-stock") return store.products.filter((p) => p.currentStock <= p.minStockLevel) as T;
  if (rawPath === "/inventory/transactions") return { content: store.transactions } as T;
  if (rawPath.startsWith("/inventory/") && method === "POST") {
    const p = store.products.find((x) => x.id === body.productId);
    if (!p) throw new Error("Product not found");
    const qty = Number(body.quantity || 0);
    const prev = p.currentStock;
    const isIn = rawPath.includes("stock-in");
    const delta = isIn ? qty : -qty;
    if (prev + delta < 0 && !store.settings.allowNegativeStock) throw new Error("Insufficient stock available");
    p.currentStock = Math.max(0, prev + delta);
    store.transactions.unshift({ id: uid("tx"), product: p, transactionType: isIn ? "STOCK_IN" : "STOCK_OUT", quantityChange: delta, previousStock: prev, newStock: p.currentStock, reason: body.reason || "Manual update", createdAt: new Date().toISOString() });
    saveStore(store); return p as T;
  }

  // ---- SALES / POS ----
  if (rawPath === "/sales" && method === "GET") return { content: store.sales } as T;
  if (rawPath === "/sales" && method === "POST") {
    const cust = store.customers.find((c) => c.id === body.customerId) || null;
    let subtotal = 0, gstAmount = 0, costOfGoods = 0;
    const items = (body.items || []).map((reqItem: { productId: string; quantity: number }) => {
      const p = store.products.find((x) => x.id === reqItem.productId);
      if (!p) throw new Error("Product not found");
      if (p.currentStock < reqItem.quantity && !store.settings.allowNegativeStock) throw new Error(`Insufficient stock for ${p.name}`);
      const sub = p.sellingPrice * reqItem.quantity;
      const gst = Math.round((sub * p.gstRate) / 100 * 100) / 100;
      const cost = p.purchasePrice * reqItem.quantity;
      subtotal += sub; gstAmount += gst; costOfGoods += cost;
      const prev = p.currentStock;
      p.currentStock = Math.max(0, prev - reqItem.quantity);
      store.transactions.unshift({ id: uid("tx"), product: p, transactionType: "SALE", quantityChange: -reqItem.quantity, previousStock: prev, newStock: p.currentStock, reason: "POS Sale", createdAt: new Date().toISOString() });
      return { product: p, productName: p.name, sku: p.sku, quantity: reqItem.quantity, unitPrice: p.sellingPrice, costPrice: p.purchasePrice, discountAmount: 0, gstRate: p.gstRate, gstAmount: gst, totalAmount: sub + gst };
    });
    const disc = Math.min(subtotal, Math.max(0, Number(body.discountAmount || 0)));
    const method = String(body.paymentMethod || "CASH").toUpperCase();
    const sale = {
      id: uid("sale"),
      invoiceNumber: `${store.settings.invoicePrefix || "INV"}-2026-${Math.floor(100000 + Math.random() * 900000)}`,
      customer: cust, customerName: cust?.fullName || "Walk-in Customer",
      saleDate: new Date().toISOString(), subtotal, discountAmount: disc, gstAmount,
      totalAmount: Math.max(0, subtotal - disc + gstAmount), costOfGoods,
      profitAmount: subtotal - disc - costOfGoods,
      paymentMethod: method, paymentStatus: method === "CASH" ? "PAID" : "PENDING", orderStatus: "COMPLETED", items,
    };
    store.sales.unshift(sale);
    if (cust) { cust.totalOrders += 1; cust.totalPurchases += sale.totalAmount; }
    // Auto-update open cash register if present
    const regs = (store as any).registers || [];
    const openReg = regs.find((r: any) => r.status === "OPEN");
    if (openReg) {
      const m = String(sale.paymentMethod || "").toUpperCase();
      if (m === "CASH") openReg.cashSales += sale.totalAmount;
      else if (m === "UPI") openReg.upiSales += sale.totalAmount;
      else openReg.cardSales += sale.totalAmount;
      openReg.expectedCash = openReg.openingCash + openReg.cashSales - openReg.cashExpenses - openReg.cashRefunds;
    }
    saveStore(store); return sale as T;
  }

  // ---- HELD BILLS (F8 / F9) ----
  if (rawPath === "/pos/held-bills" && method === "GET") return ((store as any).heldBills || []) as T;
  if (rawPath === "/pos/held-bills" && method === "POST") {
    const hb = { id: uid("hb"), holdRef: `HOLD-${Math.floor(100 + Math.random() * 900)}`, ...body, createdAt: new Date().toISOString() };
    (store as any).heldBills = [hb, ...((store as any).heldBills || [])];
    saveStore(store);
    return hb as T;
  }
  if (rawPath.startsWith("/pos/held-bills/") && method === "DELETE") {
    const id = rawPath.split("/")[3];
    (store as any).heldBills = ((store as any).heldBills || []).filter((x: any) => x.id !== id);
    saveStore(store);
    return undefined as T;
  }

  // ---- CASH REGISTER & DAILY CLOSING ----
  if (rawPath === "/register/current") {
    const regs = (store as any).registers || [];
    return (regs.find((r: any) => r.status === "OPEN") || null) as T;
  }
  if (rawPath === "/register/history") return ((store as any).registers || []) as T;
  if (rawPath === "/register/open" && method === "POST") {
    const cu = getStoredUser();
    const opening = Math.max(0, Number(body.openingCash || 0));
    const reg = {
      id: uid("reg"),
      cashierName: cu?.fullName || "Cashier",
      openingCash: opening, cashSales: 0, upiSales: 0, cardSales: 0,
      cashExpenses: 0, cashRefunds: 0, expectedCash: opening,
      status: "OPEN", openedAt: new Date().toISOString(),
    };
    (store as any).registers = [reg, ...((store as any).registers || [])];
    saveStore(store);
    return reg as T;
  }
  if (rawPath === "/register/expense" && method === "POST") {
    const reg = ((store as any).registers || []).find((r: any) => r.status === "OPEN");
    if (!reg) throw new Error("No open register shift");
    reg.cashExpenses += Math.max(0, Number(body.amount || 0));
    reg.expectedCash = reg.openingCash + reg.cashSales - reg.cashExpenses - reg.cashRefunds;
    saveStore(store);
    return reg as T;
  }
  if (rawPath === "/register/close" && method === "POST") {
    const reg = ((store as any).registers || []).find((r: any) => r.status === "OPEN");
    if (!reg) throw new Error("No open register shift");
    const actual = Math.max(0, Number(body.actualCash || 0));
    reg.actualCash = actual;
    reg.cashDifference = actual - reg.expectedCash;
    reg.closingBalance = actual;
    reg.status = "CLOSED";
    reg.closedAt = new Date().toISOString();
    reg.notes = body.notes || "";
    saveStore(store);
    return reg as T;
  }

  // ---- PURCHASES ----
  if (rawPath === "/purchases" && method === "GET") return store.purchases as T;
  if (rawPath.endsWith("/receive") && method === "POST") {
    const id = rawPath.split("/")[2];
    const po = store.purchases.find((x) => x.id === id);
    if (po) { po.status = "RECEIVED"; saveStore(store); return po as T; }
  }

  // ---- CUSTOMERS & SUPPLIERS ----
  if (rawPath === "/customers" && method === "GET") return store.customers as T;
  if (rawPath === "/customers" && method === "POST") { const c = { id: uid("cust"), ...body, totalPurchases: 0, totalOrders: 0, active: true }; store.customers.unshift(c); saveStore(store); return c as T; }
  if (rawPath.startsWith("/customers/") && method === "DELETE") { store.customers = store.customers.filter((c) => c.id !== rawPath.split("/")[2]); saveStore(store); return undefined as T; }

  if (rawPath === "/suppliers" && method === "GET") return store.suppliers as T;
  if (rawPath === "/suppliers" && method === "POST") { const s = { id: uid("sup"), ...body, outstandingBalance: 0, active: true }; store.suppliers.unshift(s); saveStore(store); return s as T; }
  if (rawPath.startsWith("/suppliers/") && method === "DELETE") { store.suppliers = store.suppliers.filter((s) => s.id !== rawPath.split("/")[2]); saveStore(store); return undefined as T; }

  // ---- REPORTS ----
  if (rawPath === "/reports/profit-loss") {
    const grossRevenue = store.sales.reduce((s, x) => s + x.subtotal, 0);
    const discounts = store.sales.reduce((s, x) => s + x.discountAmount, 0);
    const costOfGoodsSold = store.sales.reduce((s, x) => s + x.costOfGoods, 0);
    const gstCollected = store.sales.reduce((s, x) => s + x.gstAmount, 0);
    return { grossRevenue, discounts, netRevenue: grossRevenue - discounts, costOfGoodsSold, gstCollected, netProfit: grossRevenue - discounts - costOfGoodsSold } as T;
  }
  if (rawPath === "/reports/inventory") {
    const totalCostValue = store.products.reduce((s, p) => s + p.purchasePrice * p.currentStock, 0);
    const totalRetailValue = store.products.reduce((s, p) => s + p.sellingPrice * p.currentStock, 0);
    return { totalProducts: store.products.length, totalCostValue, totalRetailValue, potentialProfit: totalRetailValue - totalCostValue } as T;
  }
  if (rawPath === "/reports/gst") {
    const byRate: Record<string, { gstRate: string; taxableValue: number; gstAmount: number }> = {};
    store.sales.forEach((s) => s.items.forEach((it) => {
      const k = `${it.gstRate}%`;
      if (!byRate[k]) byRate[k] = { gstRate: k, taxableValue: 0, gstAmount: 0 };
      byRate[k].taxableValue += it.unitPrice * it.quantity;
      byRate[k].gstAmount += it.gstAmount;
    }));
    return Object.values(byRate) as T;
  }

  // ---- NOTIFICATIONS & SETTINGS ----
  if (rawPath === "/notifications" && method === "GET") return store.notifications as T;
  if (rawPath === "/notifications/read-all") { store.notifications.forEach((n) => { n.read = true; }); saveStore(store); return undefined as T; }
  if (rawPath === "/settings" && method === "GET") return store.settings as T;
  if (rawPath === "/settings" && method === "PUT") { store.settings = { ...store.settings, ...body }; saveStore(store); return store.settings as T; }

  // ---- LIVE USER STATS & ADMIN PORTAL ----
  const superAdminEmail = "mohammedtanveer0049@gmail.com";
  const currentUser = getStoredUser();
  const isBlocked = (u: any) => u.accountStatus === "BLOCKED";
  if (rawPath === "/users/live-stats") {
    const blockedUsers = store.users.filter(isBlocked).length;
    const onlineUsers = currentUser && !store.users.find((u: any) => u.email === currentUser.email && isBlocked(u)) ? 1 : 0;
    return {
      totalRegisteredUsers: store.users.length,
      currentlyLoggedInUsers: onlineUsers,
      activeSessions: onlineUsers,
      blockedUsers,
    } as T;
  }
  if (rawPath.startsWith("/admin/")) {
    if (!currentUser || String(currentUser.email || "").toLowerCase() !== superAdminEmail) {
      throw new Error("Access denied: Super Administrator only.");
    }
    const activity = (store as any).activity || [];
    if (rawPath === "/admin/dashboard") {
      const blockedUsers = store.users.filter(isBlocked).length;
      return {
        totalRegisteredUsers: store.users.length,
        currentlyLoggedInUsers: 1,
        activeSessions: 1,
        blockedUsers,
        newRegistrations: store.users.length,
        recentActivity: activity,
      } as T;
    }
    if (rawPath === "/admin/users" && method === "GET") {
      return store.users.map((u: any) => ({
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        role: u.role,
        registeredAt: u.registeredAt || new Date().toISOString(),
        lastLoginAt: u.lastLoginAt || null,
        accountStatus: isBlocked(u) ? "BLOCKED" : "ACTIVE",
        loginStatus: u.email.toLowerCase() === currentUser.email.toLowerCase() ? "ONLINE" : "OFFLINE",
        isProtectedAdmin: u.email.toLowerCase() === superAdminEmail,
      })) as T;
    }
    if (rawPath.endsWith("/block") && method === "PATCH") {
      const id = rawPath.split("/")[3];
      const u: any = store.users.find((x: any) => x.id === id);
      if (!u) throw new Error("User not found");
      if (u.email.toLowerCase() === superAdminEmail) throw new Error("Super Admin cannot be blocked");
      u.accountStatus = "BLOCKED";
      (store as any).activity = [{ id: uid("act"), activityType: "BLOCK_USER", details: `Blocked ${u.email}`, createdAt: new Date().toISOString() }, ...activity].slice(0, 30);
      saveStore(store);
      return { id: u.id, accountStatus: "BLOCKED" } as T;
    }
    if (rawPath.endsWith("/unblock") && method === "PATCH") {
      const id = rawPath.split("/")[3];
      const u: any = store.users.find((x: any) => x.id === id);
      if (!u) throw new Error("User not found");
      u.accountStatus = "ACTIVE";
      (store as any).activity = [{ id: uid("act"), activityType: "UNBLOCK_USER", details: `Unblocked ${u.email}`, createdAt: new Date().toISOString() }, ...activity].slice(0, 30);
      saveStore(store);
      return { id: u.id, accountStatus: "ACTIVE" } as T;
    }
    if (rawPath.startsWith("/admin/users/") && method === "DELETE") {
      const id = rawPath.split("/")[3];
      const u: any = store.users.find((x: any) => x.id === id);
      if (u && u.email.toLowerCase() === superAdminEmail) throw new Error("Super Admin cannot be removed");
      store.users = store.users.filter((x: any) => x.id !== id);
      (store as any).activity = [{ id: uid("act"), activityType: "REMOVE_USER", details: `Removed ${u?.email || id}`, createdAt: new Date().toISOString() }, ...activity].slice(0, 30);
      saveStore(store);
      return undefined as T;
    }
  }

  return [] as unknown as T;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  // Use live external backend only if explicitly configured
  if (CONFIGURED_API) {
    const token = getStoredToken();
    const method = (options.method || "GET").toUpperCase();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "X-Request-Id": typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      ...(options.headers as Record<string, string>),
    };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    // Prevent duplicate invoice creation / double stock deduction on retries
    if (method === "POST" && endpoint.startsWith("/sales") && !headers["Idempotency-Key"]) {
      headers["Idempotency-Key"] = typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }
    const res = await fetch(`${CONFIGURED_API}${endpoint}`, { ...options, headers });
    if (res.status === 401 && typeof window !== "undefined" && !endpoint.startsWith("/auth/")) {
      clearAuthSession();
      window.location.href = "/login";
      throw new Error("Your session has expired. Please sign in again.");
    }
    const json: ApiEnvelope<T> = await res.json().catch(() => ({
      success: false,
      message: "Unable to reach the server. Please try again.",
      data: undefined as unknown as T,
      timestamp: new Date().toISOString(),
    }));
    if (!res.ok || !json.success) throw new Error(json.message || "Request failed");
    return json.data;
  }

  return localDispatch<T>(endpoint, options);
}
