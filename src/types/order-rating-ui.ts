/** Order line as shown in the one-time rating form (after delivery). */
export type OrderRatingLine = {
  id: string;
  productName: string;
  productId: number | null;
};
