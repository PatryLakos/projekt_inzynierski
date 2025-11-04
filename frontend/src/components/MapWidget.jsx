import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";

// Fix ikonki markerów (webpack + leaflet)
const markerIcon = new L.Icon({
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function toNum(n) {
  const v = Number(n);
  return Number.isFinite(v) ? v : null;
}

export default function MapWidget({ title = "Lokalizacja", query, lat, lon, zoom = 12 }) {
  const [point, setPoint] = useState(() => {
    const la = toNum(lat), lo = toNum(lon);
    return Number.isFinite(la) && Number.isFinite(lo) ? { lat: la, lon: lo } : null;
  });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(!point);

  // Geokodowanie tylko gdy brak współrzędnych
  useEffect(() => {
    if (point || !query) return;
    let alive = true;
    setLoading(true);
    setErr("");

    fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        query
      )}&format=json&limit=1&addressdetails=0`
    )
      .then((r) => r.json())
      .then((j) => {
        if (!alive) return;
        if (!j?.length) throw new Error("Nie znaleziono lokalizacji");
        setPoint({ lat: Number(j[0].lat), lon: Number(j[0].lon) });
      })
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));

    return () => (alive = false);
  }, [query, point]);

  const gmapsUrl = useMemo(() => {
    if (!point) return "#";
    return `https://www.google.com/maps/search/?api=1&query=${point.lat},${point.lon}`;
  }, [point]);

  if (loading && !point) return <div className="muted">Ładowanie mapy…</div>;
  if (err) return <div className="muted">Błąd mapy: {err}</div>;
  if (!point) return <div className="muted">Brak współrzędnych.</div>;

  return (
    <div className="map-root">
      <MapContainer
        center={[point.lat, point.lon]}
        zoom={zoom}
        scrollWheelZoom
        className="map-canvas"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitToMarker lat={point.lat} lon={point.lon} zoom={zoom} />
        <Marker position={[point.lat, point.lon]} icon={markerIcon}>
          <Popup>
            <strong>{title}</strong>
            <br />
            <a href={gmapsUrl} target="_blank" rel="noreferrer">
              Otwórz w Mapach Google
            </a>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}

function FitToMarker({ lat, lon, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lon], zoom, { animate: true });
  }, [lat, lon, zoom, map]);
  return null;
}
