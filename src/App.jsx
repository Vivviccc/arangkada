import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Plus, Check, X, Trash2, Download, Upload, ChevronRight, Edit2 } from 'lucide-react';

const PRESETS = {
  scooter: {
    label: 'Scooter / Matic',
    desc: 'CVT belt, gear oil, rollers',
    items: [
      { id: 'oil', name: 'Engine Oil', interval: 2000, lastServiceOdo: 0, icon: '💧' },
      { id: 'gear', name: 'Gear Oil', interval: 6000, lastServiceOdo: 0, icon: '⚙️' },
      { id: 'belt', name: 'CVT Belt', interval: 20000, lastServiceOdo: 0, icon: '🔄' },
      { id: 'rollers', name: 'CVT Rollers', interval: 12000, lastServiceOdo: 0, icon: '⭕' },
      { id: 'brakes', name: 'Brake Pads', interval: 8000, lastServiceOdo: 0, icon: '🛑' },
      { id: 'spark', name: 'Spark Plug', interval: 10000, lastServiceOdo: 0, icon: '⚡' },
      { id: 'air', name: 'Air Filter', interval: 10000, lastServiceOdo: 0, icon: '💨' },
      { id: 'tires', name: 'Tires', interval: 15000, lastServiceOdo: 0, icon: '🛞' },
    ],
  },
  manual: {
    label: 'Manual / Chain',
    desc: 'Chain lube, tension, coolant',
    items: [
      { id: 'oil', name: 'Engine Oil', interval: 2500, lastServiceOdo: 0, icon: '💧' },
      { id: 'chain', name: 'Chain Lube', interval: 500, lastServiceOdo: 0, icon: '🔗' },
      { id: 'tension', name: 'Chain Tension', interval: 1000, lastServiceOdo: 0, icon: '🔧' },
      { id: 'brakes', name: 'Brake Pads', interval: 8000, lastServiceOdo: 0, icon: '🛑' },
      { id: 'spark', name: 'Spark Plug', interval: 12000, lastServiceOdo: 0, icon: '⚡' },
      { id: 'air', name: 'Air Filter', interval: 12000, lastServiceOdo: 0, icon: '💨' },
      { id: 'tires', name: 'Tires', interval: 18000, lastServiceOdo: 0, icon: '🛞' },
      { id: 'coolant', name: 'Coolant', interval: 20000, lastServiceOdo: 0, icon: '🌡️' },
    ],
  },
};

const load = (k, fb) => { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : fb; } catch { return fb; } };

export default function App() {
  const [tab, setTab] = useState('status');
  const [profile, setProfile] = useState(() => load('mt_p', null));
  const [items, setItems] = useState(() => load('mt_i', PRESETS.scooter.items));
  const [history, setHistory] = useState(() => load('mt_h', []));
  const [setup, setSetup] = useState(!profile);
  const [setupStep, setSetupStep] = useState(0);
  const [sd, setSd] = useState({ name: 'Honda', model: 'Click 160', year: '2024', odometer: 0, dailyAvg: 30, unit: 'km', currency: '₱' });
  const [sp, setSp] = useState('scooter');

  const [mOdo, setMOdo] = useState(false);
  const [tmpOdo, setTmpOdo] = useState(0);
  const [mSvc, setMSvc] = useState(null);
  const [cost, setCost] = useState('');
  const [notes, setNotes] = useState('');
  const [customSvcOdo, setCustomSvcOdo] = useState('');
  const [mAdd, setMAdd] = useState(false);
  const [nc, setNc] = useState({ name: '', interval: '', lastServiceOdo: '', icon: '🔩' });

  // Edit state for items
  const [mEdit, setMEdit] = useState(null);

  const [toasts, setToasts] = useState([]);
  const fRef = useRef(null);

  useEffect(() => { if (profile) localStorage.setItem('mt_p', JSON.stringify(profile)); }, [profile]);
  useEffect(() => { localStorage.setItem('mt_i', JSON.stringify(items)); }, [items]);
  useEffect(() => { localStorage.setItem('mt_h', JSON.stringify(history)); }, [history]);

  const toast = (m, t = 'ok') => { const id = Date.now(); setToasts(p => [...p, { id, m, t }]); setTimeout(() => setToasts(p => p.filter(x => x.id !== id)), 2800); };

  const calc = useMemo(() => {
    if (!profile) return [];
    return items.map(it => {
      const used = Math.max(0, profile.odometer - it.lastServiceOdo);
      const left = it.interval - used;
      const pct = Math.max(0, Math.min(100, Math.round((left / it.interval) * 100)));
      const days = profile.dailyAvg > 0 ? Math.max(0, Math.ceil(left / profile.dailyAvg)) : 999;
      let st = 'good'; if (pct <= 0) st = 'crit'; else if (pct < 30) st = 'warn';
      return { ...it, used, left, pct, days, st };
    });
  }, [items, profile]);

  const totalSpent = useMemo(() => history.reduce((s, l) => s + Number(l.cost || 0), 0), [history]);

  // ── Setup ───────────────────────────────
  if (setup) {
    return (
      <div className="setup">
        <div className="setup-inner">
          <div className="setup-brand">
            <h1>Kada</h1>
            <p>Know when your bike needs you.</p>
          </div>
          <div className="setup-card">
            {setupStep === 0 ? (
              <div className="enter">
                <h2>What do you ride?</h2>
                <div className="field-row">
                  <div className="field"><label>Brand</label><input className="input" value={sd.name} onChange={e => setSd(d => ({ ...d, name: e.target.value }))} placeholder="Honda" /></div>
                  <div className="field"><label>Model</label><input className="input" value={sd.model} onChange={e => setSd(d => ({ ...d, model: e.target.value }))} placeholder="Click 160" /></div>
                </div>
                <div className="field-row">
                  <div className="field"><label>Year</label><input className="input" value={sd.year} onChange={e => setSd(d => ({ ...d, year: e.target.value }))} /></div>
                  <div className="field"><label>Current Odometer</label><input type="number" className="input" value={sd.odometer} onChange={e => setSd(d => ({ ...d, odometer: e.target.value }))} placeholder="0" /></div>
                </div>
                <div className="field-row">
                  <div className="field"><label>Daily ride avg ({sd.unit})</label><input type="number" className="input" value={sd.dailyAvg} onChange={e => setSd(d => ({ ...d, dailyAvg: e.target.value }))} /></div>
                  <div className="field"><label>Unit</label>
                    <select className="input select" value={sd.unit} onChange={e => setSd(d => ({ ...d, unit: e.target.value }))}>
                      <option value="km">Kilometers</option><option value="mi">Miles</option>
                    </select>
                  </div>
                </div>
                <div className="field">
                  <label>Preferred Currency</label>
                  <input className="input" value={sd.currency} onChange={e => setSd(d => ({ ...d, currency: e.target.value }))} placeholder="₱, $, €, etc." />
                </div>
                <button className="btn btn-primary btn-full" onClick={() => setSetupStep(1)}>Continue <ChevronRight size={14} /></button>
              </div>
            ) : (
              <div className="enter">
                <h2>Bike type</h2>
                <p style={{ color: 'var(--muted)', fontSize: '0.8rem', marginBottom: '16px' }}>Sets up the right maintenance items.</p>
                <div className="preset-grid">
                  {Object.entries(PRESETS).map(([k, v]) => (
                    <div key={k} className={`preset-btn ${sp === k ? 'on' : ''}`} onClick={() => setSp(k)} style={sp === k ? { borderColor: 'var(--accent)', background: 'var(--accent-bg)' } : {}}>
                      <h5>{v.label}</h5><p>{v.desc}</p>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '18px' }}>
                  <button className="btn btn-ghost btn-full" onClick={() => setSetupStep(0)}>Back</button>
                  <button className="btn btn-primary btn-full" onClick={() => {
                    const p = { ...sd, odometer: Number(sd.odometer), dailyAvg: Number(sd.dailyAvg) };
                    setProfile(p);
                    setItems(PRESETS[sp].items.map(i => ({ ...i, lastServiceOdo: p.odometer })));
                    setSetup(false);
                    toast('Ready to ride 🏍️');
                  }}><Check size={14} /> Start</button>
                </div>
              </div>
            )}
          </div>
          <p className="setup-footer">All data stays on your device.</p>
        </div>
      </div>
    );
  }

  const currencySymbol = profile?.currency || '₱';

  // ── Main ────────────────────────────────
  return (
    <div className="app">
      <div className="toasts">
        {toasts.map(t => <div key={t.id} className="toast-msg"><Check size={13} /> {t.m}</div>)}
      </div>

      <div className="topbar">
        <span className="brand">Kada</span>
        <div className="tabs">
          {['status', 'garage', 'settings'].map(t => (
            <button key={t} className={`tab ${tab === t ? 'on' : ''}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="bike-header">
        <div>
          <div className="bike-label">My bike</div>
          <div className="bike-title">{profile.year} {profile.name} {profile.model}</div>
        </div>
        <div className="odo-block">
          <div className="odo-val">{profile.odometer.toLocaleString()}<span className="odo-unit">{profile.unit}</span></div>
          <button className="odo-btn" onClick={() => { setTmpOdo(profile.odometer); setMOdo(true); }}>Update odometer →</button>
        </div>
      </div>

      {/* ── Status ─────────────── */}
      {tab === 'status' && (
        <div className="enter">
          <div className="sec-label">Components</div>
          <div className="list">
            {calc.map(c => (
              <div className="item" key={c.id}>
                <div>
                  <div className="item-top">
                    <div className="item-icon">{c.icon}</div>
                    <div className="item-name">{c.name}</div>
                  </div>
                  <div className="item-body">
                    <div className="item-status-row">
                      <div className={`item-pct ${c.st}`}>{c.pct}%</div>
                      <div className={`item-status ${c.st}`}>{c.st === 'crit' ? 'overdue' : c.st === 'warn' ? 'soon' : 'good'}</div>
                    </div>
                    <div className="bar-wrap">
                      <div className={`bar-fill ${c.st}`} style={{ width: `${c.pct}%` }} />
                    </div>
                    <div className="item-sub">
                      {c.left > 0
                        ? `${c.left.toLocaleString()} ${profile.unit} left · ~${c.days}d`
                        : `Overdue by ${Math.abs(c.left).toLocaleString()} ${profile.unit}`
                      }
                    </div>
                  </div>
                </div>
                {c.st !== 'good' && (
                  <button className="item-action" onClick={() => { setMSvc(c); setCost(''); setNotes(''); setCustomSvcOdo(profile.odometer); }}>
                    Mark done
                  </button>
                )}
              </div>
            ))}
          </div>

          {history.length > 0 && (
            <>
              <div className="sec-label">Recent services</div>
              {history.slice(0, 5).map(l => (
                <div className="history-item" key={l.id}>
                  <div className="history-left">
                    <h4>{l.item}</h4>
                    <p>{l.notes || `@ ${Number(l.odo).toLocaleString()} ${profile.unit}`}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div className="history-right">
                      {l.cost > 0 && <div className="history-cost">{currencySymbol}{Number(l.cost).toLocaleString()}</div>}
                      <div className="history-date">{l.date}</div>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {/* ── Garage ─────────────── */}
      {tab === 'garage' && (
        <div className="enter">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div className="sec-label" style={{ marginBottom: 0 }}>Tracked components</div>
            <button className="btn btn-ghost btn-sm" onClick={() => setMAdd(true)}><Plus size={13} /> Add</button>
          </div>
          {calc.map(c => (
            <div className="comp-row" key={c.id}>
              <div>
                <div className="comp-name">{c.icon} {c.name}</div>
                <div className="comp-detail">Every {c.interval.toLocaleString()} {profile.unit} · {c.pct}% health · last @ {c.lastServiceOdo.toLocaleString()}</div>
              </div>
              <div className="comp-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => { setMSvc(c); setCost(''); setNotes(''); setCustomSvcOdo(profile.odometer); }}><Check size={12} /> Service</button>
                <button className="btn btn-ghost btn-sm" onClick={() => setMEdit(c)}><Edit2 size={12} /></button>
                <button className="btn btn-ghost btn-sm" style={{ color: 'var(--red)' }} onClick={() => { if (confirm(`Remove ${c.name}?`)) { setItems(p => p.filter(i => i.id !== c.id)); toast(`Removed ${c.name}`); } }}><Trash2 size={12} /></button>
              </div>
            </div>
          ))}

          <div className="sec-label" style={{ marginTop: '40px' }}>Service history</div>
          {history.length === 0 ? (
            <div className="empty"><p>No records yet.</p></div>
          ) : history.map(l => (
            <div className="history-item" key={l.id}>
              <div className="history-left">
                <h4>{l.item}</h4>
                <p>{l.date} · {Number(l.odo).toLocaleString()} {profile.unit}{l.notes ? ` · ${l.notes}` : ''}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {l.cost > 0 && <span className="history-cost">{currencySymbol}{Number(l.cost).toLocaleString()}</span>}
                <button className="history-del" onClick={() => { setHistory(p => p.filter(h => h.id !== l.id)); toast('Removed'); }}><Trash2 size={12} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Settings ───────────── */}
      {tab === 'settings' && (
        <div className="enter">
          <div className="settings-section">
            <div className="sec-label">Motorcycle</div>
            <form onSubmit={e => { e.preventDefault(); toast('Saved'); }}>
              <div className="field-row">
                <div className="field"><label>Brand</label><input className="input" value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} /></div>
                <div className="field"><label>Model</label><input className="input" value={profile.model} onChange={e => setProfile(p => ({ ...p, model: e.target.value }))} /></div>
              </div>
              <div className="field-row">
                <div className="field"><label>Year</label><input className="input" value={profile.year} onChange={e => setProfile(p => ({ ...p, year: e.target.value }))} /></div>
                <div className="field"><label>Daily avg ({profile.unit})</label><input type="number" className="input" value={profile.dailyAvg} onChange={e => setProfile(p => ({ ...p, dailyAvg: Number(e.target.value) }))} /></div>
              </div>
              <div className="field-row">
                <div className="field"><label>Unit</label>
                  <select className="input select" value={profile.unit} onChange={e => setProfile(p => ({ ...p, unit: e.target.value }))}>
                    <option value="km">Kilometers</option><option value="mi">Miles</option>
                  </select>
                </div>
                <div className="field"><label>Preferred Currency</label>
                  <input className="input" value={profile.currency || '₱'} onChange={e => setProfile(p => ({ ...p, currency: e.target.value }))} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-full">Save</button>
            </form>
          </div>

          <div className="settings-section">
            <div className="sec-label">Presets</div>
            <div className="preset-grid">
              {Object.entries(PRESETS).map(([k, v]) => (
                <div key={k} className="preset-btn" onClick={() => { if (confirm(`Apply ${v.label}?`)) { setItems(PRESETS[k].items.map(i => ({ ...i, lastServiceOdo: profile.odometer }))); toast(`Applied ${v.label}`); } }}>
                  <h5>{v.label}</h5><p>{v.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="settings-section">
            <div className="sec-label">Data</div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
              <button className="btn btn-ghost btn-full" onClick={() => {
                const b = new Blob([JSON.stringify({ profile, items, history }, null, 2)], { type: 'application/json' });
                const a = document.createElement('a'); a.href = URL.createObjectURL(b);
                a.download = `mototrack_${new Date().toISOString().split('T')[0]}.json`; a.click(); toast('Exported');
              }}><Download size={13} /> Export</button>
              <button className="btn btn-ghost btn-full" onClick={() => fRef.current.click()}><Upload size={13} /> Import</button>
              <input type="file" ref={fRef} style={{ display: 'none' }} accept=".json" onChange={e => {
                const f = e.target.files[0]; if (!f) return;
                const r = new FileReader();
                r.onload = ev => { try { const d = JSON.parse(ev.target.result); if (d.profile) setProfile(d.profile); if (d.items) setItems(d.items); if (d.history) setHistory(d.history); toast('Restored'); } catch { toast('Invalid file', 'err'); } };
                r.readAsText(f); e.target.value = '';
              }} />
            </div>
            <button className="btn btn-danger btn-full" onClick={() => { if (confirm('Erase everything?')) { localStorage.clear(); location.reload(); } }}><Trash2 size={13} /> Erase all data</button>
          </div>
        </div>
      )}

      <footer>mototrack · data stored locally on your device</footer>

      {/* ── Modals ─────────────── */}
      {mOdo && (
        <div className="overlay" onClick={() => setMOdo(false)}>
          <div className="dialog" onClick={e => e.stopPropagation()}>
            <div className="dialog-head"><h3>Update odometer</h3><button className="dialog-x" onClick={() => setMOdo(false)}><X size={16} /></button></div>
            <form onSubmit={e => { e.preventDefault(); const v = Number(tmpOdo); if (v < profile.odometer) { toast("Can't go lower", 'err'); return; } setProfile(p => ({ ...p, odometer: v })); setMOdo(false); toast(`Updated to ${v.toLocaleString()} ${profile.unit}`); }}>
              <div className="field"><label>New mileage ({profile.unit})</label><input type="number" className="input" value={tmpOdo} onChange={e => setTmpOdo(e.target.value)} min={profile.odometer} required autoFocus /></div>
              <div className="dialog-hint">Current: {profile.odometer.toLocaleString()} {profile.unit}</div>
              <div className="dialog-btns"><button type="button" className="btn btn-ghost btn-full" onClick={() => setMOdo(false)}>Cancel</button><button type="submit" className="btn btn-primary btn-full">Save</button></div>
            </form>
          </div>
        </div>
      )}

      {mSvc && (
        <div className="overlay" onClick={() => setMSvc(null)}>
          <div className="dialog" onClick={e => e.stopPropagation()}>
            <div className="dialog-head"><h3>{mSvc.name}</h3><button className="dialog-x" onClick={() => setMSvc(null)}><X size={16} /></button></div>
            <div className="dialog-ctx">Reset wear to 100% at customizable odometer log:</div>
            <form onSubmit={e => { e.preventDefault(); const finalOdo = Number(customSvcOdo || profile.odometer); setItems(p => p.map(i => i.id === mSvc.id ? { ...i, lastServiceOdo: finalOdo } : i)); setHistory(p => [{ id: `h${Date.now()}`, date: new Date().toISOString().split('T')[0], item: mSvc.name, odo: finalOdo, cost: Number(cost || 0), notes }, ...p]); toast(`${mSvc.name} done ✓`); setMSvc(null); setCost(''); setNotes(''); }}>
              <div className="field"><label>Service Odometer ({profile.unit})</label><input type="number" className="input" value={customSvcOdo} onChange={e => setCustomSvcOdo(e.target.value)} min="0" required /></div>
              <div className="field"><label>Cost (optional)</label><input type="number" className="input" placeholder={currencySymbol} value={cost} onChange={e => setCost(e.target.value)} /></div>
              <div className="field"><label>Notes (optional)</label><input className="input" placeholder="e.g. Shell Advance 10W-40" value={notes} onChange={e => setNotes(e.target.value)} /></div>
              <div className="dialog-btns"><button type="button" className="btn btn-ghost btn-full" onClick={() => setMSvc(null)}>Cancel</button><button type="submit" className="btn btn-primary btn-full"><Check size={13} /> Done</button></div>
            </form>
          </div>
        </div>
      )}

      {mAdd && (
        <div className="overlay" onClick={() => setMAdd(false)}>
          <div className="dialog" onClick={e => e.stopPropagation()}>
            <div className="dialog-head"><h3>Track component</h3><button className="dialog-x" onClick={() => setMAdd(false)}><X size={16} /></button></div>
            <form onSubmit={e => { e.preventDefault(); setItems(p => [...p, { id: `c${Date.now()}`, name: nc.name, interval: Number(nc.interval), lastServiceOdo: Number(nc.lastServiceOdo || profile.odometer), icon: nc.icon }]); toast(`Tracking ${nc.name}`); setMAdd(false); setNc({ name: '', interval: '', lastServiceOdo: '', icon: '🔩' }); }}>
              <div className="field"><label>Name</label><input className="input" placeholder="e.g. Battery" value={nc.name} onChange={e => setNc(p => ({ ...p, name: e.target.value }))} required autoFocus /></div>
              <div className="field"><label>Interval ({profile.unit})</label><input type="number" className="input" placeholder="e.g. 5000" value={nc.interval} onChange={e => setNc(p => ({ ...p, interval: e.target.value }))} required /></div>
              <div className="field"><label>Last serviced at ({profile.unit})</label><input type="number" className="input" placeholder={`Default: ${profile.odometer}`} value={nc.lastServiceOdo} onChange={e => setNc(p => ({ ...p, lastServiceOdo: e.target.value }))} /></div>
              <div className="field"><label>Icon</label>
                <select className="input select" value={nc.icon} onChange={e => setNc(p => ({ ...p, icon: e.target.value }))}>
                  {['💧', '⚙️', '🔄', '⭕', '🛑', '⚡', '💨', '🛞', '🔗', '🔧', '🌡️', '🔩'].map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>
              <div className="dialog-btns"><button type="button" className="btn btn-ghost btn-full" onClick={() => setMAdd(false)}>Cancel</button><button type="submit" className="btn btn-primary btn-full"><Plus size={13} /> Add</button></div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Component Modal */}
      {mEdit && (
        <div className="overlay" onClick={() => setMEdit(null)}>
          <div className="dialog" onClick={e => e.stopPropagation()}>
            <div className="dialog-head"><h3>Edit component</h3><button className="dialog-x" onClick={() => setMEdit(null)}><X size={16} /></button></div>
            <form onSubmit={e => {
              e.preventDefault();
              setItems(p => p.map(i => i.id === mEdit.id ? { ...i, name: mEdit.name, interval: Number(mEdit.interval), lastServiceOdo: Number(mEdit.lastServiceOdo), icon: mEdit.icon } : i));
              toast(`Updated ${mEdit.name}`);
              setMEdit(null);
            }}>
              <div className="field"><label>Name</label><input className="input" value={mEdit.name} onChange={e => setMEdit(p => ({ ...p, name: e.target.value }))} required autoFocus /></div>
              <div className="field"><label>Interval ({profile.unit})</label><input type="number" className="input" value={mEdit.interval} onChange={e => setMEdit(p => ({ ...p, interval: e.target.value }))} required /></div>
              <div className="field"><label>Last serviced at ({profile.unit})</label><input type="number" className="input" value={mEdit.lastServiceOdo} onChange={e => setMEdit(p => ({ ...p, lastServiceOdo: e.target.value }))} required /></div>
              <div className="field"><label>Icon</label>
                <select className="input select" value={mEdit.icon} onChange={e => setMEdit(p => ({ ...p, icon: e.target.value }))}>
                  {['💧', '⚙️', '🔄', '⭕', '🛑', '⚡', '💨', '🛞', '🔗', '🔧', '🌡️', '🔩'].map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>
              <div className="dialog-btns"><button type="button" className="btn btn-ghost btn-full" onClick={() => setMEdit(null)}>Cancel</button><button type="submit" className="btn btn-primary btn-full"><Check size={13} /> Save</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
