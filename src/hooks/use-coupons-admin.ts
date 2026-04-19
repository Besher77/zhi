import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchAllCouponsAdmin,
  createCouponAdmin,
  updateCouponAdmin,
  deleteCouponAdmin,
  type CouponUpsertBody,
} from "@/services/coupons-admin";

export const couponsAdminQueryKeys = {
  all: ["coupons-admin"] as const,
  list: () => [...couponsAdminQueryKeys.all, "list"] as const,
};

export function useAdminCoupons(enabled: boolean) {
  return useQuery({
    queryKey: couponsAdminQueryKeys.list(),
    queryFn: fetchAllCouponsAdmin,
    enabled,
  });
}

export function useCreateCouponAdmin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CouponUpsertBody) => createCouponAdmin(body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: couponsAdminQueryKeys.all });
    },
  });
}

export function useUpdateCouponAdmin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ code, body }: { code: string; body: CouponUpsertBody }) =>
      updateCouponAdmin(code, body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: couponsAdminQueryKeys.all });
    },
  });
}

export function useDeleteCouponAdmin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => deleteCouponAdmin(code),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: couponsAdminQueryKeys.all });
    },
  });
}
