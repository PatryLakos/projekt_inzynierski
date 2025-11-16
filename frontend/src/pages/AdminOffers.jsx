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
    price: '',
    currency: 'PLN',
    board: 'HB',
    rating: '4.0',
    image: '',
    imagesText: '', // CSV lub nowe linie
    lat: '',
    lon: '',
    description: '',
    amenitiesText: '', // CSV kluczy np. pool,wifi,spa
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
        <div className="card" style={{ borderColor: 'crimson', marginBottom: 12 }}>
          <div className="card-body" style={{ color: 'crimson', fontWeight: 600 }}>{error}</div>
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
          <div className="card-body" style={{ display: 'grid', gap: 10 }}>
            <div style={{ display: 'grid', gap: 8, gridTemplateColumns: '1fr 1fr', alignItems: 'center' }}>
              <label>Tytuł<input className="input" value={form.title} onChange={(e)=>setForm({...form, title:e.target.value})} placeholder="np. Hotel Blue Lagoon" /></label>
              <label>Lokalizacja<input className="input" value={form.location} onChange={(e)=>setForm({...form, location:e.target.value})} placeholder="np. Mauritius · Balaclava" /></label>
              <label>Cena<input className="input" type="number" value={form.price} onChange={(e)=>setForm({...form, price:e.target.value})} placeholder="np. 2899" /></label>
              <label>Waluta<input className="input" value={form.currency} onChange={(e)=>setForm({...form, currency:e.target.value})} placeholder="PLN" /></label>
              <label>Wyżywienie
                <select className="select" value={form.board} onChange={(e)=>setForm({...form, board:e.target.value})}>
                  <option value="BB">Śniadania (BB)</option>
                  <option value="HB">Śniadania i obiadokolacje (HB)</option>
                  <option value="FB">Pełne wyżywienie (FB)</option>
                  <option value="AI">All Inclusive (AI)</option>
                  <option value="UAI">Ultra All Inclusive (UAI)</option>
                </select>
              </label>
              <label>Ocena<input className="input" type="number" step="0.1" value={form.rating} onChange={(e)=>setForm({...form, rating:e.target.value})} placeholder="4.5" /></label>
              <label>Obraz główny URL<input className="input" value={form.image} onChange={(e)=>setForm({...form, image:e.target.value})} placeholder="https://..." /></label>
              <label>Lat<input className="input" type="number" step="0.0001" value={form.lat} onChange={(e)=>setForm({...form, lat:e.target.value})} placeholder="-20.44" /></label>
              <label>Lon<input className="input" type="number" step="0.0001" value={form.lon} onChange={(e)=>setForm({...form, lon:e.target.value})} placeholder="57.71" /></label>
              {/* Daty zostały przeniesione do offer_departures */}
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
                  <div className="muted" style={{ fontSize:12, marginTop:4 }}>
                    Brak terminów dla tej oferty. Dodaj/seeduj terminy, a następnie wybierz domyślny.
                  </div>
                )}
              </div>
              <label>Pojemność<input className="input" type="number" min="1" value={form.capacity} onChange={(e)=>setForm({...form, capacity:e.target.value})} /></label>
            </div>

            <label>Opis<textarea className="input" rows={5} value={form.description} onChange={(e)=>setForm({...form, description:e.target.value})} placeholder="Opis oferty" /></label>

            <div>
              <label>Galeria (URL, po przecinku lub w nowych liniach)</label>
              <textarea className="input" rows={3} value={form.imagesText} onChange={(e)=>setForm({...form, imagesText:e.target.value})} placeholder="https://..., https://..." />
            </div>

            <div>
              <label>Udogodnienia (klucze, po przecinku)</label>
              <input className="input" value={form.amenitiesText} onChange={(e)=>setForm({...form, amenitiesText:e.target.value})} placeholder="np. pool,wifi,spa,bar" />
              <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                Dostępne przykłady kluczy: pool, kidsPool, beach, wifi, ac, spa, sauna, hammam, gym, parking, airportTransfer,
                wheelchair, nonSmoking, pets, restaurant, aLaCarte, bar, coffeeTea, minibar, roomService, laundry, waterSports,
                diving, tennis, balcony, seaView, tv, safe, hairdryer
              </div>
            </div>

            <div>
              <h3 style={{ margin: '8px 0' }}>Atrakcje</h3>
              <div style={{ display: 'grid', gap: 10 }}>
                {attractions.map((a, idx) => (
                  <div key={idx} className="card" style={{ padding: 10 }}>
                    <div className="card-body" style={{ display: 'grid', gap: 8, gridTemplateColumns: '1fr 1fr', alignItems: 'center' }}>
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

            <div>
              <h3 style={{ margin: '8px 0' }}>Opinie</h3>
              <div style={{ display: 'grid', gap: 10 }}>
                {reviews.map((r, idx) => (
                  <div key={idx} className="card" style={{ padding: 10 }}>
                    <div className="card-body" style={{ display: 'grid', gap: 8, gridTemplateColumns: '1fr 1fr', alignItems: 'center' }}>
                      <label>Autor<input className="input" value={r.author} onChange={(e)=>{
                        const c=[...reviews]; c[idx]={...r,author:e.target.value}; setReviews(c);
                      }} /></label>
                      <label>Data<input className="input" type="date" value={r.date} onChange={(e)=>{
                        const c=[...reviews]; c[idx]={...r,date:e.target.value}; setReviews(c);
                      }} /></label>
                      <label>Ocena<input className="input" type="number" step="0.1" value={r.rating} onChange={(e)=>{
                        const c=[...reviews]; c[idx]={...r,rating:e.target.value}; setReviews(c);
                      }} placeholder="4.5" /></label>
                      <label style={{ gridColumn: '1 / -1' }}>Treść<textarea className="input" rows={2} value={r.text} onChange={(e)=>{
                        const c=[...reviews]; c[idx]={...r,text:e.target.value}; setReviews(c);
                      }} /></label>
                      <div style={{ display:'flex', gap:8, gridColumn:'1 / -1', justifyContent:'flex-end' }}>
                        <button type="button" className="button ghost" onClick={()=>{
                          const c=[...reviews]; c.splice(idx,1); setReviews(c.length?c:[{author:'',date:'',rating:'',text:''}]);
                        }}>Usuń</button>
                      </div>
                    </div>
                  </div>
                ))}
                <button type="button" className="button" onClick={()=>setReviews([...reviews, { author:'', date:'', rating:'', text:'' }])}>Dodaj opinię</button>
              </div>
            </div>

            <label style={{ display:'flex', gap:8, alignItems:'center' }}>
              <input type="checkbox" checked={form.active} onChange={(e)=>setForm({...form, active:e.target.checked})} /> Aktywna
            </label>

            {error && <div style={{ color: 'crimson', fontWeight: 600 }}>{error}</div>}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="button ghost" onClick={()=>{ setAdding(false); setEditingId(null); setError(''); }}>Anuluj</button>
              <button className="button" disabled={saving} onClick={async ()=>{
                setError('');
                if (!form.title || !form.location || !form.price) { setError('Tytuł, lokalizacja i cena są wymagane'); return; }
                try {
                  setSaving(true);
                  const payload = {
                    title: form.title.trim(),
                    location: form.location.trim(),
                    price: Number(form.price),
                    currency: form.currency.trim() || 'PLN',
                    board: form.board || null,
                    rating: form.rating ? Number(form.rating) : 4.0,
                    image: form.image?.trim() || null,
                    description: form.description || null,
                    lat: form.lat !== '' ? Number(form.lat) : null,
                    lon: form.lon !== '' ? Number(form.lon) : null,
                    images: form.imagesText
                      .split(/\n|,/)
                      .map(s => s.trim())
                      .filter(Boolean),
                    amenities: form.amenitiesText
                      .split(',')
                      .map(s => s.trim())
                      .filter(Boolean),
                    attractions: attractions
                      .filter(a => a.title?.trim())
                      .map(a => ({ title: a.title.trim(), distance: a.distance?.trim() || null, desc: a.desc?.trim() || null })),
                      reviews: reviews
                      .filter(r => r.author?.trim() && r.text?.trim())
                      .map((r, i) => ({ id: `r${Date.now()}_${i}`, author: r.author.trim(), date: r.date || null, rating: r.rating ? Number(r.rating) : null, text: r.text.trim() })),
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
                  setForm({ title:'', location:'', price:'', currency:'PLN', board:'HB', rating:'4.0', image:'', imagesText:'', lat:'', lon:'', description:'', amenitiesText:'', capacity:'1', active:true, default_departure_id:'' });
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

      <ul style={{ marginTop: 16, display:'grid', gap:8 }}>
        {offers.map(o => (
          <li key={o.id} className="card" style={{ padding:12, display:'flex', alignItems:'center', gap:12, justifyContent:'space-between' }}>
            <div>
              <div style={{ fontWeight:600 }}>{o.title}</div>
              <div className="muted" style={{ fontSize:12 }}>{o.location}</div>
              <div className="muted" style={{ fontSize:12 }}>{o.price} {o.currency} • cap: {o.capacity} • domyślny: {o.default_departure_id ? `#${o.default_departure_id}` : '—'}</div>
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
                    price: String(full.price ?? ''),
                    currency: full.currency || 'PLN',
                    board: full.board || 'HB',
                    rating: String(full.rating ?? '4.0'),
                    image: full.image || '',
                    imagesText: Array.isArray(full.images) ? full.images.join('\n') : '',
                    lat: full.lat == null ? '' : String(full.lat),
                    lon: full.lon == null ? '' : String(full.lon),
                    description: full.description || '',
                    amenitiesText: Array.isArray(full.amenities) ? full.amenities.join(',') : '',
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
              <button className="button ghost" style={{ borderColor: 'crimson', color: 'crimson' }} onClick={async ()=>{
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
    </div>
  );
}
