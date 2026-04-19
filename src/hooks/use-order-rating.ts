import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchOrderRating,
  submitOrderRating,
} from "@/services/order-ratings";
import { myOrdersKeys } from "@/hooks/use-my-orders";

export const orderRatingKeys = {
  forOrder: (orderId: string) =>
    ["order-rating", orderId] as const,
};

export function useOrderRating(orderId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: orderRatingKeys.forOrder(orderId ?? ""),
    queryFn: () => fetchOrderRating(orderId!),
    enabled: enabled && !!orderId,
  });
}

export function useSubmitOrderRating(userId: string | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: submitOrderRating,
    onSuccess: (_void, vars) => {
      void qc.invalidateQueries({
        queryKey: orderRatingKeys.forOrder(vars.orderId),
      });
      void qc.invalidateQueries({ queryKey: ["product-rating-stats"] });
      void qc.invalidateQueries({ queryKey: ["product-rating-recent"] });
      if (userId) {
        void qc.invalidateQueries({
          queryKey: myOrdersKeys.detail(userId, vars.orderId),
        });
      }
    },
  });
}
