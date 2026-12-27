export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: "ADMIN" | "STAFF";
  active?: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  color?: string;
  icon?: string;
  active?: boolean;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  gstin?: string;
  paymentTerms?: string;
  outstandingBalance: number;
  active?: boolean;
}

export interface Customer {
  id: string;
  fullName: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  gstin?: string;
  totalPurchases: number;
  totalOrders: number;
  active?: boolean;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode?: string;
  category: Category;
  brand?: string;
  description?: string;
  purchasePrice: number;
  sellingPrice: number;
  gstRate: number;
  currentStock: number;
  minStockLevel: number;
  unit: string;
  imageUrl?: string;
  supplier?: Supplier | null;
  expiryDate?: string;
  damagedStock?: number;
  isSample?: boolean;
  createdAt?: string;
}

export interface SaleItem {
  id?: string;
  product: Product;
  productName: string;
  sku?: string;
  quantity: number;
  unitPrice: number;
  costPrice?: number;
  discountAmount: number;
  gstRate: number;
  gstAmount: number;
  totalAmount: number;
  returnedQuantity?: number;
}

export interface Sale {
  id: string;
  invoiceNumber: string;
  customer?: Customer | null;
  customerName: string;
  saleDate: string;
  subtotal: number;
  discountAmount: number;
  gstAmount: number;
  totalAmount: number;
  costOfGoods: number;
  profitAmount: number;
  paymentMethod: "CASH" | "UPI" | "CARD" | "BANK_TRANSFER" | "SPLIT";
  paymentStatus: "PAID" | "PARTIAL" | "PENDING" | "REFUNDED";
  orderStatus: "COMPLETED" | "CANCELLED" | "RETURNED" | "PARTIAL_RETURN";
  notes?: string;
  items: SaleItem[];
  isSample?: boolean;
}

export interface PurchaseItem {
  id?: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  gstRate: number;
  gstAmount: number;
  totalAmount: number;
}

export interface Purchase {
  id: string;
  purchaseNumber: string;
  supplierInvoiceNo?: string;
  supplier: Supplier;
  purchaseDate: string;
  subtotal: number;
  gstAmount: number;
  discountAmount: number;
  totalAmount: number;
  paymentStatus: "PAID" | "PARTIAL" | "PENDING" | "OVERDUE";
  status: "ORDERED" | "RECEIVED" | "CANCELLED";
  notes?: string;
  items: PurchaseItem[];
}

export interface InventoryTransaction {
  id: string;
  product: Product;
  transactionType: string;
  quantityChange: number;
  previousStock: number;
  newStock: number;
  unitCost?: number;
  reason?: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  type: "LOW_STOCK" | "OUT_OF_STOCK" | "EXPIRY_ALERT" | "ORDER" | "SYSTEM";
  severity: "INFO" | "WARNING" | "CRITICAL";
  title: string;
  message: string;
  product?: Product | null;
  read: boolean;
  resolved: boolean;
  createdAt: string;
}

export interface BusinessSettings {
  id?: string;
  businessName: string;
  tagline?: string;
  address?: string;
  phone?: string;
  email?: string;
  gstin?: string;
  currencySymbol: string;
  currencyCode: string;
  defaultGstRate: number;
  invoicePrefix: string;
  allowNegativeStock: boolean;
  lowStockNotifications: boolean;
}

export interface DashboardSummary {
  totalProducts: number;
  totalInventoryValue: number;
  totalSalesToday: number;
  totalSalesThisMonth: number;
  totalRevenue: number;
  totalProfit: number;
  totalGst: number;
  totalOrders: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalCustomers: number;
  totalSuppliers: number;
  unreadNotifications: number;
}
