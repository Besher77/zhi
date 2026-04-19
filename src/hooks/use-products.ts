import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchActiveProductsStorefront,
  fetchAllProductsAdmin,
  createProduct,
  updateProduct,
  deleteProduct,
  type ProductUpsertBody,
} from "@/services/products";

export const productsQueryKeys = {
  all: ["products"] as const,
  active: () => [...productsQueryKeys.all, "active"] as const,
  admin: () => [...productsQueryKeys.all, "admin"] as const,
};

export function useActiveProducts() {
  return useQuery({
    queryKey: productsQueryKeys.active(),
    queryFn: () => fetchActiveProductsStorefront(),
    staleTime: 60 * 1000,
  });
}

export function useAdminProducts(enabled: boolean) {
  return useQuery({
    queryKey: productsQueryKeys.admin(),
    queryFn: fetchAllProductsAdmin,
    enabled,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ProductUpsertBody) => createProduct(body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: productsQueryKeys.all });
    },
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: ProductUpsertBody }) =>
      updateProduct(id, body),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: productsQueryKeys.all });
    },
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteProduct(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: productsQueryKeys.all });
    },
  });
}
