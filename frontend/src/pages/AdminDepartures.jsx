import React, { useEffect, useState } from 'react';
import { useAuth } from '../features/auth/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  getAdminOffers,
  getOfferDepartures,
  createOfferDeparture,
  updateDeparture,
  deleteDeparture,
} from '../api/admin';

// Map kodów wyżywienia na opis
const boardLabels = {
  BB: 'Śniadania',
  HB: 'Śniadania + obiadokolacje',
  FB: 'Pełne wyżywienie',
  AI: 'All Inclusive',
  UAI: 'Ultra All Inclusive',
};

export default function AdminDepartures() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [offers, setOffers] = useState([]);
  const [loadingOffers, setLoadingOffers] = useState(true);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [departures, setDepartures] = useState([]);
  const [loadingDeps, setLoadingDeps] = useState(false);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [createForm, setCreateForm] = useState({
    departure_date: '',
    return_date: '',
    board: '',
    price_per_person: '',
    currency: 'PLN',
    origin_city: 'Warszawa',
    transport: 'Samolot',
    seats_total: '',
  });
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);

  // Load offers
  useEffect(() => {
    if (!isAdmin) {
      navigate('/', { replace: true });
      return;
    }
    (async () => {
      try {
        const res = await getAdminOffers();
        setOffers(res.data);
      } catch (e) {
        setError(e?.response?.data?.message || e.message || 'Nie udało się pobrać ofert');
      } finally {
        setLoadingOffers(false);
      }
    })();
  }, [isAdmin, navigate]);

  const loadDepartures = async (offer) => {
    setLoadingDeps(true);
    setError('');
    try {
      const res = await getOfferDepartures(offer.id);
      setDepartures(res.data || []);
    } catch (e) {
      setError(e?.response?.data?.message || e.message || 'Nie udało się pobrać terminów');
    } finally {
      setLoadingDeps(false);
    }
  };

  const onSelectOffer = (offer) => {
    setSelectedOffer(offer);
    setEditId(null);
    setCreating(false);
    setDepartures([]);
    loadDepartures(offer);
  };

  const refreshOfferList = async () => {
    try {
      const res = await getAdminOffers();
      setOffers(res.data);
      if (selectedOffer) {
        const updated = res.data.find(o => o.id === selectedOffer.id);
        if (updated) setSelectedOffer(updated);
      }
    } catch {/* ignore */}
  };

  if (!isAdmin) return null;

  return (
    <div style={{ padding: 24, display: 'grid', gap: 24 }}>
      <h1 style={{ margin: 0 }}>Zarządzaj terminami (wylotami)</h1>
      {error && (
        <div className="card" style={{ borderColor: 'var(--danger)' }}>
          <div className="card-body" style={{ color: 'var(--danger)', fontWeight: 600 }}>{error}</div>
        </div>
      )}
      <div style={{ display: 'grid', gap: 24, gridTemplateColumns: '280px 1fr' }}>
        <div>
          <h3 style={{ marginTop: 0 }}>Oferty</h3>
          {loadingOffers && <div>Ładowanie...</div>}
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
            {offers.map(o => {
              const thumb = o.image || (Array.isArray(o.images) && o.images[0]) || '';
              return (
                <li key={o.id}>
                  <button
                    type="button"
                    onClick={() => onSelectOffer(o)}
                    className="button"
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      background: selectedOffer?.id === o.id ? 'var(--accent)' : 'var(--btn-bg)',
                      color: selectedOffer?.id === o.id ? 'var(--accent-contrast)' : 'inherit',
                      display: 'flex',
                      gap: 12,
                      alignItems: 'center'
                    }}
                  >
                    <div style={{ width: 48, height: 36, flexShrink: 0, borderRadius: 6, overflow: 'hidden', background: 'var(--elev)' }}>
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={o.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                          loading="lazy"
                        />
                      ) : (
                        <div style={{ width: '100%', height: '100%', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: .5 }}>
                          Brak
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <div style={{ fontWeight: 600 }}>{o.title}</div>
                      <div style={{ fontSize: 11, opacity: .8 }}>{o.location}</div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          {!selectedOffer && <div>Wybierz ofertę aby zobaczyć i edytować jej terminy.</div>}
          {selectedOffer && (
            <div style={{ display: 'grid', gap: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0 }}>{selectedOffer.title}</h2>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="button"
                    onClick={() => { setCreating(v => !v); setEditId(null); setError(''); }}
                  >{creating ? 'Anuluj' : 'Dodaj termin'}</button>
                  <button
                    className="button ghost"
                    onClick={() => { loadDepartures(selectedOffer); refreshOfferList(); }}
                  >Odśwież</button>
                </div>
              </div>

              {creating && (
                <div className="card">
                  <div className="card-body" style={{ display: 'grid', gap: 12 }}>
                    <h3 style={{ margin: 0 }}>Nowy termin</h3>
                    <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))' }}>
                      <label>Wylot<input className="input" type="date" value={createForm.departure_date} onChange={e=>setCreateForm({...createForm, departure_date:e.target.value})} /></label>
                      <label>Powrót<input className="input" type="date" value={createForm.return_date} onChange={e=>setCreateForm({...createForm, return_date:e.target.value})} /></label>
                      <label>Cena / os.<input className="input" type="number" min="0" value={createForm.price_per_person} onChange={e=>setCreateForm({...createForm, price_per_person:e.target.value})} /></label>
                      <label>Waluta<input className="input" value={createForm.currency} onChange={e=>setCreateForm({...createForm, currency:e.target.value})} /></label>
                      <label>Wyżywienie<select className="select" value={createForm.board} onChange={e=>setCreateForm({...createForm, board:e.target.value})}>
                        <option value="">—</option>
                        {Object.keys(boardLabels).map(k => <option key={k} value={k}>{k} · {boardLabels[k]}</option>)}
                      </select></label>
                      <label>Miasto wylotu<input className="input" value={createForm.origin_city} onChange={e=>setCreateForm({...createForm, origin_city:e.target.value})} /></label>
                      <label>Transport<input className="input" value={createForm.transport} onChange={e=>setCreateForm({...createForm, transport:e.target.value})} /></label>
                      <label>Miejsca (total)<input className="input" type="number" min="0" value={createForm.seats_total} onChange={e=>setCreateForm({...createForm, seats_total:e.target.value})} /></label>
                    </div>
                    <div style={{ display:'flex', gap:8, justifyContent:'flex-end' }}>
                      <button className="button ghost" onClick={()=>{ setCreating(false); setCreateForm({ departure_date:'', return_date:'', board:'', price_per_person:'', currency:'PLN', origin_city:'Warszawa', transport:'Samolot', seats_total:'' }); }}>Anuluj</button>
                      <button className="button" disabled={saving} onClick={async ()=>{
                        setError('');
                        if (!createForm.departure_date) { setError('Wylot jest wymagany'); return; }
                        try {
                          setSaving(true);
                          await createOfferDeparture(selectedOffer.id, {
                            departure_date: createForm.departure_date,
                            return_date: createForm.return_date || null,
                            board: createForm.board || null,
                            price_per_person: createForm.price_per_person ? Number(createForm.price_per_person) : 0,
                            currency: createForm.currency || 'PLN',
                            origin_city: createForm.origin_city || 'Warszawa',
                            transport: createForm.transport || 'Samolot',
                            seats_total: createForm.seats_total !== '' ? Number(createForm.seats_total) : null,
                          });
                          setCreating(false);
                          setCreateForm({ departure_date:'', return_date:'', board:'', price_per_person:'', currency:'PLN', origin_city:'Warszawa', transport:'Samolot', seats_total:'' });
                          await loadDepartures(selectedOffer);
                          await refreshOfferList();
                        } catch (e) {
                          setError(e?.response?.data?.message || e.message || 'Nie udało się utworzyć terminu');
                        } finally { setSaving(false); }
                      }}>Zapisz</button>
                    </div>
                  </div>
                </div>
              )}

              <div className="card">
                <div className="card-body" style={{ padding: 0 }}>
                  {loadingDeps && <div style={{ padding: 16 }}>Ładowanie terminów...</div>}
                  {!loadingDeps && !departures.length && <div style={{ padding: 16 }}>Brak terminów dla tej oferty.</div>}
                  {!loadingDeps && departures.length > 0 && (
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                      <thead>
                        <tr style={{ background: 'var(--elev)' }}>
                          <th style={th}>Wylot</th>
                          <th style={th}>Powrót</th>
                          <th style={th}>Cena</th>
                          <th style={th}>Waluta</th>
                          <th style={th}>Wyżyw.</th>
                          <th style={th}>Miasto</th>
                          <th style={th}>Transp.</th>
                          <th style={th}>Miejsca</th>
                          <th style={th}>Sprzed.</th>
                          <th style={th}>Akcje</th>
                        </tr>
                      </thead>
                      <tbody>
                        {departures.map(d => {
                          const editing = editId === d.id;
                          return (
                            <tr key={d.id} style={{ borderTop: '1px solid var(--border)' }}>
                              <td style={td}>{editing ? <input type="date" className="input" value={editForm.departure_date || ''} onChange={e=>setEditForm({...editForm, departure_date:e.target.value})} /> : new Date(d.departure_date).toLocaleDateString('pl-PL')}</td>
                              <td style={td}>{editing ? <input type="date" className="input" value={editForm.return_date || ''} onChange={e=>setEditForm({...editForm, return_date:e.target.value})} /> : (d.return_date ? new Date(d.return_date).toLocaleDateString('pl-PL') : '—')}</td>
                              <td style={td}>{editing ? <input type="number" min="0" className="input" value={editForm.price_per_person ?? ''} onChange={e=>setEditForm({...editForm, price_per_person:e.target.value})} /> : (d.price_per_person != null ? Number(d.price_per_person).toLocaleString('pl-PL') : '—')}</td>
                              <td style={td}>{editing ? <input className="input" value={editForm.currency ?? ''} onChange={e=>setEditForm({...editForm, currency:e.target.value})} /> : d.currency}</td>
                              <td style={td}>{editing ? (
                                <select className="select" value={editForm.board ?? ''} onChange={e=>setEditForm({...editForm, board:e.target.value})}>
                                  <option value="">—</option>
                                  {Object.keys(boardLabels).map(k => <option key={k} value={k}>{k}</option>)}
                                </select>
                              ) : (d.board ? `${d.board}` : '—')}</td>
                              <td style={td}>{editing ? <input className="input" value={editForm.origin_city ?? ''} onChange={e=>setEditForm({...editForm, origin_city:e.target.value})} /> : d.origin_city}</td>
                              <td style={td}>{editing ? <input className="input" value={editForm.transport ?? ''} onChange={e=>setEditForm({...editForm, transport:e.target.value})} /> : d.transport}</td>
                              <td style={td}>{editing ? <input type="number" min="0" className="input" value={editForm.seats_total ?? ''} onChange={e=>setEditForm({...editForm, seats_total:e.target.value})} /> : (d.seats_total != null ? d.seats_total : '—')}</td>
                              <td style={td}>{d.seats_sold ?? 0}</td>
                              <td style={{ ...td, minWidth: 130 }}>
                                {!editing && (
                                  <div style={{ display: 'flex', gap: 6 }}>
                                    <button className="button" style={{ padding: '4px 8px' }} onClick={()=>{
                                      setEditId(d.id);
                                      setEditForm({
                                        departure_date: d.departure_date,
                                        return_date: d.return_date || '',
                                        price_per_person: d.price_per_person,
                                        currency: d.currency,
                                        board: d.board || '',
                                        origin_city: d.origin_city,
                                        transport: d.transport,
                                        seats_total: d.seats_total,
                                      });
                                    }}>Edytuj</button>
                                    <button className="button ghost" style={{ padding: '4px 8px', borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={async ()=>{
                                      if (!window.confirm('Usunąć ten termin?')) return;
                                      try {
                                        await deleteDeparture(d.id);
                                        await loadDepartures(selectedOffer);
                                        await refreshOfferList();
                                      } catch (e) {
                                        setError(e?.response?.data?.message || e.message || 'Nie udało się usunąć terminu');
                                      }
                                    }}>Usuń</button>
                                  </div>
                                )}
                                {editing && (
                                  <div style={{ display: 'flex', gap: 6 }}>
                                    <button className="button ghost" style={{ padding: '4px 8px' }} onClick={()=>{ setEditId(null); setEditForm({}); }}>Anuluj</button>
                                    <button className="button" style={{ padding: '4px 8px' }} disabled={saving} onClick={async ()=>{
                                      setError('');
                                      try {
                                        setSaving(true);
                                        await updateDeparture(d.id, {
                                          departure_date: editForm.departure_date,
                                          return_date: editForm.return_date || null,
                                          price_per_person: editForm.price_per_person != null && editForm.price_per_person !== '' ? Number(editForm.price_per_person) : null,
                                          currency: editForm.currency,
                                          board: editForm.board || null,
                                          origin_city: editForm.origin_city,
                                          transport: editForm.transport,
                                          seats_total: editForm.seats_total !== '' ? Number(editForm.seats_total) : null,
                                        });
                                        setEditId(null);
                                        setEditForm({});
                                        await loadDepartures(selectedOffer);
                                        await refreshOfferList();
                                      } catch (e) {
                                        setError(e?.response?.data?.message || e.message || 'Nie udało się zaktualizować terminu');
                                      } finally { setSaving(false); }
                                    }}>Zapisz</button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const th = { textAlign: 'left', padding: '8px 10px', fontWeight: 600, fontSize: 11, letterSpacing: '.5px', textTransform: 'uppercase' };
const td = { padding: '6px 10px', verticalAlign: 'top' };
