import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchActiveCategories,
  fetchAllCategoriesAdmin,
  createCategory,
  updateCategory,
  deleteCategory,
  type CategoryInsert,
  type CategoryUpdate,
} from "@/services/categories";
import { productsQueryKeys } from "@/hooks/use-products";

export const categoriesQueryKeys = {
  all: ["categories"] as const,
  active: () => [...categoriesQueryKeys.all, "active"] as const,
  admin: () => [...categoriesQueryKeys.all, "admin"] as const,
};

export function useActiveCategories() {
  return useQuery({
    queryKey: categoriesQueryKeys.active(),
    queryFn: fetchActiveCategories,
    staleTime: 60 * 1000,
  });
}

export function useAdminCategories(enabled: boolean) {
  return useQuery({
    queryKey: categoriesQueryKeys.admin(),
    queryFn: fetchAllCategoriesAdmin,
    enabled,
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CategoryInsert) => createCategory(body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: categoriesQueryKeys.all });
      void qc.invalidateQueries({ queryKey: productsQueryKeys.all });
    },
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: number; patch: CategoryUpdate }) =>
      updateCategory(id, patch),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: categoriesQueryKeys.all });
      void qc.invalidateQueries({ queryKey: productsQueryKeys.all });
    },
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteCategory(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: categoriesQueryKeys.all });
      void qc.invalidateQueries({ queryKey: productsQueryKeys.all });
    },
  });
}
