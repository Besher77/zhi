import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchAdminOrders,
  updateAdminOrderStatus,
  deleteAdminOrder,
} from "@/services/admin-orders";
import type { OrderStatus } from "@/types/admin";

export const adminOrdersKey = ["admin", "orders"] as const;

export function useAdminOrdersQuery(enabled: boolean) {
  return useQuery({
    queryKey: adminOrdersKey,
    queryFn: fetchAdminOrders,
    enabled,
  });
}

export function useAdminOrdersMutations() {
  const qc = useQueryClient();
  const invalidate = () =>
    void qc.invalidateQueries({ queryKey: adminOrdersKey });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      updateAdminOrderStatus(id, status),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteAdminOrder(id),
    onSuccess: invalidate,
  });

  return { updateStatus, remove };
}
