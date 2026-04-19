import type { Product } from "@/lib/products";

export interface CartItem {
  product: Product;
  quantity: number;
}
