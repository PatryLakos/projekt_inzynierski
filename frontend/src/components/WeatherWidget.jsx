import { useEffect, useMemo, useState } from "react";

function toNum(n) {
  const v = Number(n);
  return Number.isFinite(v) ? v : null;
}
function hasCoords(lat, lon) {
  return Number.isFinite(toNum(lat)) && Number.isFinite(toNum(lon));
}

export default function WeatherWidget({ query, lat, lon, days = 5 }) {
  const [coords, setCoords] = useState(() =>
    hasCoords(lat, lon) ? { lat: toNum(lat), lon: toNum(lon) } : null
  );
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  // reaguj na zmiany lat/lon z propsów
  useEffect(() => {
    if (hasCoords(lat, lon)) {
      setErr("");
      setCoords({ lat: toNum(lat), lon: toNum(lon) });
    }
  }, [lat, lon]);

  // geokodowanie tylko gdy NIE mamy współrzędnych
  useEffect(() => {
    if (coords || !query || hasCoords(lat, lon)) return;
    let alive = true;
    setLoading(true);
    setErr("");

    fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        query
      )}&count=1&language=pl&format=json`
    )
      .then((r) => r.json())
      .then((j) => {
        if (!alive) return;
        const res = j?.results?.[0];
        if (!res) throw new Error("Nie znaleziono lokalizacji");
        setCoords({ lat: res.latitude, lon: res.longitude });
      })
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));

    return () => {
      alive = false;
    };
  }, [query, coords, lat, lon]);

  // pobranie pogody
  useEffect(() => {
    if (!coords) return;
    let alive = true;
    setLoading(true);
    setErr("");

    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", coords.lat);
    url.searchParams.set("longitude", coords.lon);
    url.searchParams.set(
      "daily",
      [
        "temperature_2m_max",
        "temperature_2m_min",
        "precipitation_sum",
        "windspeed_10m_max",
        "weathercode",
      ].join(",")
    );
    url.searchParams.set("current_weather", "true");
    url.searchParams.set("timezone", "auto");

    fetch(url.toString())
      .then((r) => r.json())
      .then((j) => {
        if (!alive) return;
        if (!j?.daily?.time) throw new Error("Brak danych pogodowych");
        setData(j);
      })
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));

    return () => {
      alive = false;
    };
  }, [coords]);

  const daySlice = useMemo(() => {
    if (!data?.daily?.time) return null;
    const n = Math.min(days, data.daily.time.length);
    return Array.from({ length: n }, (_, i) => ({
      date: data.daily.time[i],
      tmax: Math.round(data.daily.temperature_2m_max[i]),
      tmin: Math.round(data.daily.temperature_2m_min[i]),
      wcode: data.daily.weathercode[i],
      prcp: Math.round((data.daily.precipitation_sum[i] || 0) * 10) / 10,
      wind: Math.round(data.daily.windspeed_10m_max[i]),
    }));
  }, [data, days]);

  if (loading && !data) return <div className="muted">Ładowanie pogody…</div>;
  if (err) return <div className="muted">Błąd: {err}</div>;
  if (!data || !daySlice) return <div className="muted">Brak danych pogodowych.</div>;

  const now = data.current_weather;
  return (
    <div className="weather">
      <div className="weather-today card">
        <div className="card-body">
          <div className="weather-row">
            <div className="weather-main">
              <div className="weather-temp">{Math.round(now.temperature)}°C</div>
              <div className="weather-desc">{labelForCode(now.weathercode)}</div>
            </div>
            <div className="weather-extra">
              <div>Wiatr: <strong>{Math.round(now.windspeed)} km/h</strong></div>
              <div>Godz.: <strong>{String(now.time).slice(11, 16) || "--:--"}</strong></div>
            </div>
          </div>
        </div>
      </div>

      <div className="weather-grid">
        {daySlice.map((d, i) => (
          <div className="weather-day card" key={i}>
            <div className="card-body">
              <div className="weather-day-name">{toLabel(d.date)}</div>
              <div className="weather-ico" aria-hidden>
                {iconForCode(d.wcode)}
              </div>
              <div className="weather-temps">
                <span className="hot">{d.tmax}°</span>
                <span className="cold">{d.tmin}°</span>
              </div>
              <div className="weather-more">
                <span>Opady: <strong>{d.prcp} mm</strong></span>
                <span>Wiatr: <strong>{d.wind} km/h</strong></span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// helpers
const dayNames = ["nd", "pn", "wt", "śr", "czw", "pt", "sb"];
function toLabel(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return `${dayNames[d.getDay()]} · ${d.getDate()}.${String(d.getMonth() + 1).padStart(2, "0")}`;
}
function labelForCode(code) {
  const m = weatherMap[code] || weatherMapDefault;
  return m.label;
}
function iconForCode(code) {
  const m = weatherMap[code] || weatherMapDefault;
  return m.icon;
}
const weatherMapDefault = { label: "Pogoda", icon: "🌤️" };
const weatherMap = {
  0: { label: "Bezchmurnie", icon: "☀️" },
  1: { label: "Przeważnie słonecznie", icon: "🌤️" },
  2: { label: "Zachmurzenie umiarkowane", icon: "⛅" },
  3: { label: "Pochmurno", icon: "☁️" },
  45: { label: "Mgła", icon: "🌫️" },
  48: { label: "Osadzająca się mgła", icon: "🌫️" },
  51: { label: "Mżawka słaba", icon: "🌦️" },
  53: { label: "Mżawka", icon: "🌦️" },
  55: { label: "Mżawka intensywna", icon: "🌧️" },
  61: { label: "Deszcz słaby", icon: "🌦️" },
  63: { label: "Deszcz", icon: "🌧️" },
  65: { label: "Deszcz ulewny", icon: "🌧️" },
  71: { label: "Śnieg słaby", icon: "🌨️" },
  73: { label: "Śnieg", icon: "🌨️" },
  75: { label: "Śnieżyca", icon: "❄️" },
  80: { label: "Przelotne opady", icon: "🌦️" },
  81: { label: "Przelotne opady mocne", icon: "🌧️" },
  82: { label: "Ulewy", icon: "⛈️" },
  95: { label: "Burze", icon: "⛈️" },
  96: { label: "Burze z gradem (słabe)", icon: "⛈️" },
  99: { label: "Burze z gradem (silne)", icon: "⛈️" },
};
