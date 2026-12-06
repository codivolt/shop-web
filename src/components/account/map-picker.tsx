"use client";

import { useEffect, useRef, useState } from "react";

import { fetchNominatim, NominatimTimeoutError } from "@/lib/nominatim";

export interface PickedLocation {
  lat: number;
  lng: number;
  province?: string;
  city?: string;
  addressLine?: string;
}

interface MapPickerProps {
  onPick: (loc: PickedLocation) => void;
}

interface NominatimReverseResponse {
  display_name?: string;
  address?: {
    state?: string;
    province?: string;
    city?: string;
    town?: string;
    village?: string;
    county?: string;
  };
}

declare global {
  interface Window {
    L?: any;
  }
}

const LEAFLET_CSS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
const LEAFLET_CSS_INTEGRITY =
  "sha384-sHL9NAb7lN7rfvG5lfHpm643Xkcjzp4jFvuavGOndn6pjVqS6ny56CAt3nsEVT4H";
const LEAFLET_JS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
const LEAFLET_JS_INTEGRITY =
  "sha384-cxOPjt7s7Iz04uaHJceBmS+qpjv2JkIHNVcuOrM+YHwZOmJGBXI00mdUXEq65HTH";

function loadLeaflet(): Promise<any> {
  return new Promise((resolve, reject) => {
    if (window.L) return resolve(window.L);

    if (!document.querySelector(`link[href="${LEAFLET_CSS}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = LEAFLET_CSS;
      link.integrity = LEAFLET_CSS_INTEGRITY;
      link.crossOrigin = "anonymous";
      document.head.appendChild(link);
    }

    const existing = document.querySelector(`script[src="${LEAFLET_JS}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(window.L));
      existing.addEventListener("error", reject);
      return;
    }

    const script = document.createElement("script");
    script.src = LEAFLET_JS;
    script.async = true;
    script.integrity = LEAFLET_JS_INTEGRITY;
    script.crossOrigin = "anonymous";
    script.onload = () => resolve(window.L);
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

export function MapPicker({ onPick }: MapPickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    loadLeaflet()
      .then((L) => {
        if (cancelled || !containerRef.current || mapRef.current) return;
        const map = L.map(containerRef.current, {
          center: [35.6892, 51.389],
          zoom: 12,
        });
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "© OpenStreetMap",
          maxZoom: 19,
        }).addTo(map);

        map.on("click", async (e: any) => {
          const { lat, lng } = e.latlng;
          if (markerRef.current) {
            markerRef.current.setLatLng([lat, lng]);
          } else {
            markerRef.current = L.marker([lat, lng]).addTo(map);
          }
          setLoading(true);
          setError(null);
          try {
            const data = await fetchNominatim<NominatimReverseResponse>(
              "reverse",
              { lat, lon: lng },
            );
            const a = data.address ?? {};
            onPick({
              lat,
              lng,
              province: a.state ?? a.province,
              city: a.city ?? a.town ?? a.village ?? a.county,
              addressLine: data.display_name,
            });
          } catch (err) {
            setError(
              err instanceof NominatimTimeoutError
                ? "زمان دریافت آدرس از سرویس نقشه به پایان رسید؛ می‌توانید آدرس را دستی وارد کنید."
                : "دریافت آدرس این نقطه ممکن نشد؛ لطفاً آدرس را دستی وارد کنید.",
            );
            // مختصات انتخاب‌شده همچنان معتبر است؛ فقط جزئیات آدرس دریافت نشد.
            onPick({ lat, lng });
          } finally {
            setLoading(false);
          }
        });

        mapRef.current = map;
        setReady(true);
        setTimeout(() => map.invalidateSize(), 200);
      })
      .catch(() => setReady(false));

    return () => {
      cancelled = true;
    };
  }, [onPick]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-border">
      <div
        ref={containerRef}
        style={{ height: 260, width: "100%", zIndex: 0 }}
      />
      {!ready ? (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-muted">
          در حال بارگذاری نقشه…
        </div>
      ) : null}
      {loading ? (
        <div className="mt-2 text-center text-xs text-muted">
          در حال یافتن آدرس…
        </div>
      ) : null}
      {error ? (
        <div
          role="alert"
          className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-center text-xs leading-5 text-rose-700"
        >
          {error}
        </div>
      ) : null}
      <div className="border-t border-border bg-surface px-3 py-2 text-xs text-muted">
        برای انتخاب آدرس، روی نقشه کلیک کنید.
      </div>
    </div>
  );
}

export default MapPicker;