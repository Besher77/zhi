export type DeliveryOption = {
  id: string;
  labelEn: string;
  labelAr: string;
  feeSar: number;
  sortOrder: number;
  isActive: boolean;
};

export type DeliveryOptionInput = {
  label_en: string;
  label_ar: string;
  fee_sar: number;
  sort_order: number;
  is_active: boolean;
};
