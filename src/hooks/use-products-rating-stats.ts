import { useQuery } from "@tanstack/react-query";
import { fetchProductsRatingStats } from "@/services/product-public-ratings";

export const productsRatingStatsKey = (ids: number[]) =>
  ["product-rating-stats", [...ids].sort((a, b) => a - b).join(",")] as const;

export function useProductsRatingStats(productIds: number[]) {
  const sorted = [...new Set(productIds.filter((n) => Number.isFinite(n)))].sort(
    (a, b) => a - b,
  );
  const keyStr = sorted.join(",");

  return useQuery({
    queryKey: ["product-rating-stats", keyStr],
    queryFn: () => fetchProductsRatingStats(sorted),
    enabled: sorted.length > 0,
    staleTime: 120 * 1000,
    retry: false,
  });
}
