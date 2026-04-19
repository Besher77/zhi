import { useQuery } from "@tanstack/react-query";
import { fetchAdminRatings } from "@/services/admin-ratings";

export const adminRatingsKeys = {
  all: ["admin-ratings"] as const,
};

export function useAdminRatingsQuery(enabled: boolean) {
  return useQuery({
    queryKey: adminRatingsKeys.all,
    queryFn: fetchAdminRatings,
    enabled,
  });
}
