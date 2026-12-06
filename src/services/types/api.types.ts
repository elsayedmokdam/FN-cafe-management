export interface ApiResponse<T = unknown> {
  message: string;
  status: number;
  data: T;
}

export interface PaginatedData<T> {
  count: number;
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    unreadCount?: number;
  };
}

export type PaymentMethod = "cash" | "wallet" | "bank_transfer";
export type ProductType = "ready" | "recipe";
export type OrderStatus =
  | "new"
  | "confirmed"
  | "preparing"
  | "ready"
  | "served"
  | "completed"
  | "cancelled";
export type TableStatus = "available" | "occupied" | "reserved" | "waiting_payment";
