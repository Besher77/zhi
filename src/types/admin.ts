export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type AdminOrderItem = {
  productName: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
};

export type AdminOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  email: string;
  items: AdminOrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
  paymentMethod: string;
  paymentStatus: string;
  branchId: string | null;
  branchNameEn: string | null;
  branchNameAr: string | null;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  isBlocked: boolean;
  ordersCount: number;
  createdAt: string;
};
