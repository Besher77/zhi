import { useQuery } from "@tanstack/react-query";
import {
  fetchMyOrders,
  fetchMyOrderDetail,
} from "@/services/my-orders";

export const myOrdersKeys = {
  all: ["my-orders"] as const,
  list: (userId: string) => [...myOrdersKeys.all, "list", userId] as const,
  detail: (userId: string, orderId: string) =>
    [...myOrdersKeys.all, "detail", userId, orderId] as const,
};

export function useMyOrdersList(userId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: myOrdersKeys.list(userId ?? ""),
    queryFn: () => fetchMyOrders(userId!),
    enabled: enabled && !!userId,
  });
}

export function useMyOrderDetail(
  userId: string | undefined,
  orderId: string | undefined,
  enabled: boolean,
) {
  return useQuery({
    queryKey: myOrdersKeys.detail(userId ?? "", orderId ?? ""),
    queryFn: () => fetchMyOrderDetail(orderId!, userId!),
    enabled: enabled && !!userId && !!orderId,
  });
}
