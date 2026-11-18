import React, { useEffect, useState } from 'react';
import { useAuth } from '../features/auth/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getAdminOffers, createOffer, updateOffer, deleteOffer } from '../api/admin';
import { getOffer } from '../api/offers';

export default function AdminOffers() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    location: '',
    rating: '4.0',
    image: '',
    imagesText: '', // CSV lub nowe linie
    lat: '',
    lon: '',
    description: '',
    amenities: [], // lista kluczy udogodnień
    capacity: '1',
    active: true,
    default_departure_id: '',
  });
  const [editDepartures, setEditDepartures] = useState([]);
  const [attractions, setAttractions] = useState([
    { title: '', distance: '', desc: '' }
  ]);
  const [reviews, setReviews] = useState([
    { author: '', date: '', rating: '', text: '' }
  ]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const AMENITY_META = {
    pool: { label: 'Basen' },
    kidsPool: { label: 'Basen dla dzieci' },
    beach: { label: 'Plaża' },
    wifi: { label: 'Wi‑Fi' },
    ac: { label: 'Klimatyzacja' },
    spa: { label: 'SPA' },
    restaurant: { label: 'Restauracja' },
    aLaCarte: { label: 'A la carte' },
    bar: { label: 'Bar' },
    waterSports: { label: 'Sporty wodne' },
    diving: { label: 'Nurkowanie' },
    tennis: { label: 'Kort tenisowy' },
    airportTransfer: { label: 'Transfer lotniskowy' },
    parking: { label: 'Parking' },
    wheelchair: { label: 'Udogodnienia dla niepełnosprawnych' },
    nonSmoking: { label: 'Dla niepalących' },
    coffeeTea: { label: 'Kawa i herbata' },
    minibar: { label: 'Minibar' },
    roomService: { label: 'Room service' },
    laundry: { label: 'Pralnia' },
    balcony: { label: 'Balkon' },
    seaView: { label: 'Widok na morze' },
    tv: { label: 'Telewizor' },
    safe: { label: 'Sejf' },
    hairdryer: { label: 'Suszarka do włosów' },
  };

  const AMENITY_KEYS = Object.keys(AMENITY_META);

  useEffect(() => {
    if (!isAdmin) {
      navigate('/', { replace: true });
      return;
    }
    (async () => {
      try {
        const res = await getAdminOffers();
        setOffers(res.data);
      } finally {
        setLoading(false);
      }
    })();
  }, [isAdmin, navigate]);

  if (!isAdmin) return null;
  if (loading) return <div>Ładowanie ofert...</div>;

  return (
    <div style={{ padding: 24 }}>
      {error && (
        <div className="card" style={{ borderColor: 'var(--danger)', marginBottom: 12 }}>
          <div className="card-body" style={{ color: 'var(--danger)', fontWeight: 600 }}>{error}</div>
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <h1 style={{ margin: 0 }}>Oferty wakacyjne</h1>
        <div style={{ display:'flex', gap:8 }}>
          <button className="button" onClick={() => { setAdding((v) => !v); setEditingId(null); setError(''); }}>
            {adding ? 'Anuluj' : 'Dodaj ofertę'}
          </button>
          {editingId && (
            <button className="button ghost" onClick={()=>{ setEditingId(null); setAdding(false); setError(''); }}>
              Anuluj edycję
            </button>
          )}
        </div>
      </div>

      {(adding || editingId) && (
        <div className="card" style={{ marginTop: 16 }}>
          <div className="card-body admin-form">
            {/* Sekcja: Podstawowe */}
            <div className="admin-section">
              <h3 className="admin-section-title">Podstawowe</h3>
              <div className="form-row">
                <label>Tytuł<input className="input" value={form.title} onChange={(e)=>setForm({...form, title:e.target.value})} placeholder="np. Hotel Blue Lagoon" /></label>
                <label>Lokalizacja<input className="input" value={form.location} onChange={(e)=>setForm({...form, location:e.target.value})} placeholder="np. Mauritius · Balaclava" /></label>
                {/* Cena/board przeniesione do terminów (offer_departures) */}
                <label>Ocena hotelu (gwiazdki)<input className="input" type="number" min="0" max="5" step="0.1" value={form.rating} onChange={(e)=>setForm({...form, rating:e.target.value})} placeholder="4.5" /></label>
              </div>
            </div>

            {/* Sekcja: Multimedia i lokalizacja */}
            <div className="admin-section">
              <h3 className="admin-section-title">Multimedia i lokalizacja</h3>
              <div className="form-row">
                <label>Obraz główny URL<input className="input" value={form.image} onChange={(e)=>setForm({...form, image:e.target.value})} placeholder="https://..." /></label>
                <div></div>
                <label>Lat<input className="input" type="number" step="0.0001" value={form.lat} onChange={(e)=>setForm({...form, lat:e.target.value})} placeholder="-20.44" /></label>
                <label>Lon<input className="input" type="number" step="0.0001" value={form.lon} onChange={(e)=>setForm({...form, lon:e.target.value})} placeholder="57.71" /></label>
              </div>
              <div>
                <label>Galeria (URL, po przecinku lub w nowych liniach)</label>
                <textarea className="input" rows={3} value={form.imagesText} onChange={(e)=>setForm({...form, imagesText:e.target.value})} placeholder="https://..., https://..." />
              </div>
            </div>

            {/* Sekcja: Terminy i pojemność */}
            <div className="admin-section">
              <h3 className="admin-section-title">Terminy i pojemność</h3>
              <div className="form-row">
                <div style={{ gridColumn: '1 / -1' }}>
                  <label>Domyślny termin (wylot)
                    <select
                      className="select"
                      value={form.default_departure_id}
                      onChange={(e)=>setForm({...form, default_departure_id: e.target.value})}
                      disabled={!editDepartures.length}
                    >
                      <option value="">— brak —</option>
                      {editDepartures.map(d => (
                        <option key={d.id} value={String(d.id)}>
                          {new Date(d.departure_date).toLocaleDateString('pl-PL')} {d.return_date ? `→ ${new Date(d.return_date).toLocaleDateString('pl-PL')}` : ''} · {d.origin_city} · {d.transport} · {Number(d.price).toLocaleString('pl-PL')} zł
                        </option>
                      ))}
                    </select>
                  </label>
                  {!editDepartures.length && (
                    <div className="help-text">
                      Brak terminów dla tej oferty. Dodaj/seeduj terminy, a następnie wybierz domyślny.
                    </div>
                  )}
                </div>
                <label>Pojemność<input className="input" type="number" min="1" value={form.capacity} onChange={(e)=>setForm({...form, capacity:e.target.value})} /></label>
              </div>
            </div>

            {/* Sekcja: Opis i udogodnienia */}
            <div className="admin-section">
              <h3 className="admin-section-title">Opis i udogodnienia</h3>
              <label>Opis<textarea className="input" rows={5} value={form.description} onChange={(e)=>setForm({...form, description:e.target.value})} placeholder="Opis oferty" /></label>
              <div>
                <label>Udogodnienia</label>
                <div className="amenities-cloud">
                  {AMENITY_KEYS.map((key) => {
                    const meta = AMENITY_META[key] || { label: key };
                    const selected = Array.isArray(form.amenities) && form.amenities.includes(key);
                    return (
                      <button
                        key={key}
                        type="button"
                        className={selected ? 'chip active' : 'chip'}
                        onClick={() => {
                          setForm((prev) => {
                            const current = Array.isArray(prev.amenities) ? prev.amenities : [];
                            const exists = current.includes(key);
                            const next = exists
                              ? current.filter((k) => k !== key)
                              : [...current, key];
                            return { ...prev, amenities: next };
                          });
                        }}
                      >
                        {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sekcja: Atrakcje */}
            <div className="admin-section">
              <h3 className="admin-section-title">Atrakcje</h3>
              <div style={{ display: 'grid', gap: 10 }}>
                {attractions.map((a, idx) => (
                  <div key={idx} className="card" style={{ padding: 10 }}>
                    <div className="card-body form-row">
                      <label>Tytuł<input className="input" value={a.title} onChange={(e)=>{
                        const c=[...attractions]; c[idx]={...a,title:e.target.value}; setAttractions(c);
                      }} /></label>
                      <label>Odległość<input className="input" value={a.distance} onChange={(e)=>{
                        const c=[...attractions]; c[idx]={...a,distance:e.target.value}; setAttractions(c);
                      }} placeholder="np. 7 km" /></label>
                      <label style={{ gridColumn: '1 / -1' }}>Opis<textarea className="input" rows={2} value={a.desc} onChange={(e)=>{
                        const c=[...attractions]; c[idx]={...a,desc:e.target.value}; setAttractions(c);
                      }} /></label>
                      <div style={{ display:'flex', gap:8, gridColumn:'1 / -1', justifyContent:'flex-end' }}>
                        <button type="button" className="button ghost" onClick={()=>{
                          const c=[...attractions]; c.splice(idx,1); setAttractions(c.length?c:[{title:'',distance:'',desc:''}]);
                        }}>Usuń</button>
                      </div>
                    </div>
                  </div>
                ))}
                <button type="button" className="button" onClick={()=>setAttractions([...attractions, { title:'', distance:'', desc:'' }])}>Dodaj atrakcję</button>
              </div>
            </div>

            {/* Sekcja: Status */}
            <div className="admin-section">
              <label style={{ display:'flex', gap:8, alignItems:'center' }}>
                <input type="checkbox" checked={form.active} onChange={(e)=>setForm({...form, active:e.target.checked})} /> Aktywna
              </label>
            </div>

            {error && <div style={{ color: 'var(--danger)', fontWeight: 600 }}>{error}</div>}
            <div className="sticky-actions">
              <button className="button ghost" onClick={()=>{ setAdding(false); setEditingId(null); setError(''); }}>Anuluj</button>
              <button className="button" disabled={saving} onClick={async ()=>{
                setError('');
                if (!form.title || !form.location) { setError('Tytuł i lokalizacja są wymagane'); return; }
                try {
                  setSaving(true);
                  const clampRating = (v) => {
                    const n = Number(v);
                    if (Number.isNaN(n)) return 4.0;
                    return Math.min(5, Math.max(0, n));
                  };
                  const payload = {
                    title: form.title.trim(),
                    location: form.location.trim(),
                    rating: form.rating !== '' && form.rating != null ? clampRating(form.rating) : 4.0,
                    image: form.image?.trim() || null,
                    description: form.description || null,
                    lat: form.lat !== '' ? Number(form.lat) : null,
                    lon: form.lon !== '' ? Number(form.lon) : null,
                    images: form.imagesText
                      .split(/\n|,/)
                      .map(s => s.trim())
                      .filter(Boolean),
                    amenities: Array.isArray(form.amenities)
                      ? form.amenities.filter(Boolean)
                      : [],
                    attractions: attractions
                      .filter(a => a.title?.trim())
                      .map(a => ({ title: a.title.trim(), distance: a.distance?.trim() || null, desc: a.desc?.trim() || null })),
                      reviews: reviews
                      .filter(r => r.author?.trim() && r.text?.trim())
                      .map((r, i) => ({ id: `r${Date.now()}_${i}`, author: r.author.trim(), date: r.date || null, rating: (r.rating !== '' && r.rating != null) ? clampRating(r.rating) : null, text: r.text.trim() })),
                    capacity: form.capacity ? Number(form.capacity) : 1,
                      active: !!form.active,
                      default_departure_id: form.default_departure_id ? Number(form.default_departure_id) : null,
                  };
                  if (editingId) {
                    await updateOffer(editingId, payload);
                  } else {
                    await createOffer(payload);
                  }
                  const res = await getAdminOffers();
                  setOffers(res.data);
                  setAdding(false);
                  setEditingId(null);
                  setForm({ title:'', location:'', rating:'4.0', image:'', imagesText:'', lat:'', lon:'', description:'', amenities:[], capacity:'1', active:true, default_departure_id:'' });
                  setEditDepartures([]);
                  setAttractions([{ title:'', distance:'', desc:'' }]);
                  setReviews([{ author:'', date:'', rating:'', text:'' }]);
                } catch (e) {
                  setError(e?.response?.data?.message || e.message || 'Nie udało się zapisać oferty');
                } finally {
                  setSaving(false);
                }
              }}>Zapisz</button>
            </div>
          </div>
        </div>
      )}

      {!editingId && !adding && (
        <ul style={{ marginTop: 16, display:'grid', gap:8 }}>
          {offers.map(o => (
            <li key={o.id} className="card" style={{ padding:12, display:'flex', alignItems:'center', gap:12, justifyContent:'space-between', flexWrap:'wrap' }}>
            <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
              <div style={{ fontWeight:600 }}>{o.title}</div>
              <div className="muted" style={{ fontSize:12 }}>{o.location}</div>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap', alignItems:'center' }}>
                <span className="muted" style={{ fontSize:12 }}>{o.price} {o.currency}</span>
                <span className="offer-badge" style={{ fontSize:11 }}>cap {o.capacity}</span>
                <span className="offer-badge" style={{ fontSize:11 }}>domyślny: {o.default_departure_id ? `#${o.default_departure_id}` : '—'}</span>
                {o.reviews_avg != null && (
                  <span className="offer-badge" style={{ background:'var(--primary)', color:'#fff', fontSize:11 }}>
                    {Number(o.reviews_avg).toFixed(1)}/10
                  </span>
                )}
                {o.reviews_avg != null && (
                  <span className="offer-badge" style={{ fontSize:11, background:'var(--elev)' }}>
                    {(() => {
                      const s = Number(o.reviews_avg);
                      if (Number.isNaN(s)) return 'Brak opinii';
                      if (s >= 9) return 'Fantastyczny';
                      if (s >= 8) return 'Bardzo dobry';
                      if (s >= 6) return 'Dobry';
                      if (s >= 4) return 'Średni';
                      return 'Słaby';
                    })()}
                  </span>
                )}
                {o.reviews_count != null && o.reviews_count > 0 && (
                  <span className="muted" style={{ fontSize:11 }}>{o.reviews_count} opinii</span>
                )}
              </div>
            </div>
            <div style={{ display:'flex', gap:8 }}>
              <button className="button" onClick={async ()=>{
                try {
                  setError('');
                  const full = await getOffer(o.id);
                  setEditingId(o.id);
                  setAdding(true);
                  setForm({
                    title: full.title || '',
                    location: full.location || '',
                    rating: String((full.hotel_rating ?? full.rating ?? 4.0)),
                    image: full.image || '',
                    imagesText: Array.isArray(full.images) ? full.images.join('\n') : '',
                    lat: full.lat == null ? '' : String(full.lat),
                    lon: full.lon == null ? '' : String(full.lon),
                    description: full.description || '',
                    amenities: Array.isArray(full.amenities) ? full.amenities : [],
                    capacity: String(full.capacity ?? '1'),
                    active: !!full.active,
                    default_departure_id: full.default_departure_id ? String(full.default_departure_id) : '',
                  });
                  // load departures for this offer to allow picking default
                  try {
                    const deps = await (await import('../api/offers')).getOfferDepartures(o.id);
                    setEditDepartures(Array.isArray(deps) ? deps : []);
                  } catch { setEditDepartures([]); }
                  setAttractions(Array.isArray(full.attractions) && full.attractions.length ? full.attractions : [{ title:'', distance:'', desc:'' }]);
                  setReviews(Array.isArray(full.reviews) && full.reviews.length ? full.reviews : [{ author:'', date:'', rating:'', text:'' }]);
                } catch (e) {
                  setError(e?.response?.data?.message || e.message || 'Nie udało się załadować oferty do edycji');
                }
              }}>Edytuj</button>
              <button className="button ghost" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={async ()=>{
                if (!window.confirm('Usunąć tę ofertę? Tej operacji nie można cofnąć.')) return;
                try {
                  setError('');
                  await deleteOffer(o.id);
                  const res = await getAdminOffers();
                  setOffers(res.data);
                } catch (e) {
                  setError(e?.response?.data?.message || e.message || 'Nie udało się usunąć oferty');
                }
              }}>Usuń</button>
            </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
