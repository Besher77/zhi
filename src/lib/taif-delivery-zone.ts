/**
 * نطاق التوصيل داخل الطائف — يمكن تعديل الإحداثيات من خرائط Google لاحقاً.
 * المضلع بترتيب عكس عقارب الساعة تقريباً حول المدينة.
 */
export const TAIF_DELIVERY_POLYGON: { lat: number; lng: number }[] = [
  { lat: 21.44, lng: 40.31 },
  { lat: 21.44, lng: 40.52 },
  { lat: 21.38, lng: 40.56 },
  { lat: 21.28, lng: 40.58 },
  { lat: 21.2, lng: 40.52 },
  { lat: 21.15, lng: 40.42 },
  { lat: 21.16, lng: 40.32 },
  { lat: 21.22, lng: 40.26 },
  { lat: 21.32, lng: 40.28 },
  { lat: 21.4, lng: 40.3 },
];

/** مركز الخريطة الافتراضي (وسط الطائف تقريباً) */
export const TAIF_MAP_CENTER: { lat: number; lng: number } = {
  lat: 21.285,
  lng: 40.415,
};

/** هل النقطة داخل نطاق التوصيل؟ (خوارزمية ray casting على خطوط الطول/العرض) */
export function isPointInTaifDeliveryZone(lat: number, lng: number): boolean {
  const poly = TAIF_DELIVERY_POLYGON;
  if (poly.length < 3 || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    return false;
  }
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].lng;
    const yi = poly[i].lat;
    const xj = poly[j].lng;
    const yj = poly[j].lat;
    const denom = yj - yi;
    if (Math.abs(denom) < 1e-12) continue;
    const intersect =
      (yi > lat) !== (yj > lat) &&
      lng < ((xj - xi) * (lat - yi)) / denom + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}
