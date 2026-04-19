import { useEffect, useRef, useCallback } from "react";
import { setOptions, importLibrary } from "@googlemaps/js-api-loader";
import {
  TAIF_DELIVERY_POLYGON,
  TAIF_MAP_CENTER,
  isPointInTaifDeliveryZone,
} from "@/lib/taif-delivery-zone";

const GOOGLE_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
/** مطلوب لـ AdvancedMarkerElement — أنشئ Map ID من Cloud Console أو استخدم DEMO_MAP_ID للتجربة */
const GOOGLE_MAP_ID =
  (import.meta.env.VITE_GOOGLE_MAPS_MAP_ID as string | undefined)?.trim() || "DEMO_MAP_ID";

/** قراءة lat/lng من موضع العلامة المتقدّم */
function markerPositionToLiteral(
  pos:
    | google.maps.LatLng
    | google.maps.LatLngLiteral
    | google.maps.LatLngAltitude
    | google.maps.LatLngAltitudeLiteral
    | null
    | undefined,
): google.maps.LatLngLiteral | null {
  if (pos == null) return null;
  if (typeof (pos as google.maps.LatLng).lat === "function") {
    const ll = pos as google.maps.LatLng;
    return { lat: ll.lat(), lng: ll.lng() };
  }
  const o = pos as google.maps.LatLngLiteral | google.maps.LatLngAltitudeLiteral;
  return { lat: o.lat, lng: o.lng };
}

/** setOptions يُستدعى مرة واحدة لكل الجلسة (متطلب المكتبة v2) */
let mapsLoaderConfigured = false;

function configureMapsLoaderOnce(key: string, isRtl: boolean) {
  if (mapsLoaderConfigured) return;
  setOptions({
    key,
    v: "weekly",
    language: isRtl ? "ar" : "en",
    region: "SA",
  });
  mapsLoaderConfigured = true;
}

type Props = {
  lat?: number;
  lng?: number;
  onPositionChange: (lat: number, lng: number) => void;
  isRtl: boolean;
  mapNote: string;
};

/**
 * موضع أولي للعلامة: عنوان الوالد إن كان داخل النطاق، وإلا مركز الطائف (دائماً داخل المضلع).
 */
function initialMarkerPosition(lat?: number, lng?: number): google.maps.LatLngLiteral {
  if (lat != null && lng != null && isPointInTaifDeliveryZone(lat, lng)) {
    return { lat, lng };
  }
  return { ...TAIF_MAP_CENTER };
}

/**
 * خريطة Google — العلامة **لا تُقبَل** خارج المضلع الأخضر: النقر أو السحب خارج النطاق يُعاد المؤشر لآخر موضع صالح.
 */
export function TaifMapPicker({ lat, lng, onPositionChange, isRtl, mapNote }: Props) {
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const onPositionChangeRef = useRef(onPositionChange);
  onPositionChangeRef.current = onPositionChange;

  /** أحدث lat/lng من الوالد — يُقرأ عند انتهاء تحميل الخريطة دون إعادة إنشاء الخريطة عند كل تحديث */
  const latLngRef = useRef({ lat, lng });
  latLngRef.current = { lat, lng };

  /** آخر موضع **مقبول** للعميل (null = لم يختر بعد داخل النطاق؛ نستخدم المركز للإرجاع فقط) */
  const lastUserValidRef = useRef<google.maps.LatLngLiteral | null>(null);

  const applyPosition = useCallback((p: google.maps.LatLngLiteral) => {
    onPositionChangeRef.current(p.lat, p.lng);
  }, []);

  useEffect(() => {
    if (!GOOGLE_KEY || !mapEl.current) return;

    let cancelled = false;

    void (async () => {
      try {
        configureMapsLoaderOnce(GOOGLE_KEY, isRtl);
        await importLibrary("maps");
      } catch (e) {
        console.error("[TaifMapPicker] Failed to load Google Maps", e);
        return;
      }

      if (cancelled || !mapEl.current) return;

      const { lat: l, lng: g } = latLngRef.current;
      const start = initialMarkerPosition(l, g);

      if (l != null && g != null && isPointInTaifDeliveryZone(l, g)) {
        lastUserValidRef.current = { lat: l, lng: g };
      } else {
        lastUserValidRef.current = null;
      }

      const map = new google.maps.Map(mapEl.current, {
        center: start,
        zoom: 12,
        mapId: GOOGLE_MAP_ID,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
      });
      mapRef.current = map;

      const { AdvancedMarkerElement } = await importLibrary("marker");

      new google.maps.Polygon({
        paths: TAIF_DELIVERY_POLYGON,
        strokeColor: "#1e4d2e",
        strokeOpacity: 0.95,
        strokeWeight: 2,
        fillColor: "#1e4d2e",
        fillOpacity: 0.07,
        map,
      });

      const marker = new AdvancedMarkerElement({
        map,
        position: start,
        gmpDraggable: true,
      });
      markerRef.current = marker;

      const revertMarker = () => {
        const fb = lastUserValidRef.current ?? { ...TAIF_MAP_CENTER };
        marker.position = fb;
      };

      const acceptIfInside = (p: google.maps.LatLngLiteral) => {
        if (isPointInTaifDeliveryZone(p.lat, p.lng)) {
          lastUserValidRef.current = p;
          marker.position = p;
          applyPosition(p);
        } else {
          revertMarker();
        }
      };

      marker.addListener("dragend", () => {
        const p = markerPositionToLiteral(marker.position);
        if (!p) return;
        acceptIfInside(p);
      });

      map.addListener("click", (e: google.maps.MapMouseEvent) => {
        if (!e.latLng) return;
        const p = { lat: e.latLng.lat(), lng: e.latLng.lng() };
        acceptIfInside(p);
      });

      const { lat: lp, lng: gp } = latLngRef.current;
      if (lp != null && gp != null && !isPointInTaifDeliveryZone(lp, gp)) {
        applyPosition({ ...TAIF_MAP_CENTER });
      }
    })();

    return () => {
      cancelled = true;
      if (markerRef.current) {
        markerRef.current.map = null;
        markerRef.current = null;
      }
      mapRef.current = null;
    };
  }, [isRtl, applyPosition]);

  /** مزامنة من الوالد (مثلاً بعد تحديد الموقع) — خارج النطاق يُصحَّح للمركز ويُحدَّث الوالد */
  useEffect(() => {
    if (lat == null || lng == null || !markerRef.current || !mapRef.current) return;

    if (isPointInTaifDeliveryZone(lat, lng)) {
      const p = { lat, lng };
      lastUserValidRef.current = p;
      markerRef.current.position = p;
      mapRef.current.panTo(p);
      return;
    }

    const fixed = { ...TAIF_MAP_CENTER };
    lastUserValidRef.current = null;
    markerRef.current.position = fixed;
    mapRef.current.panTo(fixed);
    onPositionChangeRef.current(fixed.lat, fixed.lng);
  }, [lat, lng]);

  if (!GOOGLE_KEY) {
    return (
      <div className="rounded-sm border border-dashed border-border bg-muted/50 px-4 py-8 text-center text-sm text-muted-foreground">
        {isRtl
          ? "أضف مفتاح خرائط Google (VITE_GOOGLE_MAPS_API_KEY) لعرض الخريطة. يمكنك استخدام زر «تحديد موقعي» أدناه لاختيار الموقع والتحقق من نطاق الطائف."
          : "Add VITE_GOOGLE_MAPS_API_KEY to show the map. Use “Detect my location” below to set your pin and verify the Taif delivery zone."}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-[11px] text-muted-foreground leading-relaxed">{mapNote}</p>
      <div
        ref={mapEl}
        className="h-[220px] w-full overflow-hidden rounded-sm border border-border md:h-[260px]"
        role="presentation"
      />
      <p className="text-[10px] text-muted-foreground">
        {isRtl
          ? "انقر أو اسحب العلامة داخل المنطقة الخضراء فقط — خارج الطائف لا يُقبل."
          : "Click or drag the pin inside the green zone only — outside Taif is not allowed."}
      </p>
    </div>
  );
}
