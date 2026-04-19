import { useMemo, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Truck, Loader2, Navigation, CheckCircle2, MapPin } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import type { DeliveryAddress } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useSavedAddressesList } from "@/hooks/use-saved-addresses";
import { SavedAddressChips } from "./SavedAddressChips";
import { DELIVERY_CITY_VALUE } from "@/lib/delivery-cities";
import { getCurrentPositionWithRetry } from "@/lib/geolocation";
import { isPointInTaifDeliveryZone } from "@/lib/taif-delivery-zone";
import { TaifMapPicker } from "./TaifMapPicker";

const SKIP_PATH = /^\/(admin|profile|my-addresses|my-payment-methods|my-orders)(\/|$)/;

export function ShopEntryGate() {
  const [loc] = useLocation();
  const {
    shoppingEntryDone,
    completeShoppingEntry,
    setDeliveryAddress,
    deliveryAddress,
  } = useCart();
  const { lang, t } = useLanguage();
  const isRtl = lang === "ar";
  const { user } = useAuth();
  const { data: savedAddresses = [] } = useSavedAddressesList(
    user?.id,
    Boolean(user && !shoppingEntryDone),
  );
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState("");
  const [locDetected, setLocDetected] = useState(false);
  const [addr, setAddr] = useState<DeliveryAddress>(() => ({
    city: deliveryAddress.city || DELIVERY_CITY_VALUE,
    district: deliveryAddress.district,
    street: deliveryAddress.street,
    building: deliveryAddress.building,
    notes: deliveryAddress.notes,
    lat: deliveryAddress.lat,
    lng: deliveryAddress.lng,
  }));

  const zoneOk = useMemo(
    () =>
      addr.lat != null &&
      addr.lng != null &&
      isPointInTaifDeliveryZone(addr.lat, addr.lng),
    [addr.lat, addr.lng],
  );

  if (SKIP_PATH.test(loc) || shoppingEntryDone) return null;

  const handleDetectDelivery = () => {
    setLocating(true);
    setLocError("");
    setLocDetected(false);
    if (!navigator.geolocation) {
      setLocError(isRtl ? "الموقع غير مدعوم." : "Geolocation not supported.");
      setLocating(false);
      return;
    }
    getCurrentPositionWithRetry(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        if (!isPointInTaifDeliveryZone(lat, lng)) {
          setLocError(
            isRtl
              ? "موقعك خارج نطاق التوصيل داخل الطائف. حرّك العلامة على الخريطة إلى عنوانك داخل الطائف."
              : "Your location is outside our Taif delivery area. Move the pin on the map to your address inside Taif.",
          );
          setAddr((prev) => ({ ...prev, lat, lng }));
          setLocating(false);
          return;
        }
        fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
        )
          .then((r) => r.json())
          .then((data) => {
            const a = data.address || {};
            const district = a.suburb || a.neighbourhood || a.quarter || "";
            const street = a.road || a.pedestrian || "";
            setAddr((prev) => ({
              ...prev,
              city: DELIVERY_CITY_VALUE,
              district: district || prev.district,
              street: street || prev.street,
              lat,
              lng,
            }));
            setLocDetected(true);
          })
          .catch(() => {
            setAddr((prev) => ({
              ...prev,
              city: DELIVERY_CITY_VALUE,
              lat,
              lng,
            }));
            setLocDetected(true);
          })
          .finally(() => setLocating(false));
      },
      () => {
        setLocError(
          isRtl ? "تعذّر تحديد موقعك." : "Could not detect your location.",
        );
        setLocating(false);
      },
    );
  };

  const confirmDelivery = () => {
    if (!zoneOk || !addr.district?.trim() || !addr.street?.trim()) return;
    const fixed: DeliveryAddress = {
      ...addr,
      city: DELIVERY_CITY_VALUE,
    };
    setDeliveryAddress(fixed);
    completeShoppingEntry("delivery");
  };

  const mapNote = isRtl
    ? "المنطقة الخضراء = نطاق التوصيل داخل الطائف. يجب أن تكون العلامة داخلها."
    : "The green outline is the Taif delivery zone. Your pin must stay inside it.";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#F3F0E9]/95 backdrop-blur-sm"
      dir={isRtl ? "rtl" : "ltr"}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg mx-4 bg-background border border-[#A2B5A5]/40 rounded-sm shadow-xl overflow-hidden"
      >
        <div className="px-6 py-5 border-b border-border bg-[#254E35]/[0.06]">
          <h1 className="font-serif text-xl text-[#254E35]">{t("shopGate.title")}</h1>
          <p className="text-xs text-muted-foreground mt-1">{t("shopGate.subtitleNoBranch")}</p>
        </div>

        <div className="p-5 space-y-3 max-h-[85vh] flex flex-col">
          <div>
            <h2 className="font-serif text-base text-[#254E35] flex items-center gap-2">
              <MapPin size={18} className="text-accent shrink-0" />
              {t("shopGate.deliveryAddressTitle")}
            </h2>
            <p className="text-[11px] text-muted-foreground mt-0.5">{t("shopGate.deliveryAddressSub")}</p>
          </div>
          <p className="text-[11px] text-[#9A8467] bg-[#F3F0E9] border border-[#A2B5A5]/30 px-3 py-2 rounded-sm">
            {t("shopGate.deliveryNote")}
          </p>

          {user ? (
            <SavedAddressChips
              addresses={savedAddresses}
              onPick={(a) =>
                setAddr({
                  ...a,
                  city: DELIVERY_CITY_VALUE,
                })
              }
              t={t}
            />
          ) : null}

          <TaifMapPicker
            lat={addr.lat}
            lng={addr.lng}
            onPositionChange={(lat, lng) => setAddr((p) => ({ ...p, lat, lng }))}
            isRtl={isRtl}
            mapNote={mapNote}
          />

          {!zoneOk && addr.lat != null && addr.lng != null && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 rounded-sm">
              {t("shopGate.outsideZone")}
            </p>
          )}

          <button
            type="button"
            onClick={handleDetectDelivery}
            disabled={locating}
            className="w-full flex items-center justify-center gap-2.5 border border-dashed border-accent/50 text-accent hover:bg-accent/5 transition-colors py-3 rounded-sm text-sm font-medium"
          >
            {locating ? <Loader2 size={15} className="animate-spin" /> : <Navigation size={15} />}
            {locating
              ? (isRtl ? "جاري تحديد موقعك..." : "Detecting your location...")
              : (isRtl ? "حدّد موقعي تلقائياً" : "Auto-detect my location")}
          </button>

          {locError && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-100 px-3 py-2 rounded-sm">{locError}</p>
          )}

          {locDetected && zoneOk && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 text-xs text-primary bg-primary/5 border border-primary/20 px-3 py-2 rounded-sm"
            >
              <CheckCircle2 size={13} />
              {isRtl ? "تم تحديد موقعك داخل نطاق الطائف — راجع التفاصيل أدناه" : "Location set inside Taif — review details below"}
            </motion.div>
          )}

          <div className="overflow-y-auto flex-1 min-h-0 space-y-3">
            <div>
              <label className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5 block">
                {isRtl ? "المدينة" : "City"}
              </label>
              <input
                readOnly
                value={isRtl ? "الطائف" : "Taif"}
                className="w-full px-3 py-2.5 border border-border rounded-sm text-sm bg-muted/60 text-muted-foreground cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5 block">
                {isRtl ? "الحي / المنطقة *" : "District / Area *"}
              </label>
              <input
                value={addr.district}
                onChange={(e) => setAddr((p) => ({ ...p, district: e.target.value }))}
                placeholder={isRtl ? "مثال: العليا، النزهة..." : "e.g. Al Olaya, Al Nuzha..."}
                className="w-full px-3 py-2.5 border border-border rounded-sm text-sm bg-white focus:outline-none focus:border-accent/60 transition-colors"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5 block">
                {isRtl ? "اسم الشارع *" : "Street Name *"}
              </label>
              <input
                value={addr.street}
                onChange={(e) => setAddr((p) => ({ ...p, street: e.target.value }))}
                placeholder={isRtl ? "مثال: شارع الأمير محمد بن عبدالعزيز" : "e.g. Prince Mohammed Street"}
                className="w-full px-3 py-2.5 border border-border rounded-sm text-sm bg-white focus:outline-none focus:border-accent/60 transition-colors"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5 block">
                {isRtl ? "رقم المبنى / الشقة" : "Building / Apartment"}
              </label>
              <input
                value={addr.building}
                onChange={(e) => setAddr((p) => ({ ...p, building: e.target.value }))}
                placeholder={isRtl ? "مثال: مبنى 12، شقة 3" : "e.g. Building 12, Apt 3"}
                className="w-full px-3 py-2.5 border border-border rounded-sm text-sm bg-white focus:outline-none focus:border-accent/60 transition-colors"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5 block">
                {isRtl ? "ملاحظات للسائق" : "Delivery Notes"}
              </label>
              <textarea
                value={addr.notes}
                onChange={(e) => setAddr((p) => ({ ...p, notes: e.target.value }))}
                rows={2}
                placeholder={isRtl ? "مثال: الباب الخلفي، اتصل عند الوصول" : "e.g. Back gate, call on arrival"}
                className="w-full px-3 py-2.5 border border-border rounded-sm text-sm bg-white focus:outline-none focus:border-accent/60 transition-colors resize-none"
              />
            </div>
          </div>

          <div className="bg-muted/60 border border-border/60 rounded-sm px-4 py-3 flex items-start gap-2.5">
            <Truck size={14} className="text-accent mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-foreground">
                {isRtl ? "رسوم التوصيل" : "Delivery Fee"}
              </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {t("shopGate.deliveryFeeAtCheckout")}
                </p>
            </div>
          </div>

          <button
            type="button"
            onClick={confirmDelivery}
            disabled={!zoneOk || !addr.district?.trim() || !addr.street?.trim()}
            className="w-full py-3 bg-[#254E35] text-[#F3F0E9] text-[11px] uppercase tracking-[0.15em] font-semibold rounded-sm disabled:opacity-40"
          >
            {t("shopGate.confirm")}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
