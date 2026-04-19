import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Navigation, Loader2, CheckCircle2, Truck } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import type { DeliveryAddress } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useSavedAddressesList } from "@/hooks/use-saved-addresses";
import { SavedAddressChips } from "@/components/features/SavedAddressChips";
import { DELIVERY_CITY_VALUE } from "@/lib/delivery-cities";
import { getCurrentPositionWithRetry } from "@/lib/geolocation";
import { isPointInTaifDeliveryZone } from "@/lib/taif-delivery-zone";
import { TaifMapPicker } from "@/components/features/TaifMapPicker";

/** Modal to add or edit delivery address — الطائف فقط مع خريطة وحدود النطاق */
export function DeliveryAddressModal() {
  const {
    isDeliveryAddressModalOpen,
    closeDeliveryAddressModal,
    deliveryAddress,
    setDeliveryAddress,
  } = useCart();
  const { lang, t } = useLanguage();
  const isRtl = lang === "ar";
  const { user } = useAuth();
  const { data: savedAddresses = [] } = useSavedAddressesList(
    user?.id,
    Boolean(user && isDeliveryAddressModalOpen),
  );
  const [addr, setAddr] = useState<DeliveryAddress>(deliveryAddress);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState("");
  const [locDetected, setLocDetected] = useState(false);

  const zoneOk = useMemo(
    () =>
      addr.lat != null &&
      addr.lng != null &&
      isPointInTaifDeliveryZone(addr.lat, addr.lng),
    [addr.lat, addr.lng],
  );

  useEffect(() => {
    if (isDeliveryAddressModalOpen) {
      setAddr({
        ...deliveryAddress,
        city: DELIVERY_CITY_VALUE,
      });
      setLocError("");
      setLocDetected(false);
    }
  }, [isDeliveryAddressModalOpen, deliveryAddress]);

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

  const save = () => {
    if (!zoneOk || !addr.district?.trim() || !addr.street?.trim()) return;
    setDeliveryAddress({
      ...addr,
      city: DELIVERY_CITY_VALUE,
    });
    closeDeliveryAddressModal();
  };

  const mapNote = isRtl
    ? "المنطقة الخضراء = نطاق التوصيل داخل الطائف. يجب أن تكون العلامة داخلها."
    : "The green outline is the Taif delivery zone. Your pin must stay inside it.";

  return (
    <AnimatePresence>
      {isDeliveryAddressModalOpen && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4" dir={isRtl ? "rtl" : "ltr"}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeDeliveryAddressModal}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-background border border-border rounded-sm shadow-xl z-10"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-border sticky top-0 bg-background">
              <h2 className="font-serif text-lg text-primary">
                {t("shopGate.deliveryAddressTitle")}
              </h2>
              <button
                type="button"
                onClick={closeDeliveryAddressModal}
                className="text-muted-foreground hover:text-foreground p-1"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-5 space-y-4">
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
                <div className="flex items-center gap-2 text-xs text-primary bg-primary/5 border border-primary/20 px-3 py-2 rounded-sm">
                  <CheckCircle2 size={13} />
                  {isRtl ? "تم تحديد موقعك داخل نطاق الطائف — راجع التفاصيل أدناه" : "Location set inside Taif — review details below"}
                </div>
              )}

              <div className="space-y-3">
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
                <p className="text-[11px] text-muted-foreground">
                  {t("shopGate.deliveryFeeAtCheckout")}
                </p>
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={closeDeliveryAddressModal}
                  className="px-4 py-2 text-sm border border-border rounded-sm hover:bg-muted"
                >
                  {t("admin.products.formCancel")}
                </button>
                <button
                  type="button"
                  onClick={save}
                  disabled={!zoneOk || !addr.district?.trim() || !addr.street?.trim()}
                  className="px-4 py-2 text-sm rounded-sm bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-40"
                >
                  {t("admin.products.formSave")}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
