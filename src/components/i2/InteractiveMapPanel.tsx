import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Compass, MapPin, Moon, Plus, Sun, Trash2, Utensils } from 'lucide-react';
import { apiFetch } from '../../lib/api.ts';
import { MOROCCO_CITIES, MOROCCO_DISHES } from '../../data/moroccoAndGames.ts';
import { computeCitySky } from '../../lib/sunCalc.ts';
import type { ConnectionSignalsState, LoveMapPlace } from '../../lib/i2Types.ts';
import type { PartnerUsername } from '../../lib/journeyLogic.ts';

interface InteractiveMapPanelProps {
  viewer: PartnerUsername;
  partnerName: string;
}

function hasFiniteCoords(
  pt: { lat?: unknown; lng?: unknown } | null | undefined
): pt is { lat: number; lng: number } {
  return (
    pt != null &&
    typeof pt.lat === 'number' &&
    typeof pt.lng === 'number' &&
    Number.isFinite(pt.lat) &&
    Number.isFinite(pt.lng)
  );
}

function computeBearingDeg(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const y = Math.sin(toRad(lng2 - lng1)) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lng2 - lng1));
  return Math.round((toDeg(Math.atan2(y, x)) + 360) % 360);
}

export function InteractiveMapPanel({ viewer, partnerName }: InteractiveMapPanelProps) {
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const [places, setPlaces] = useState<LoveMapPlace[]>([]);
  const [connection, setConnection] = useState<ConnectionSignalsState | null>(null);
  const [myCoords, setMyCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [partnerCoords, setPartnerCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [subTab, setSubTab] = useState<'map' | 'lovemap' | 'morocco'>('map');

  // Love Map Form
  const [pTitle, setPTitle] = useState('');
  const [pCity, setPCity] = useState('Casablanca');
  const [pLat, setPLat] = useState('33.5731');
  const [pLng, setPLng] = useState('-7.5898');
  const [pCategory, setPCategory] = useState<LoveMapPlace['category']>('favorite_spot');
  const [pNote, setPNote] = useState('');

  const loadData = useCallback(async () => {
    const [lmRes, connRes, locRes] = await Promise.all([
      apiFetch<{ places: LoveMapPlace[] }>('/api/i2/lovemap'),
      apiFetch<{ connection: ConnectionSignalsState }>('/api/i2/connection'),
      apiFetch<{
        myLocation: { lat: number; lng: number } | null;
        partnerLocation: {
          shared: boolean;
          precision: 'none' | 'approximate' | 'precise';
          location: { lat: number; lng: number } | null;
        } | null;
      }>('/api/i2/location'),
    ]);
    setPlaces(lmRes.places);
    setConnection(connRes.connection);
    setMyCoords(hasFiniteCoords(locRes.myLocation) ? { lat: locRes.myLocation.lat, lng: locRes.myLocation.lng } : null);
    const partnerLoc = locRes.partnerLocation?.shared ? locRes.partnerLocation.location : null;
    setPartnerCoords(hasFiniteCoords(partnerLoc) ? { lat: partnerLoc.lat, lng: partnerLoc.lng } : null);
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData, viewer]);

  // Initialize Leaflet OSM Map safely without SSR issues
  useEffect(() => {
    if (subTab === 'morocco' || !mapElRef.current) return;
    if (!leafletMapRef.current) {
      const firstValidPlace = places.find(hasFiniteCoords);
      const centerLat = hasFiniteCoords(myCoords)
        ? myCoords.lat
        : firstValidPlace?.lat ?? 33.5731;
      const centerLng = hasFiniteCoords(myCoords)
        ? myCoords.lng
        : firstValidPlace?.lng ?? -7.5898;
      const map = L.map(mapElRef.current, { zoomControl: true }).setView([centerLat, centerLng], 6);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 18,
      }).addTo(map);
      leafletMapRef.current = map;
      markersLayerRef.current = L.layerGroup().addTo(map);
    }

    const layer = markersLayerRef.current;
    if (layer) {
      layer.clearLayers();
      if (hasFiniteCoords(myCoords)) {
        L.circleMarker([myCoords.lat, myCoords.lng], {
          radius: 8,
          color: '#7A1C3D',
          fillColor: '#E06C93',
          fillOpacity: 0.9,
        })
          .bindPopup('You')
          .addTo(layer);
      }
      if (hasFiniteCoords(partnerCoords)) {
        L.circleMarker([partnerCoords.lat, partnerCoords.lng], {
          radius: 8,
          color: '#2D6A4F',
          fillColor: '#6EE7B7',
          fillOpacity: 0.9,
        })
          .bindPopup(partnerName)
          .addTo(layer);
      }
      for (const pl of places) {
        if (!hasFiniteCoords(pl)) continue;
        L.circleMarker([pl.lat, pl.lng], {
          radius: 7,
          color: '#A67C52',
          fillColor: '#F6D5A7',
          fillOpacity: 0.9,
        })
          .bindPopup(`<strong>${pl.title}</strong><br/>${pl.city}`)
          .addTo(layer);
      }
    }

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
        markersLayerRef.current = null;
      }
    };
  }, [subTab, myCoords, partnerCoords, places, partnerName]);

  const radarBearing = useMemo(() => {
    if (!myCoords || !partnerCoords) return null;
    return computeBearingDeg(myCoords.lat, myCoords.lng, partnerCoords.lat, partnerCoords.lng);
  }, [myCoords, partnerCoords]);

  const mySky = useMemo(
    () => computeCitySky(myCoords?.lat ?? 33.5731, myCoords?.lng ?? -7.5898, 1),
    [myCoords]
  );
  const partnerSky = useMemo(
    () => computeCitySky(partnerCoords?.lat ?? 34.0209, partnerCoords?.lng ?? -6.8416, 1),
    [partnerCoords]
  );

  const toggleCity = async (slug: string) => {
    const res = await apiFetch<{ connection: ConnectionSignalsState }>('/api/i2/connection/morocco', {
      method: 'POST',
      body: JSON.stringify({ citySlug: slug }),
    });
    setConnection(res.connection);
  };

  const toggleDish = async (dishId: string) => {
    const res = await apiFetch<{ connection: ConnectionSignalsState }>('/api/i2/connection/morocco', {
      method: 'POST',
      body: JSON.stringify({ dishId }),
    });
    setConnection(res.connection);
  };

  return (
    <section className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Compass size={18} className="text-[#7A1C3D] dark:text-[#E67A9E]" />
            Love Radar, Interactive Map &amp; Morocco Passport
          </h2>
          <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
            Same sky telemetry, pin meaningful places on OpenStreetMap &amp; track Moroccan cities together.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {(
            [
              { id: 'map', label: 'Map & Sky' },
              { id: 'lovemap', label: `Love Map (${places.length})` },
              { id: 'morocco', label: 'Morocco Passport' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                subTab === t.id
                  ? 'bg-[#7A1C3D] text-white border-[#7A1C3D] dark:bg-[#E06C93] dark:text-[#1A0D13]'
                  : 'border-[#EAE0E5] dark:border-[#38293E]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Our Little Sky + Love Radar Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FAF4F6] dark:bg-[#261C2B] p-4 space-y-1 text-xs">
          <p className="font-semibold flex items-center gap-1.5 text-[#7A1C3D] dark:text-[#E67A9E]">
            {mySky.isDaylightNow ? <Sun size={14} /> : <Moon size={14} />}
            Your Sky Now {mySky.moonEmoji}
          </p>
          <p>Sunrise: <strong>{mySky.sunriseLabel}</strong> · Sunset: <strong>{mySky.sunsetLabel}</strong></p>
          <p className="text-[#6E5D68] dark:text-[#B9A9B8]">
            {mySky.moonPhaseName} ({mySky.moonIlluminationPct}% lit)
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FAF4F6] dark:bg-[#261C2B] p-4 space-y-1 text-xs">
          <p className="font-semibold flex items-center gap-1.5 text-[#7A1C3D] dark:text-[#E67A9E]">
            {partnerSky.isDaylightNow ? <Sun size={14} /> : <Moon size={14} />}
            {partnerName}&apos;s Sky {partnerSky.moonEmoji}
          </p>
          <p>Sunrise: <strong>{partnerSky.sunriseLabel}</strong> · Sunset: <strong>{partnerSky.sunsetLabel}</strong></p>
          <p className="text-[#6E5D68] dark:text-[#B9A9B8]">
            {partnerCoords ? 'Based on consented GPS city' : 'Morocco reference sky'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FAF4F6] dark:bg-[#261C2B] p-4 flex items-center justify-between text-xs">
          <div className="space-y-1">
            <p className="font-semibold text-[#7A1C3D] dark:text-[#E67A9E]">Love Radar Bearing</p>
            <p className="text-[#6E5D68] dark:text-[#B9A9B8]">
              {radarBearing !== null
                ? `Pointing ${radarBearing}° toward ${partnerName}`
                : 'Enable GPS + gps_map consent on both devices to unlock compass bearing.'}
            </p>
          </div>
          <div
            className="w-12 h-12 rounded-full border-2 border-[#7A1C3D] dark:border-[#E67A9E] flex items-center justify-center shrink-0"
            style={{ transform: `rotate(${radarBearing ?? 0}deg)` }}
            aria-label="Compass needle"
          >
            <span className="text-lg">🧭</span>
          </div>
        </div>
      </div>

      {subTab !== 'morocco' && (
        <div className="rounded-2xl overflow-hidden border border-[#EAE0E5] dark:border-[#38293E]">
          <div ref={mapElRef} className="w-full h-64 sm:h-72 z-0" />
        </div>
      )}

      {subTab === 'lovemap' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 space-y-2.5 rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-4">
            <p className="text-xs font-semibold">Pin a Meaningful Place</p>
            <input
              type="text"
              value={pTitle}
              onChange={(e) => setPTitle(e.target.value)}
              placeholder="Spot name (e.g., Café Hafa Sunset)"
              className="w-full min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={pCity}
                onChange={(e) => setPCity(e.target.value)}
                placeholder="City"
                className="min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
              />
              <select
                value={pCategory}
                onChange={(e) => setPCategory(e.target.value as LoveMapPlace['category'])}
                className="min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-2 text-xs"
              >
                <option value="first_date">First Date</option>
                <option value="cafe">Café</option>
                <option value="travel">Travel Spot</option>
                <option value="restaurant">Restaurant</option>
                <option value="favorite_spot">Favorite Spot</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.0001"
                value={pLat}
                onChange={(e) => setPLat(e.target.value)}
                placeholder="Latitude"
                className="min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
              />
              <input
                type="number"
                step="0.0001"
                value={pLng}
                onChange={(e) => setPLng(e.target.value)}
                placeholder="Longitude"
                className="min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
              />
            </div>
            <input
              type="text"
              value={pNote}
              onChange={(e) => setPNote(e.target.value)}
              placeholder="Memory note..."
              className="w-full min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            />
            <button
              type="button"
              onClick={async () => {
                if (!pTitle.trim()) return;
                await apiFetch('/api/i2/lovemap', {
                  method: 'POST',
                  body: JSON.stringify({
                    title: pTitle,
                    city: pCity,
                    lat: Number(pLat),
                    lng: Number(pLng),
                    category: pCategory,
                    memoryNote: pNote,
                  }),
                });
                setPTitle('');
                setPNote('');
                await loadData();
              }}
              className="w-full min-h-[38px] rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
            >
              <Plus size={14} /> Drop Pin on Love Map
            </button>
          </div>

          <div className="lg:col-span-7 space-y-2 max-h-64 overflow-y-auto">
            {places.length === 0 ? (
              <p className="text-xs text-[#6E5D68] p-4">No Love Map pins yet — add your first spot on the left!</p>
            ) : (
              places.map((pl) => (
                <div
                  key={pl.id}
                  className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-3 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-semibold flex items-center gap-1.5">
                      <MapPin size={13} className="text-[#7A1C3D]" /> {pl.title} · {pl.city}
                    </p>
                    {pl.memoryNote && <p className="text-[#6E5D68] dark:text-[#B9A9B8] mt-0.5">{pl.memoryNote}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/i2/lovemap/${pl.id}`, { method: 'DELETE' });
                      await loadData();
                    }}
                    className="text-red-500"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {subTab === 'morocco' && connection && (
        <div className="space-y-5">
          <div>
            <p className="text-xs font-semibold mb-2">
              Moroccan Cities Visited Together ({connection.moroccoVisitedCities.length}/{MOROCCO_CITIES.length})
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {MOROCCO_CITIES.map((city) => {
                const visited = connection.moroccoVisitedCities.includes(city.slug);
                return (
                  <button
                    key={city.slug}
                    type="button"
                    onClick={() => void toggleCity(city.slug)}
                    className={`text-left rounded-2xl border p-3 text-xs transition-colors ${
                      visited
                        ? 'border-[#2D6A4F] bg-[#EDF7F1] dark:bg-[#193024]'
                        : 'border-[#EAE0E5] dark:border-[#38293E]'
                    }`}
                  >
                    <p className="font-semibold">
                      {city.emoji} {city.name} {visited ? '✓' : ''}
                    </p>
                    <p className="text-[11px] text-[#6E5D68] dark:text-[#B9A9B8] mt-0.5 line-clamp-2">
                      {city.highlightEn}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold mb-2 flex items-center gap-1.5">
              <Utensils size={14} /> Moroccan Dishes Tried Together ({connection.moroccoTriedDishes.length}/{MOROCCO_DISHES.length})
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {MOROCCO_DISHES.map((dish) => {
                const tried = connection.moroccoTriedDishes.includes(dish.id);
                return (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={() => void toggleDish(dish.id)}
                    className={`text-left rounded-2xl border p-3 text-xs transition-colors ${
                      tried
                        ? 'border-[#7A1C3D] bg-[#FDF5F7] dark:bg-[#2B1726]'
                        : 'border-[#EAE0E5] dark:border-[#38293E]'
                    }`}
                  >
                    <p className="font-semibold">
                      {dish.emoji} {dish.name} {tried ? '✓' : ''}
                    </p>
                    <p className="text-[11px] text-[#6E5D68] dark:text-[#B9A9B8] mt-0.5">{dish.regionNote}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
