export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface CategoryRef {
  id: string;
  name: string;
  type: "TOP" | "SUB";
  parentId?: string | null;
}

export type StockStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
export type PaymentType = "CASH" | "KBZPAY" | "WAVEPAY" | "CARD" | "BANKING";
export type OrderStatus = "COMPLETED" | "PROCESSING" | "CANCELLED";
export type PaymentStatus = "PAID" | "PARTIAL" | "UNPAID";
export type ProductType = "STOCK_CONTROL" | "NO_STOCK_CONTROL";
export type Availability = "AVAILABLE" | "UNAVAILABLE";

export interface WholesaleTier {
  minQuantity: number;
  unitPrice: number;
}

export interface PosProduct {
  productId: string;
  name: string;
  code: string;
  barcode: string | null;
  sellingPrice: number;
  discount: number;
  finalPrice: number;
  wholesaleTiers: WholesaleTier[];
  stockQty: number;
  stockStatus: StockStatus;
  isSellable: boolean;
  topCategory: CategoryRef;
  subCategory: CategoryRef;
}

export interface CheckoutItemInput {
  productId: string;
  quantity: number;
  unitPrice: number;
  discount: number;
}

export interface CheckoutInput {
  customerId?: string | null;
  items: CheckoutItemInput[];
  status?: OrderStatus;
  paymentType: PaymentType;
  paidAmount: number;
  orderDiscount?: number;
  deliveryFee?: number;
  taxAmount?: number;
  notes?: string | null;
}

export interface OrderCustomer {
  id: string | null;
  name: string;
  phone: string | null;
}

export interface OrderCashier {
  id: string;
  username: string;
  role: string;
}

export interface OrderListItem {
  id: string;
  invoiceNumber: string;
  customerName: string;
  subtotal: number;
  itemDiscount: number;
  orderDiscount: number;
  deliveryFee: number;
  taxAmount: number;
  netTotal: number;
  paymentType: PaymentType | null;
  status: OrderStatus;
  notes: string | null;
  createdAt: string;
  paidTotal: number;
  refundedTotal: number;
  balanceDue: number;
  paymentStatus: PaymentStatus;
}

export interface OrderItemDetail {
  id: string;
  productId: string;
  productName: string;
  productCode: string;
  unitPrice: number;
  discount: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderPayment {
  id: string;
  paymentType: PaymentType;
  paidAmount: number;
  changeAmount: number;
  note?: string | null;
  createdAt: string;
}

export interface OrderRefundItem {
  id: string;
  orderItemId: string;
  productId: string;
  quantity: number;
  unitRefundAmount: number;
  lineRefundAmount: number;
  restock: boolean;
}

export interface OrderRefund {
  id: string;
  paymentType: PaymentType;
  amount: number;
  note: string | null;
  createdAt: string;
  items: OrderRefundItem[];
}

export interface OrderTotals {
  subtotal: number;
  itemDiscount: number;
  orderDiscount: number;
  deliveryFee: number;
  taxAmount: number;
  netTotal: number;
}

export interface OrderDetail {
  id: string;
  invoiceNumber: string;
  date?: string;
  createdAt?: string;
  cashier?: OrderCashier | string | null;
  customer?: OrderCustomer;
  customerId?: string | null;
  items: OrderItemDetail[];
  payments?: OrderPayment[];
  payment?: OrderPayment;
  refunds?: OrderRefund[];
  totals?: OrderTotals;
  paidTotal?: number;
  refundedTotal?: number;
  balanceDue?: number;
  paymentStatus?: PaymentStatus;
  subtotal?: number;
  itemDiscount?: number;
  orderDiscount?: number;
  deliveryFee?: number;
  taxAmount?: number;
  netTotal?: number;
  notes: string | null;
  status: OrderStatus;
}

export interface OrderReceipt {
  shopInfo: {
    name: string;
    address: string | null;
    phone: string | null;
    receiptPaperWidthMm?: number;
  };
  invoiceNumber: string;
  date: string;
  cashier?: OrderCashier | string | null;
  customer: OrderCustomer;
  items: Array<{
    lineType?: "PART" | "LABOR";
    productName: string;
    productCode: string;
    unitPrice: number;
    discount: number;
    quantity: number;
    totalAmount: number;
  }>;
  totals: OrderTotals;
  payments: OrderPayment[];
  refunds?: OrderRefund[];
  paidTotal?: number;
  refundedTotal?: number;
  balanceDue?: number;
  paymentStatus?: PaymentStatus;
  notes: string | null;
}

export interface Customer {
  id: string;
  name: string;
  phone: string | null;
  address: string | null;
  note: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OutstandingOrder {
  id: string;
  invoiceNumber: string;
  netTotal: number;
  paidTotal: number;
  refundedTotal: number;
  balanceDue: number;
  createdAt: string;
}

export interface OutstandingItem {
  customer: {
    id: string;
    name: string;
    phone: string | null;
  };
  order: OutstandingOrder;
}

export interface CustomerInput {
  name: string;
  phone?: string | null;
  address?: string | null;
  note?: string | null;
  isActive?: boolean;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string | null;
  address: string | null;
  note: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SupplierInput {
  name: string;
  phone?: string | null;
  address?: string | null;
  note?: string | null;
  isActive?: boolean;
}

export interface SupplierRef {
  id: string;
  name: string;
  phone: string | null;
}

export interface InventoryBalanceItem {
  productId: string;
  name: string;
  code: string;
  barcode: string | null;
  topCategory: CategoryRef;
  subCategory: CategoryRef;
  warehouseName: string;
  stockQty: number;
  sellingPrice: number;
  availability: Availability;
  stockStatus: StockStatus;
}

export interface InventoryBalanceResponse {
  items: InventoryBalanceItem[];
  summary: {
    totalProducts: number;
    totalStockQty: number;
    lowStockCount: number;
    outOfStockCount: number;
  };
  meta: PaginationMeta;
}

export interface SalesReportItem {
  productId: string;
  productName: string;
  productCode: string;
  categoryName: string;
  soldQty: number;
  grossAmount: number;
  discountAmount: number;
  netAmount: number;
  averageBuyPrice: number;
  estimatedProfit: number;
}

export interface SalesReportResponse {
  items: SalesReportItem[];
  summary: {
    soldQty: number;
    grossAmount: number;
    discountAmount: number;
    netAmount: number;
    estimatedProfit: number;
  };
  meta: PaginationMeta;
}

export interface PaymentSummaryItem {
  paymentType: PaymentType;
  amount: number;
  count: number;
}

export interface CashSummaryResponse {
  date?: string;
  fromDate?: string;
  toDate?: string;
  salesTotal: number;
  itemDiscount: number;
  orderDiscount: number;
  deliveryFee: number;
  taxAmount: number;
  netSalesTotal: number;
  orderCount: number;
  soldItemQty: number;
  totalRefunds?: number;
  refundSummary?: PaymentSummaryItem[];
  totalExpenses: number;
  expenseSummary: PaymentSummaryItem[];
  totalServiceFees?: number;
  cashInHand: number;
  paymentSummary: PaymentSummaryItem[];
}

export interface Product {
  id: string;
  name: string;
  code: string;
  barcode: string | null;
  sellingPrice: number;
  discount: number;
  unit: string | null;
  description: string | null;
  type: ProductType;
  availability: Availability;
  topCategoryId: string;
  subCategoryId: string;
  topCategory?: CategoryRef;
  subCategory?: CategoryRef;
  saleOrder: number;
  stockQty: number;
  isActive: boolean;
  wholesaleTiers?: WholesaleTier[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductInput {
  name: string;
  code: string;
  barcode?: string | null;
  sellingPrice: number;
  discount?: number;
  unit?: string | null;
  description?: string | null;
  type?: ProductType;
  availability?: Availability;
  topCategoryId: string;
  subCategoryId: string;
  saleOrder?: number;
  isActive?: boolean;
  wholesaleTiers?: WholesaleTier[];
  initialStockQty?: number;
  buyPrice?: number | null;
}

export interface ProductExcelImportSummary {
  dryRun: boolean;
  totalRows: number;
  createdCategories: number;
  createdProducts: number;
  updatedProducts: number;
  stockMovementsCreated: number;
  skippedRows: number;
  errors: Record<string, string[]>;
  warnings: Record<string, string[]>;
}

export interface Category {
  id: string;
  name: string;
  type: "TOP" | "SUB";
  parentId: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryInput {
  name: string;
  type: "TOP" | "SUB";
  parentId?: string | null;
}

export interface Expense {
  id: string;
  name: string;
  amount: number;
  category: string | null;
  paymentType: PaymentType;
  expenseDate: string;
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseInput {
  name: string;
  amount: number;
  paymentType: PaymentType;
  expenseDate: string;
  category?: string | null;
  note?: string | null;
}

export type JobCardStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "WAITING_PARTS"
  | "COMPLETED"
  | "INVOICED"
  | "CANCELLED";

export type JobCardItemType = "PART" | "LABOR";

export interface VehicleCustomerRef {
  id: string;
  name: string;
  phone: string | null;
}

export interface Vehicle {
  id: string;
  customerId: string;
  plateNumber: string;
  make: string;
  model: string;
  year: number | null;
  color: string | null;
  vin: string | null;
  odometer: number | null;
  note: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  customer: VehicleCustomerRef;
}

export interface VehicleInput {
  customerId: string;
  plateNumber: string;
  make: string;
  model: string;
  year?: number | null;
  color?: string | null;
  vin?: string | null;
  odometer?: number | null;
  note?: string | null;
  isActive?: boolean;
}

export interface ServiceCatalogItem {
  id: string;
  name: string;
  code: string;
  sellingPrice: number;
  description: string | null;
  estimatedMinutes: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceCatalogInput {
  name: string;
  code: string;
  sellingPrice: number;
  description?: string | null;
  estimatedMinutes?: number | null;
  isActive?: boolean;
}

export interface JobCardVehicleRef {
  id: string;
  plateNumber: string;
  make: string;
  model: string;
  year: number | null;
  color: string | null;
}

export interface JobCardOrderRef {
  id: string;
  invoiceNumber: string;
  netTotal: number;
  status: OrderStatus;
  createdAt: string;
}

export interface JobCardItem {
  id: string;
  jobCardId: string;
  itemType: JobCardItemType;
  productId: string | null;
  serviceCatalogId: string | null;
  name: string;
  code: string;
  unitPrice: number;
  discount: number;
  quantity: number;
  lineTotal: number;
  unitCost: number | null;
  createdAt: string;
}

export interface JobCard {
  id: string;
  jobNumber: string;
  customerId: string;
  vehicleId: string;
  status: JobCardStatus;
  complaint: string;
  diagnosis: string | null;
  notes: string | null;
  odometerIn: number | null;
  odometerOut: number | null;
  subtotal: number;
  itemDiscount: number;
  orderDiscount: number;
  taxAmount: number;
  netTotal: number;
  orderId: string | null;
  openedAt: string;
  completedAt: string | null;
  createdById: string | null;
  createdAt: string;
  updatedAt: string;
  customer: VehicleCustomerRef;
  vehicle: JobCardVehicleRef;
  order?: JobCardOrderRef | null;
  items: JobCardItem[];
  createdBy?: OrderCashier | null;
}

export interface JobCardInput {
  customerId: string;
  vehicleId: string;
  complaint: string;
  diagnosis?: string | null;
  notes?: string | null;
  odometerIn?: number | null;
  status?: JobCardStatus;
}

export interface JobCardIntakeInput {
  plateNumber: string;
  customerName: string;
  customerPhone?: string | null;
  make?: string | null;
  model?: string | null;
  year?: number | null;
  color?: string | null;
  vin?: string | null;
  complaint: string;
  diagnosis?: string | null;
  notes?: string | null;
  odometerIn?: number | null;
  status?: JobCardStatus;
}

export interface UpdateJobCardInput {
  complaint?: string;
  diagnosis?: string | null;
  notes?: string | null;
  odometerIn?: number | null;
  odometerOut?: number | null;
  orderDiscount?: number;
  taxAmount?: number;
  status?: Exclude<JobCardStatus, "INVOICED">;
}

export interface JobCardItemInput {
  itemType: JobCardItemType;
  productId?: string;
  serviceCatalogId?: string;
  quantity: number;
  unitPrice?: number;
  discount?: number;
}

export interface UpdateJobCardItemInput {
  quantity?: number;
  unitPrice?: number;
  discount?: number;
}

export interface InvoiceJobCardInput {
  paymentType: PaymentType;
  paidAmount: number;
  orderDiscount?: number;
  taxAmount?: number;
  notes?: string | null;
  status?: "COMPLETED" | "PROCESSING";
}

export interface ProfitReportTotals {
  subtotal: number;
  itemDiscount: number;
  orderDiscount: number;
  taxAmount: number;
}

export interface ProfitReportResponse {
  fromDate: string | null;
  toDate: string | null;
  orderCount: number;
  revenue: number;
  refunds: number;
  netRevenue: number;
  cogs: number;
  grossProfit: number;
  expenses: number;
  netProfit: number;
  totals: ProfitReportTotals;
}

