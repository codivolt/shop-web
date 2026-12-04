import type { OrderStatus } from "./types";

export const ORDER_PROGRESS_STEPS: { status: OrderStatus; label: string }[] = [
  { status: "pending", label: "ثبت شد" },
  { status: "processing", label: "پردازش" },
  { status: "shipped", label: "ارسال" },
  { status: "delivered", label: "تحویل" },
];

export const ACTIVE_ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "processing",
  "shipped",
];
