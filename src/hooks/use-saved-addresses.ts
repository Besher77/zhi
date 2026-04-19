import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchSavedAddresses,
  createSavedAddress,
  updateSavedAddress,
  deleteSavedAddress,
} from "@/services/saved-addresses";
import type { SavedAddressInput } from "@/types/saved-prefs";

export const savedAddressKeys = {
  all: ["saved-addresses"] as const,
  list: (userId: string) => [...savedAddressKeys.all, userId] as const,
};

export function useSavedAddressesList(userId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: savedAddressKeys.list(userId ?? ""),
    queryFn: () => fetchSavedAddresses(userId!),
    enabled: !!userId && enabled,
  });
}

export function useSavedAddressMutations(userId: string | undefined) {
  const qc = useQueryClient();
  const uid = userId ?? "";
  const invalidate = () =>
    void qc.invalidateQueries({ queryKey: savedAddressKeys.list(uid) });

  const createMut = useMutation({
    mutationFn: (input: SavedAddressInput) => createSavedAddress(uid, input),
    onSuccess: invalidate,
  });
  const updateMut = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<SavedAddressInput> }) =>
      updateSavedAddress(uid, id, input),
    onSuccess: invalidate,
  });
  const deleteMut = useMutation({
    mutationFn: (id: string) => deleteSavedAddress(uid, id),
    onSuccess: invalidate,
  });

  return { createMut, updateMut, deleteMut };
}
