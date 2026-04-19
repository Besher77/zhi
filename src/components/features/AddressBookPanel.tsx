import { useState, useRef, useMemo, useEffect } from "react";
import { Plus, MapPinned, Navigation, Loader2, CheckCircle2 } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { SavedAddress } from "@/types/saved-prefs";
import { useSavedAddressMutations } from "@/hooks/use-saved-addresses";
import { DELIVERY_CITY_VALUE } from "@/lib/delivery-cities";
import { getCurrentPositionWithRetry } from "@/lib/geolocation";
import { isPointInTaifDeliveryZone } from "@/lib/taif-delivery-zone";
import { TaifMapPicker } from "@/components/features/TaifMapPicker";
import { AddressBookForm } from "./AddressBookForm";
import { AddressBookRow } from "./AddressBookRow";

const p = "accountAddresses";

type Props = {
  userId: string;
  isRtl: boolean;
  list: SavedAddress[] | undefined;
  loading: boolean;
  t: (k: string) => string;
};

export function AddressBookPanel({ userId, isRtl, list, loading, t }: Props) {
  const { createMut, updateMut, deleteMut } = useSavedAddressMutations(userId);
  const formAnchorRef = useRef<HTMLDivElement>(null);

  const [city, setCity] = useState(DELIVERY_CITY_VALUE);
  const [district, setDistrict] = useState("");
  const [street, setStreet] = useState("");
  const [building, setBuilding] = useState("");
  const [notes, setNotes] = useState("");
  const [label, setLabel] = useState("");
  const [makeDefault, setMakeDefault] = useState(false);
  const [mapLat, setMapLat] = useState<number | undefined>();
  const [mapLng, setMapLng] = useState<number | undefined>();
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState("");
  const [locDetected, setLocDetected] = useState(false);
  /** Form + map hidden until user clicks “Add address”. */
  const [formOpen, setFormOpen] = useState(false);
  /** User picked “Show from saved” while form was closed — hint only. */
  const [draftReady, setDraftReady] = useState(false);

  const zoneOk = useMemo(
    () =>
      mapLat != null &&
      mapLng != null &&
      isPointInTaifDeliveryZone(mapLat, mapLng),
    [mapLat, mapLng],
  );

  useEffect(() => {
    if (!formOpen) return;
    const id = requestAnimationFrame(() => {
      formAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => cancelAnimationFrame(id);
  }, [formOpen]);

  const resetForm = () => {
    setCity(DELIVERY_CITY_VALUE);
    setDistrict("");
    setStreet("");
    setBuilding("");
    setNotes("");
    setLabel("");
    setMakeDefault(false);
    setMapLat(undefined);
    setMapLng(undefined);
    setLocError("");
    setLocDetected(false);
    setDraftReady(false);
    setFormOpen(false);
  };

  const openAddForm = () => {
    setDraftReady(false);
    setFormOpen(true);
  };

  const fillFromSaved = (a: SavedAddress) => {
    setCity(a.city);
    setDistrict(a.district);
    setStreet(a.street);
    setBuilding(a.building);
    setNotes(a.notes);
    setLabel(a.label ?? "");
    setMakeDefault(false);
    setLocError("");
    setLocDetected(false);
    if (a.lat != null && a.lng != null) {
      setMapLat(a.lat);
      setMapLng(a.lng);
    } else {
      setMapLat(undefined);
      setMapLng(undefined);
    }
    setDraftReady(!formOpen);
  };

  const handleDetectLocation = () => {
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
          setMapLat(lat);
          setMapLng(lng);
          setLocating(false);
          return;
        }
        fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
        )
          .then((r) => r.json())
          .then((data) => {
            const a = data.address || {};
            const d = a.suburb || a.neighbourhood || a.quarter || "";
            const s = a.road || a.pedestrian || "";
            setDistrict((prev) => d || prev);
            setStreet((prev) => s || prev);
            setMapLat(lat);
            setMapLng(lng);
            setLocDetected(true);
          })
          .catch(() => {
            setMapLat(lat);
            setMapLng(lng);
            setLocDetected(true);
          })
          .finally(() => setLocating(false));
      },
      () => {
        setLocError(isRtl ? "تعذّر تحديد موقعك." : "Could not detect your location.");
        setLocating(false);
      },
    );
  };

  const handleSaveAddress = () => {
    if (!zoneOk) {
      alert(t(`${p}.needValidPin`));
      return;
    }
    createMut.mutate(
      {
        city,
        district,
        street,
        building,
        notes,
        label: label || null,
        isDefault: makeDefault,
        lat: mapLat ?? null,
        lng: mapLng ?? null,
      },
      { onSuccess: resetForm },
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner className="h-8 w-8 text-primary" />
      </div>
    );
  }

  const mapNote = t(`${p}.mapNote`);
  const hasSaved = Boolean(list?.length);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" className="rounded-sm gap-1.5" onClick={openAddForm}>
          <Plus className="h-4 w-4" />
          {t(`${p}.btnAdd`)}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="rounded-sm gap-1.5"
              disabled={!hasSaved}
              title={!hasSaved ? t(`${p}.showFromDisabled`) : undefined}
            >
              <MapPinned className="h-4 w-4" />
              {t(`${p}.showFrom`)}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="max-h-[min(60vh,320px)] overflow-y-auto">
            {list?.map((a) => (
              <DropdownMenuItem
                key={a.id}
                className="cursor-pointer"
                onSelect={() => fillFromSaved(a)}
              >
                <span className="truncate">
                  {a.label || `${a.district} — ${a.street}`}
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {draftReady && !formOpen && (
        <p className="text-sm text-muted-foreground rounded-sm border border-border bg-muted/30 px-3 py-2">
          {t(`${p}.draftReadyHint`)}
        </p>
      )}

      <div
        className={
          formOpen ? "grid gap-8 lg:grid-cols-2" : "grid gap-8"
        }
      >
        <div className="space-y-3">
          {!list?.length ? (
            <p className="text-sm text-muted-foreground py-4">{t(`${p}.empty`)}</p>
          ) : (
            list.map((a) => (
              <AddressBookRow
                key={a.id}
                addr={a}
                t={t}
                onSetDefault={(id) =>
                  updateMut.mutate({ id, input: { isDefault: true } })
                }
                onDelete={(id) => {
                  if (confirm(t(`${p}.deleteConfirm`))) deleteMut.mutate(id);
                }}
              />
            ))
          )}
        </div>

        {formOpen ? (
          <div
            id="saved-address-form"
            ref={formAnchorRef}
            className="space-y-4 scroll-mt-28"
          >
            <TaifMapPicker
              lat={mapLat}
              lng={mapLng}
              onPositionChange={(lat, lng) => {
                setMapLat(lat);
                setMapLng(lng);
              }}
              isRtl={isRtl}
              mapNote={mapNote}
            />

            {!zoneOk && mapLat != null && mapLng != null && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 rounded-sm dark:bg-amber-950/40 dark:text-amber-100 dark:border-amber-800">
                {t("shopGate.outsideZone")}
              </p>
            )}

            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={locating}
              className="w-full flex items-center justify-center gap-2.5 border border-dashed border-accent/50 text-accent hover:bg-accent/5 transition-colors py-3 rounded-sm text-sm font-medium"
            >
              {locating ? <Loader2 size={15} className="animate-spin" /> : <Navigation size={15} />}
              {locating
                ? isRtl
                  ? "جاري تحديد موقعك..."
                  : "Detecting your location..."
                : isRtl
                  ? "حدّد موقعي تلقائياً"
                  : "Auto-detect my location"}
            </button>

            {locError && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-100 px-3 py-2 rounded-sm dark:bg-red-950/30 dark:text-red-200 dark:border-red-900">
                {locError}
              </p>
            )}

            {locDetected && zoneOk && (
              <div className="flex items-center gap-2 text-xs text-primary bg-primary/5 border border-primary/20 px-3 py-2 rounded-sm">
                <CheckCircle2 size={13} />
                {isRtl
                  ? "تم تحديد موقعك داخل نطاق الطائف — راجع التفاصيل أدناه"
                  : "Location set inside Taif — review details below"}
              </div>
            )}

            <AddressBookForm
              isRtl={isRtl}
              zoneOk={zoneOk}
              city={city}
              district={district}
              street={street}
              building={building}
              notes={notes}
              label={label}
              makeDefault={makeDefault}
              saving={createMut.isPending}
              onCity={setCity}
              onDistrict={setDistrict}
              onStreet={setStreet}
              onBuilding={setBuilding}
              onNotes={setNotes}
              onLabel={setLabel}
              onMakeDefault={setMakeDefault}
              onSubmit={handleSaveAddress}
              t={t}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
