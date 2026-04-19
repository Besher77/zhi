import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchSavedPaymentMethods,
  createSavedPaymentMethod,
  updateSavedPaymentMethod,
  deleteSavedPaymentMethod,
} from "@/services/saved-payment-methods";
import type { SavedPaymentMethodInput } from "@/types/saved-prefs";

export const savedPaymentKeys = {
  all: ["saved-payment-methods"] as const,
  list: (userId: string) => [...savedPaymentKeys.all, userId] as const,
};

export function useSavedPaymentMethodsList(userId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: savedPaymentKeys.list(userId ?? ""),
    queryFn: () => fetchSavedPaymentMethods(userId!),
    enabled: !!userId && enabled,
  });
}

export function useSavedPaymentMethodMutations(userId: string | undefined) {
  const qc = useQueryClient();
  const uid = userId ?? "";
  const invalidate = () =>
    void qc.invalidateQueries({ queryKey: savedPaymentKeys.list(uid) });

  const createMut = useMutation({
    mutationFn: (input: SavedPaymentMethodInput) =>
      createSavedPaymentMethod(uid, input),
    onSuccess: invalidate,
  });
  const updateMut = useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: Partial<SavedPaymentMethodInput>;
    }) => updateSavedPaymentMethod(uid, id, input),
    onSuccess: invalidate,
  });
  const deleteMut = useMutation({
    mutationFn: (id: string) => deleteSavedPaymentMethod(uid, id),
    onSuccess: invalidate,
  });

  return { createMut, updateMut, deleteMut };
}
