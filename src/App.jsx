import { useState, useEffect, useRef, useCallback } from "react";
import { signInWithGoogle, signOutUser, onAuthChange, loadUserData, saveUserData } from "./firebase.js";
import { MONTHS, AREAS, AREA_COLORS, AREA_ICONS, defaultData, colorForValue } from "./data.js";

// ─── SVG Components ───
function CircularProgress({ value, size = 56, stroke = 5, color = "#00d2ff" }) {
  const r = (size - stroke) / 2, circ = 2 * Math.PI * r;
  const offset = circ - (Math.max(0, Math.min(100, value || 0)) / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.6s cubic-bezier(.4,0,.2,1)" }} />
      <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="central"
        fill="#fff" fontSize={size * 0.24} fontWeight="700"
        style={{ transform: "rotate(90deg)", transformOrigin: "center" }}>
        {value != null ? `${value}%` : "\u2014"}
      </text>
    </svg>
  );
}

function MiniBar({ data, color }) {
  const bw = 100 / MONTHS.length;
  return (
    <svg viewBox="0 0 100 24" style={{ width: "100%", height: 24 }}>
      {MONTHS.map((m, i) => {
        const v = data[m] || 0, h = (v / 100) * 20;
        return <rect key={m} x={i*bw+1} y={22-h} width={bw-2} height={h} rx={1.5} fill={color} opacity={v > 0 ? 0.85 : 0.12} />;
      })}
    </svg>
  );
}

function RadarChart({ values, labels, color, size = 280 }) {
  const n = values.length, cx = size/2, cy = size/2, R = size * 0.38;
  const angle = i => (Math.PI*2*i)/n - Math.PI/2;
  const pt = (i, r) => [cx + r*Math.cos(angle(i)), cy + r*Math.sin(angle(i))];
  const dp = values.map((v, i) => pt(i, (v/100)*R));
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {[0.25,0.5,0.75,1].map(r => <polygon key={r} points={Array.from({length:n},(_,i)=>pt(i,R*r).join(",")).join(" ")} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={0.5}/>)}
      {Array.from({length:n},(_,i)=><line key={i} x1={cx} y1={cy} x2={pt(i,R)[0]} y2={pt(i,R)[1]} stroke="rgba(255,255,255,0.06)" strokeWidth={0.5}/>)}
      <polygon points={dp.map(p=>p.join(",")).join(" ")} fill={color} fillOpacity={0.18} stroke={color} strokeWidth={2} strokeLinejoin="round"/>
      {dp.map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r={3} fill={color}/>)}
      {labels.map((l,i)=>{const[lx,ly]=pt(i,R+18);return <text key={i} x={lx} y={ly} textAnchor="middle" dominantBaseline="central" fill="rgba(255,255,255,0.55)" fontSize={7.5} fontWeight="500">{l}</text>})}
    </svg>
  );
}

// ─── Styles ───
const S = {
  glow: { position: "fixed", top: "-30%", right: "-20%", width: "60vw", height: "60vw", borderRadius: "50%", background: "radial-gradient(circle, rgba(0,210,255,0.04) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 },
  glow2: { position: "fixed", bottom: "-20%", left: "-10%", width: "50vw", height: "50vw", borderRadius: "50%", background: "radial-gradient(circle, rgba(233,69,96,0.03) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 },
  card: { background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 20, marginBottom: 12, backdropFilter: "blur(12px)", transition: "all 0.3s" },
  input: { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 14px", color: "#e8e8f0", fontSize: 14, width: "100%", outline: "none", fontFamily: "inherit", boxSizing: "border-box" },
  textarea: { background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 14px", color: "#e8e8f0", fontSize: 13, width: "100%", outline: "none", resize: "vertical", minHeight: 60, fontFamily: "inherit", boxSizing: "border-box" },
  label: { fontSize: 11, color: "rgba(255,255,255,0.4)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "1px", marginBottom: 6, display: "block" },
  badge: color => ({ display: "inline-block", padding: "3px 10px", borderRadius: 12, fontSize: 10, fontWeight: 700, background: `${color}18`, color }),
};

// ─── Login Screen ───
function LoginScreen({ onSignIn, loading, error }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", position: "relative" }}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet"/>
      <div style={S.glow}/><div style={S.glow2}/>
      <div style={{ position: "relative", zIndex: 1, textAlign: "center", maxWidth: 420, padding: "0 20px", animation: "fadeIn 0.6s ease-out" }}>
        <div style={{ fontSize: 42, fontWeight: 800, background: "linear-gradient(135deg, #00d2ff 0%, #e94560 50%, #f5a623 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: 8 }}>
          Valutazione Mensile
        </div>
        <div style={{ fontSize: 14, color: "rgba(255,255,255,0.35)", letterSpacing: 2, textTransform: "uppercase", marginBottom: 48 }}>
          Febbraio — Dicembre 2026
        </div>
        <div style={{ ...S.card, padding: 32, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Accedi per iniziare</div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", marginBottom: 28, lineHeight: 1.6 }}>
            I tuoi progressi vengono salvati nel cloud.<br/>Accedi da qualsiasi dispositivo.
          </div>
          {error && <div style={{ color: "#e94560", fontSize: 13, marginBottom: 16, padding: "8px 12px", background: "rgba(233,69,96,0.1)", borderRadius: 8 }}>{error}</div>}
          <button onClick={onSignIn} disabled={loading}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, width: "100%", padding: "14px 24px", borderRadius: 14,
              background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", color: "#fff", fontSize: 15, fontWeight: 600,
              cursor: loading ? "wait" : "pointer", fontFamily: "inherit", transition: "all 0.3s" }}>
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            {loading ? "Connessione..." : "Accedi con Google"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main App ───
export default function App() {
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [activeMonth, setActiveMonth] = useState("Febbraio");
  const [view, setView] = useState("dashboard");
  const [editingIdx, setEditingIdx] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const saveTimer = useRef(null);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          const stored = await loadUserData(firebaseUser.uid);
          setData(stored || defaultData());
        } catch (e) {
          console.error("Load error:", e);
          setData(defaultData());
        }
      } else {
        setUser(null);
        setData(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // Close dropdown
  useEffect(() => {
    const handler = e => { if (!e.target.closest(".profile-area")) setDropdownOpen(false); };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  const handleSignIn = async () => {
    setLoading(true);
    setAuthError(null);
    try { await signInWithGoogle(); }
    catch (e) { setAuthError("Errore di accesso: " + e.message); setLoading(false); }
  };

  const handleSignOut = async () => {
    setDropdownOpen(false);
    await signOutUser();
  };

  const persistData = useCallback((newData) => {
    setData(newData);
    if (!user) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      setSaving(true);
      try { await saveUserData(user.uid, newData); }
      catch (e) { console.error("Save error:", e); }
      setSaving(false);
    }, 800);
  }, [user]);

  const updateField = (idx, field, value) => {
    const newData = JSON.parse(JSON.stringify(data));
    const d = newData[activeMonth][idx];
    if (field === "progress") d.progress = value === "" ? null : Math.min(100, Math.max(0, Number(value)));
    else d[field] = value;
    persistData(newData);
  };

  // Loading state
  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet"/>
        <div style={S.glow}/><div style={S.glow2}/>
        <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
          <div style={{ width: 40, height: 40, border: "3px solid rgba(0,210,255,0.2)", borderTopColor: "#00d2ff", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 16px" }}/>
          <div style={{ fontSize: 14, color: "rgba(255,255,255,0.4)" }}>Caricamento...</div>
        </div>
      </div>
    );
  }

  if (!user) return <LoginScreen onSignIn={handleSignIn} loading={loading} error={authError} />;
  if (!data) return null;

  // ─── Helpers ───
  const monthAvg = m => { const v = Object.values(data[m]).filter(d=>d.progress!=null).map(d=>d.progress); return v.length ? Math.round(v.reduce((a,b)=>a+b,0)/v.length) : 0; };
  const objAvgAll = idx => { const v = MONTHS.map(m=>data[m][idx]?.progress).filter(x=>x!=null); return v.length ? Math.round(v.reduce((a,b)=>a+b,0)/v.length) : null; };
  const areaAvgMonth = (an, m) => { const ids = AREAS.map((a,i)=>a.area===an?i:-1).filter(i=>i>=0); const v = ids.map(i=>data[m][i]?.progress).filter(x=>x!=null); return v.length ? Math.round(v.reduce((a,b)=>a+b,0)/v.length) : 0; };
  const fm = MONTHS.filter(m => Object.values(data[m]).some(d=>d.progress!=null));
  const uniqueAreas = [...new Set(AREAS.map(a=>a.area))];
  const initials = user.displayName ? user.displayName.split(/\s+/).map(w=>w[0]).join("").toUpperCase().slice(0,2) : "U";

  const handleExport = () => {
    setDropdownOpen(false);
    const safeName = (user.displayName || "utente").replace(/[^a-zA-Z0-9\u00C0-\u024F\s]/g,"").replace(/\s+/g,"_");
    const blob = new Blob([JSON.stringify({ name: user.displayName, email: user.email, data, exportedAt: new Date().toISOString() }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = `Valutazione_${safeName}_2026.json`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  };

  const handleImport = e => {
    setDropdownOpen(false);
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try { const p = JSON.parse(ev.target.result); if (p.data) persistData(p.data); else alert("File non valido."); }
      catch(err) { alert("Errore: " + err.message); }
    };
    reader.readAsText(file); e.target.value = "";
  };

  // ─── Views ───
  const DashboardView = () => {
    const overallAvg = fm.length ? Math.round(fm.reduce((a,m)=>a+monthAvg(m),0)/fm.length) : 0;
    const bestMonth = fm.length > 0 ? fm.reduce((best,m)=>monthAvg(m)>monthAvg(best)?m:best, fm[0]) : null;
    return (
      <div style={{ animation: "fadeIn 0.4s ease-out" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12, marginBottom: 24 }}>
          <div style={{ ...S.card, textAlign: "center", background: "linear-gradient(135deg, rgba(0,210,255,0.06), rgba(233,69,96,0.04))" }}>
            <div style={S.label}>Media Generale</div>
            <div style={{ marginTop: 12 }}><CircularProgress value={overallAvg} size={80} stroke={6} color="#00d2ff"/></div>
          </div>
          <div style={{ ...S.card, textAlign: "center" }}>
            <div style={S.label}>Mesi Compilati</div>
            <div style={{ fontSize: 42, fontWeight: 800, color: "#f5a623", marginTop: 8 }}>{fm.length}</div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)" }}>di {MONTHS.length}</div>
          </div>
          <div style={{ ...S.card, textAlign: "center" }}>
            <div style={S.label}>Miglior Mese</div>
            {bestMonth ? <><div style={{ fontSize: 20, fontWeight: 800, color: "#00e676", marginTop: 12 }}>{bestMonth}</div><div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)" }}>{monthAvg(bestMonth)}%</div></> : <div style={{ fontSize: 16, color: "rgba(255,255,255,0.2)", marginTop: 16 }}>{"\u2014"}</div>}
          </div>
        </div>
        {fm.length > 0 && <div style={{ ...S.card, display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 24 }}>
          <div style={{ ...S.label, marginBottom: 8 }}>Radar — {activeMonth}</div>
          <RadarChart values={AREAS.map((_,i)=>data[activeMonth][i]?.progress||0)} labels={AREAS.map(a=>a.short)} color="#00d2ff" size={290}/>
        </div>}
        <div style={{ ...S.label, marginBottom: 12 }}>Progressi per Area</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
          {uniqueAreas.map(an => {
            const c = AREA_COLORS[an]; const indices = AREAS.map((a,i)=>a.area===an?i:-1).filter(i=>i>=0);
            const avg = fm.length ? Math.round(fm.reduce((a,m)=>a+areaAvgMonth(an,m),0)/fm.length) : 0;
            return <div key={an} style={{ ...S.card, borderLeft: `3px solid ${c.accent}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <span style={{ fontSize: 18 }}>{AREA_ICONS[an]}</span>
                <div><div style={{ fontSize: 14, fontWeight: 700 }}>{an}</div><div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)" }}>{indices.length} obiettiv{indices.length===1?'o':'i'}</div></div>
                <div style={{ marginLeft: "auto" }}><CircularProgress value={avg} size={44} stroke={4} color={c.accent}/></div>
              </div>
              {indices.map(i => {
                const mv = {}; MONTHS.forEach(m => { mv[m] = data[m][i]?.progress || 0; }); const oa = objAvgAll(i);
                return <div key={i} style={{ marginBottom: 8 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 2 }}>
                    <span style={{ fontSize: 12, color: "rgba(255,255,255,0.6)" }}>{AREAS[i].short}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: colorForValue(oa) }}>{oa!=null?oa+'%':'\u2014'}</span>
                  </div><MiniBar data={mv} color={c.accent}/></div>;
              })}
            </div>;
          })}
        </div>
      </div>
    );
  };

  const MonthView = () => {
    const avg = monthAvg(activeMonth); const md = data[activeMonth];
    const filled = Object.values(md).filter(d=>d.progress!=null).length;
    return (
      <div style={{ animation: "fadeIn 0.4s ease-out" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
          <CircularProgress value={avg} size={64} stroke={5} color={colorForValue(avg)}/>
          <div><div style={{ fontSize: 22, fontWeight: 800 }}>{activeMonth} 2026</div><div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>Media: {avg}% — {filled}/{AREAS.length} compilati</div></div>
        </div>
        {uniqueAreas.map(an => {
          const c = AREA_COLORS[an]; const indices = AREAS.map((a,i)=>a.area===an?i:-1).filter(i=>i>=0);
          return <div key={an} style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: 14 }}>{AREA_ICONS[an]}</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: c.accent, letterSpacing: 0.5 }}>{an.toUpperCase()}</span>
              <div style={{ flex: 1, height: 1, background: `linear-gradient(90deg, ${c.accent}30, transparent)` }}/>
            </div>
            {indices.map(i => {
              const d = md[i]; const isEd = editingIdx === i;
              return <div key={i} onClick={() => !isEd && setEditingIdx(i)}
                style={{ ...S.card, cursor: isEd?"default":"pointer", borderLeft: `3px solid ${d.progress!=null?colorForValue(d.progress):'rgba(255,255,255,0.06)'}`, marginBottom: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <CircularProgress value={d.progress} size={44} stroke={4} color={colorForValue(d.progress)}/>
                  <div style={{ flex: 1 }}><div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{AREAS[i].obj}</div><span style={S.badge(c.accent)}>{AREAS[i].area}</span></div>
                  {isEd && <button onClick={e=>{e.stopPropagation();setEditingIdx(null)}} style={{ background: "rgba(255,255,255,0.08)", border: "none", borderRadius: 8, padding: "6px 14px", color: "#00d2ff", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>Chiudi</button>}
                </div>
                {isEd && <div style={{ marginTop: 16 }} onClick={e=>e.stopPropagation()}>
                  <div style={{ marginBottom: 12 }}><label style={S.label}>Progressi (%)</label><input type="number" min={0} max={100} value={d.progress ?? ""} onChange={e=>updateField(i,"progress",e.target.value)} placeholder="0-100" style={S.input}/></div>
                  <div style={{ marginBottom: 12 }}><label style={S.label}>Cosa è andato bene</label><textarea value={d.good} onChange={e=>updateField(i,"good",e.target.value)} placeholder="Scrivi qui..." style={S.textarea}/></div>
                  <div style={{ marginBottom: 12 }}><label style={S.label}>Cosa posso migliorare</label><textarea value={d.improve} onChange={e=>updateField(i,"improve",e.target.value)} placeholder="Scrivi qui..." style={S.textarea}/></div>
                  <div><label style={S.label}>Cosa ho imparato</label><textarea value={d.learned} onChange={e=>updateField(i,"learned",e.target.value)} placeholder="Scrivi qui..." style={S.textarea}/></div>
                </div>}
                {!isEd && d.good && <div style={{ marginTop: 10, fontSize: 12, color: "rgba(255,255,255,0.45)", lineHeight: 1.5 }}><span style={{ color: "#00e676", fontWeight: 600 }}>+</span> {d.good}</div>}
                {!isEd && d.improve && <div style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", lineHeight: 1.5 }}><span style={{ color: "#f5a623", fontWeight: 600 }}>{"\u2191"}</span> {d.improve}</div>}
              </div>;
            })}
          </div>;
        })}
      </div>
    );
  };

  const AnnualView = () => (
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Riepilogo Annuale 2026</div>
      <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", marginBottom: 24 }}>Media progressi — Febbraio a Dicembre</div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 4px", fontSize: 13 }}>
          <thead><tr>
            <th style={{ textAlign: "left", padding: "8px 12px", color: "rgba(255,255,255,0.35)", fontWeight: 600, fontSize: 11 }}>OBIETTIVO</th>
            {MONTHS.map(m=><th key={m} style={{ padding: "8px 6px", color: "rgba(255,255,255,0.3)", fontWeight: 600, fontSize: 10, textAlign: "center", minWidth: 40 }}>{m.slice(0,3).toUpperCase()}</th>)}
            <th style={{ padding: "8px 12px", color: "rgba(255,255,255,0.35)", fontWeight: 600, fontSize: 11, textAlign: "center" }}>MEDIA</th>
          </tr></thead>
          <tbody>{AREAS.map((a, i) => {
            const avg = objAvgAll(i);
            return <tr key={i} style={{ background: "rgba(255,255,255,0.02)" }}>
              <td style={{ padding: "10px 12px", borderRadius: "8px 0 0 8px", maxWidth: 180 }}>
                <div style={{ fontSize: 12, fontWeight: 500 }}>{a.short}</div>
                <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)" }}>{a.area}</div>
              </td>
              {MONTHS.map(m => { const v = data[m][i]?.progress; return <td key={m} style={{ padding: 6, textAlign: "center" }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto",
                  background: v!=null?`${colorForValue(v)}15`:"rgba(255,255,255,0.02)", color: v!=null?colorForValue(v):"rgba(255,255,255,0.15)", fontSize: 11, fontWeight: 700 }}>
                  {v != null ? v : "\u2014"}</div></td>; })}
              <td style={{ padding: "10px 12px", borderRadius: "0 8px 8px 0", textAlign: "center" }}>
                <div style={{ fontSize: 15, fontWeight: 800, color: avg!=null?colorForValue(avg):"rgba(255,255,255,0.15)" }}>{avg!=null?avg+'%':'\u2014'}</div>
              </td>
            </tr>; })}</tbody>
        </table>
      </div>
    </div>
  );

  // ─── Render ───
  return (
    <div>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet"/>
      <div style={S.glow}/><div style={S.glow2}/>

      {/* Profile */}
      <div className="profile-area" style={{ position: "fixed", top: 16, right: 20, zIndex: 50, display: "flex", alignItems: "center", gap: 10 }}>
        {saving && <div style={{ fontSize: 11, color: "rgba(0,210,255,0.6)", fontWeight: 600 }}>Salvataggio...</div>}
        <div onClick={() => setDropdownOpen(!dropdownOpen)}
          style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 28, padding: "6px 16px 6px 8px", cursor: "pointer", backdropFilter: "blur(12px)" }}>
          {user.photoURL ? <img src={user.photoURL} alt="" style={{ width: 30, height: 30, borderRadius: "50%" }} referrerPolicy="no-referrer"/> :
            <div style={{ width: 30, height: 30, borderRadius: "50%", background: "linear-gradient(135deg, #00d2ff, #7b68ee)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: "#fff" }}>{initials}</div>}
          <span style={{ fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.75)", maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.displayName || user.email}</span>
        </div>
        {dropdownOpen && <div style={{ position: "absolute", top: 46, right: 0, background: "rgba(18,18,30,0.96)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 14, padding: 6, minWidth: 210, backdropFilter: "blur(20px)", boxShadow: "0 12px 40px rgba(0,0,0,0.5)" }}>
          {[{icon:"\u2193",label:"Salva backup",action:handleExport},{icon:"\u2191",label:"Importa backup",action:()=>document.getElementById("importHidden").click()},{icon:"\u2192",label:"Esci",action:handleSignOut}].map((item,idx)=>
            <button key={idx} onClick={item.action} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", background: "none", border: "none", borderRadius: 10, padding: "10px 14px", color: "rgba(255,255,255,0.7)", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit", textAlign: "left" }}>
              <span style={{ fontSize: 16, width: 20, textAlign: "center" }}>{item.icon}</span>{item.label}</button>)}
        </div>}
      </div>
      <input type="file" id="importHidden" accept=".json" style={{ display: "none" }} onChange={handleImport}/>

      <div style={{ position: "relative", zIndex: 1, maxWidth: 960, margin: "0 auto", padding: "20px 16px 40px" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5, background: "linear-gradient(135deg, #00d2ff 0%, #e94560 50%, #f5a623 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: 4 }}>Valutazione Mensile</div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.35)", letterSpacing: 2, textTransform: "uppercase" }}>Febbraio — Dicembre 2026</div>
        </div>
        <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 24, flexWrap: "wrap" }}>
          {[["dashboard","Dashboard"],["month","Mese"],["annual","Annuale"]].map(([v,l])=>
            <button key={v} onClick={()=>{setView(v);setEditingIdx(null)}} style={{ padding: "8px 18px", borderRadius: 24,
              border: `1px solid ${view===v?"rgba(0,210,255,0.5)":"rgba(255,255,255,0.08)"}`,
              background: view===v?"rgba(0,210,255,0.12)":"rgba(255,255,255,0.03)", color: view===v?"#00d2ff":"rgba(255,255,255,0.5)",
              fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>{l}</button>)}
        </div>
        {view !== "annual" && <div style={{ display: "flex", gap: 4, overflowX: "auto", paddingBottom: 8, marginBottom: 24, justifyContent: "center", flexWrap: "wrap" }}>
          {MONTHS.map(m => {
            const hasData = fm.includes(m);
            return <button key={m} onClick={()=>{setActiveMonth(m);setEditingIdx(null)}} style={{ padding: "6px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
              background: activeMonth===m?"rgba(0,210,255,0.15)":hasData?"rgba(255,255,255,0.05)":"rgba(255,255,255,0.02)",
              border: `1px solid ${activeMonth===m?"rgba(0,210,255,0.4)":hasData?"rgba(255,255,255,0.1)":"rgba(255,255,255,0.04)"}`,
              color: activeMonth===m?"#00d2ff":hasData?"rgba(255,255,255,0.7)":"rgba(255,255,255,0.25)", whiteSpace: "nowrap" }}>{m.slice(0,3)}</button>;
          })}
        </div>}
        {view === "dashboard" && <DashboardView/>}
        {view === "month" && <MonthView/>}
        {view === "annual" && <AnnualView/>}
      </div>
    </div>
  );
}
