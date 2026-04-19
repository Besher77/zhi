import { useQuery } from "@tanstack/react-query";
import { fetchProductRatingRecent } from "@/services/product-public-ratings";

export function useProductRatingRecent(productId: number | null) {
  return useQuery({
    queryKey: ["product-rating-recent", productId],
    queryFn: () => fetchProductRatingRecent(productId!, 20),
    enabled: productId != null && productId > 0,
    staleTime: 120 * 1000,
    retry: false,
  });
}
