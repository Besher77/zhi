import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchActiveHeroBanners,
  fetchAllHeroBannersAdmin,
  createHeroBanner,
  updateHeroBanner,
  deleteHeroBanner,
  swapHeroBannerSort,
} from "@/services/hero-banners";
import type { HeroBannerInput } from "@/types/hero-banner";

export const heroBannerKeys = {
  all: ["hero-banners"] as const,
  public: ["hero-banners", "public"] as const,
  admin: ["hero-banners", "admin"] as const,
};

export function usePublicHeroBanners() {
  return useQuery({
    queryKey: heroBannerKeys.public,
    queryFn: fetchActiveHeroBanners,
    staleTime: 60_000,
  });
}

export function useAdminHeroBanners(enabled: boolean) {
  return useQuery({
    queryKey: heroBannerKeys.admin,
    queryFn: fetchAllHeroBannersAdmin,
    enabled,
  });
}

export function useHeroBannerMutations() {
  const qc = useQueryClient();
  const inv = () => {
    void qc.invalidateQueries({ queryKey: heroBannerKeys.public });
    void qc.invalidateQueries({ queryKey: heroBannerKeys.admin });
  };

  const createMut = useMutation({
    mutationFn: (body: HeroBannerInput) => createHeroBanner(body),
    onSuccess: inv,
  });
  const updateMut = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Partial<HeroBannerInput> }) =>
      updateHeroBanner(id, body),
    onSuccess: inv,
  });
  const deleteMut = useMutation({
    mutationFn: (id: string) => deleteHeroBanner(id),
    onSuccess: inv,
  });
  const swapMut = useMutation({
    mutationFn: (p: {
      aId: string;
      aOrder: number;
      bId: string;
      bOrder: number;
    }) => swapHeroBannerSort(p.aId, p.aOrder, p.bId, p.bOrder),
    onSuccess: inv,
  });

  return { createMut, updateMut, deleteMut, swapMut };
}
