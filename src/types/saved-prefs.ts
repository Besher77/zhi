import type { DeliveryAddress } from "@/contexts/CartContext";

export type SavedAddress = {
  id: string;
  userId: string;
  label: string | null;
  city: string;
  district: string;
  street: string;
  building: string;
  notes: string;
  lat: number | null;
  lng: number | null;
  isDefault: boolean;
  createdAt: string;
};

export type SavedAddressInput = {
  label?: string | null;
  city: string;
  district: string;
  street: string;
  building: string;
  notes: string;
  lat?: number | null;
  lng?: number | null;
  isDefault?: boolean;
};

export const PAYMENT_METHOD_TYPES = [
  "mada",
  "visa_master",
  "apple_pay",
  "stc_pay",
  "tamara",
  "other",
] as const;

export type PaymentMethodType = (typeof PAYMENT_METHOD_TYPES)[number];

export type SavedPaymentMethod = {
  id: string;
  userId: string;
  label: string;
  methodType: PaymentMethodType;
  lastFour: string | null;
  isDefault: boolean;
  createdAt: string;
};

export type SavedPaymentMethodInput = {
  label: string;
  methodType: PaymentMethodType;
  lastFour?: string | null;
  isDefault?: boolean;
};

export function savedAddressToDelivery(a: SavedAddress): DeliveryAddress {
  return {
    city: a.city,
    district: a.district,
    street: a.street,
    building: a.building,
    notes: a.notes,
    lat: a.lat ?? undefined,
    lng: a.lng ?? undefined,
  };
}
