import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchActiveDeliveryOptions,
  fetchAllDeliveryOptionsAdmin,
  createDeliveryOption,
  updateDeliveryOption,
  deleteDeliveryOption,
} from "@/services/delivery-options";
import type { DeliveryOptionInput } from "@/types/delivery-option";

export const deliveryOptionKeys = {
  all: ["delivery-options"] as const,
  public: ["delivery-options", "public"] as const,
  admin: ["delivery-options", "admin"] as const,
};

export function usePublicDeliveryOptions() {
  return useQuery({
    queryKey: deliveryOptionKeys.public,
    queryFn: fetchActiveDeliveryOptions,
    staleTime: 60_000,
  });
}

export function useAdminDeliveryOptions(enabled: boolean) {
  return useQuery({
    queryKey: deliveryOptionKeys.admin,
    queryFn: fetchAllDeliveryOptionsAdmin,
    enabled,
  });
}

export function useDeliveryOptionMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    void qc.invalidateQueries({ queryKey: deliveryOptionKeys.public });
    void qc.invalidateQueries({ queryKey: deliveryOptionKeys.admin });
  };

  const createMut = useMutation({
    mutationFn: (body: DeliveryOptionInput) => createDeliveryOption(body),
    onSuccess: invalidate,
  });

  const updateMut = useMutation({
    mutationFn: (p: { id: string; body: Partial<DeliveryOptionInput> }) =>
      updateDeliveryOption(p.id, p.body),
    onSuccess: invalidate,
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => deleteDeliveryOption(id),
    onSuccess: invalidate,
  });

  return { createMut, updateMut, deleteMut };
}
