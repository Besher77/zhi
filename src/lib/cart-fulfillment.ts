import type { DeliveryAddress, DeliveryType } from "@/contexts/CartContext";
import { DELIVERY_CITY_VALUE } from "@/lib/delivery-cities";
import { isPointInTaifDeliveryZone } from "@/lib/taif-delivery-zone";

/**
 * توصيل داخل الطائف فقط — ويجب أن تكون خيارات الشحن محمّلة وموجودة (من الأدمن)
 * ومع اختيار صالح.
 */
export function isFulfillmentComplete(opts: {
  shoppingEntryDone: boolean;
  deliveryType: DeliveryType;
  deliveryAddress: DeliveryAddress;
  /** تم تحميل خيارات الشحن ووجد خيار نشط واحد على الأقل ومختار */
  deliveryReady: boolean;
}): boolean {
  const { shoppingEntryDone, deliveryType, deliveryAddress: a, deliveryReady } = opts;
  if (!shoppingEntryDone) return false;
  if (deliveryType !== "delivery") return false;
  if (!deliveryReady) return false;
  if (a.city?.trim() !== DELIVERY_CITY_VALUE) return false;
  if (!a.district?.trim() || !a.street?.trim()) return false;
  if (a.lat == null || a.lng == null) return false;
  return isPointInTaifDeliveryZone(a.lat, a.lng);
}
