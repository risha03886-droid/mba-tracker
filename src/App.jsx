import { useState } from "react";

const STATUSES = ["Not Started", "Applied", "Interviewing", "Accepted", "Rejected"];

const STATUS_COLORS = {
  "Not Started": { bg: "#1e1e2e", border: "#3d3d5c", badge: "#3d3d5c", text: "#a0a0c0" },
  "Applied":     { bg: "#0f2340", border: "#1a4a8a", badge: "#1a4a8a", text: "#60a5fa" },
  "Interviewing":{ bg: "#2d1f00", border: "#7c4d00", badge: "#d97706", text: "#fbbf24" },
  "Accepted":    { bg: "#0d2818", border: "#166534", badge: "#16a34a", text: "#4ade80" },
  "Rejected":    { bg: "#2d0f0f", border: "#7c1d1d", badge: "#991b1b", text: "#f87171" },
};

const STATUS_ICONS = {
  "Not Started": "○",
  "Applied":     "◈",
  "Interviewing":"◎",
  "Accepted":    "✦",
  "Rejected":    "✕",
};

const KOREAN_MBAS = [
  { name: "SKK GSB",        university: "Sungkyunkwan University",  website: "https://gsb.skku.edu" },
  { name: "SNU GSMBA",      university: "Seoul National University", website: "https://gsmba.snu.ac.kr" },
  { name: "Yonsei GSIS",    university: "Yonsei University",         website: "https://gsis.yonsei.ac.kr" },
  { name: "Korea Univ. GMBA", university: "Korea University",        website: "https://biz.korea.ac.kr" },
  { name: "KAIST MBA",      university: "KAIST College of Business", website: "https://mba.kaist.ac.kr" },
  { name: "Sogang GSB",     university: "Sogang University",         website: "https://gsb.sogang.ac.kr" },
];

const DOCS = [
  "Transcripts",
  "GMAT/GRE Score",
  "TOEFL/IELTS Score",
  "Resume/CV",
  "Statement of Purpose",
  "Letters of Recommendation",
  "Passport Copy",
  "Application Fee",
];

const emptyForm = {
  name: "", university: "", website: "", status: "Not Started",
  applicationDeadline: "", interviewDate: "", resultDate: "", notes: "", docs: {},
};

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const diff = new Date(dateStr) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function DateBadge({ label, date }) {
  if (!date) return null;
  const days = daysUntil(date);
  const formatted = new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const urgent = days !== null && days >= 0 && days <= 14;
  const past = days !== null && days < 0;
  return (
    <div style={{ marginBottom: 6 }}>
      <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: "#666", fontFamily: "monospace" }}>{label}</span>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
        <span style={{ fontSize: 12, color: past ? "#f87171" : urgent ? "#fbbf24" : "#ccc", fontFamily: "monospace" }}>{formatted}</span>
        {days !== null && !past && (
          <span style={{ fontSize: 10, padding: "1px 6px", borderRadius: 20, background: urgent ? "#7c2d12" : "#1e293b", color: urgent ? "#fbbf24" : "#94a3b8", fontFamily: "monospace" }}>
            {days === 0 ? "Today!" : `${days}d`}
          </span>
        )}
        {past && <span style={{ fontSize: 10, color: "#f87171", fontFamily: "monospace" }}>passed</span>}
      </div>
    </div>
  );
}

function DocsProgress({ docs }) {
  const total = DOCS.length;
  const done = DOCS.filter(d => docs[d]).length;
  const pct = Math.round((done / total) * 100);
  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 10, color: "#666", textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "monospace" }}>Docs</span>
        <span style={{ fontSize: 10, color: pct === 100 ? "#4ade80" : "#888", fontFamily: "monospace" }}>{done}/{total}</span>
      </div>
      <div style={{ height: 3, background: "#2a2a3e", borderRadius: 2, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: pct === 100 ? "#4ade80" : "#6366f1", borderRadius: 2, transition: "width 0.4s ease" }} />
      </div>
    </div>
  );
}

function Card({ app, onEdit, onDelete, onStatusChange }) {
  const colors = STATUS_COLORS[app.status];
  const nextStatus = STATUSES[STATUSES.indexOf(app.status) + 1];
  const deadline = app.applicationDeadline ? daysUntil(app.applicationDeadline) : null;
  const isUrgent = deadline !== null && deadline >= 0 && deadline <= 7;

  return (
    <div style={{
      background: colors.bg, border: `1px solid ${isUrgent ? "#d97706" : colors.border}`,
      borderRadius: 12, padding: "14px 16px", marginBottom: 10,
      boxShadow: isUrgent ? "0 0 0 1px #d9770640" : "none", position: "relative",
      transition: "transform 0.15s",
    }}
      onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
      onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
    >
      {isUrgent && (
        <div style={{ position: "absolute", top: 10, right: 10, fontSize: 10, color: "#fbbf24", fontFamily: "monospace", background: "#7c2d12", padding: "2px 6px", borderRadius: 20 }}>
          ⚡ URGENT
        </div>
      )}
      <div style={{ marginBottom: 8 }}>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 15, color: "#f0f0f0", fontWeight: 600, marginBottom: 2, paddingRight: isUrgent ? 70 : 0 }}>{app.name}</div>
        <div style={{ fontSize: 11, color: "#666", fontFamily: "monospace" }}>{app.university}</div>
        {app.website && (
          <a href={app.website} target="_blank" rel="noreferrer" style={{ fontSize: 10, color: "#6366f1", fontFamily: "monospace", textDecoration: "none" }}>
            ↗ website
          </a>
        )}
      </div>

      <DateBadge label="Deadline" date={app.applicationDeadline} />
      <DateBadge label="Interview" date={app.interviewDate} />
      <DateBadge label="Result" date={app.resultDate} />
      <DocsProgress docs={app.docs || {}} />

      {app.notes && (
        <div style={{ marginTop: 8, fontSize: 11, color: "#888", fontStyle: "italic", borderTop: "1px solid #2a2a3a", paddingTop: 8, lineHeight: 1.5 }}>
          {app.notes.length > 80 ? app.notes.slice(0, 80) + "…" : app.notes}
        </div>
      )}

      <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
        {nextStatus && nextStatus !== "Rejected" && (
          <button onClick={() => onStatusChange(app.id, nextStatus)} style={{
            flex: 1, fontSize: 10, padding: "5px 8px", borderRadius: 6,
            background: "#1e293b", border: "1px solid #334155", color: "#94a3b8",
            cursor: "pointer", fontFamily: "monospace", transition: "all 0.15s"
          }}
            onMouseEnter={e => { e.target.style.background = "#334155"; e.target.style.color = "#f0f0f0"; }}
            onMouseLeave={e => { e.target.style.background = "#1e293b"; e.target.style.color = "#94a3b8"; }}
          >→ {nextStatus}</button>
        )}
        <button onClick={() => onEdit(app)} style={{ fontSize: 10, padding: "5px 10px", borderRadius: 6, background: "transparent", border: "1px solid #2a2a3e", color: "#666", cursor: "pointer", fontFamily: "monospace" }}>Edit</button>
        <button onClick={() => onDelete(app.id)} style={{ fontSize: 10, padding: "5px 10px", borderRadius: 6, background: "transparent", border: "1px solid #3d1515", color: "#7c1d1d", cursor: "pointer", fontFamily: "monospace" }}>✕</button>
      </div>
    </div>
  );
}

const labelStyle = { display: "block", fontSize: 10, color: "#666", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 5, fontFamily: "monospace" };
const inputStyle = { width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #2a2a3e", background: "#0a0a14", color: "#e0e0e0", fontSize: 13, fontFamily: "monospace", outline: "none", boxSizing: "border-box" };

function Modal({ form, setForm, onSave, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: "#0f0f1a", border: "1px solid #2a2a3e", borderRadius: 16, padding: 28, width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto" }}>
        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: "#f0f0f0", marginBottom: 20, fontWeight: 700 }}>
          {form.id ? "Edit Application" : "Add University"}
        </div>
        <div style={{ display: "grid", gap: 12 }}>
          <div>
            <label style={labelStyle}>Quick Fill (Korean MBA)</label>
            <select onChange={e => {
              const u = KOREAN_MBAS.find(k => k.name === e.target.value);
              if (u) setForm(f => ({ ...f, name: u.name, university: u.university, website: u.website }));
            }} style={inputStyle} defaultValue="">
              <option value="" disabled>Select a known university…</option>
              {KOREAN_MBAS.map(u => <option key={u.name} value={u.name}>{u.name} — {u.university}</option>)}
            </select>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={labelStyle}>Program Name *</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. SKK GSB" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>University *</label>
              <input value={form.university} onChange={e => setForm(f => ({ ...f, university: e.target.value }))} placeholder="Full university name" style={inputStyle} />
            </div>
          </div>
          <div>
            <label style={labelStyle}>Website URL</label>
            <input value={form.website} onChange={e => setForm(f => ({ ...f, website: e.target.value }))} placeholder="https://…" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Status</label>
            <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} style={inputStyle}>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            <div>
              <label style={labelStyle}>App Deadline</label>
              <input type="date" value={form.applicationDeadline} onChange={e => setForm(f => ({ ...f, applicationDeadline: e.target.value }))} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Interview Date</label>
              <input type="date" value={form.interviewDate} onChange={e => setForm(f => ({ ...f, interviewDate: e.target.value }))} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Result Date</label>
              <input type="date" value={form.resultDate} onChange={e => setForm(f => ({ ...f, resultDate: e.target.value }))} style={inputStyle} />
            </div>
          </div>
          <div>
            <label style={labelStyle}>Documents Checklist</label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {DOCS.map(doc => (
                <label key={doc} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 12, color: form.docs?.[doc] ? "#a5f3fc" : "#888", padding: "5px 8px", borderRadius: 6, background: form.docs?.[doc] ? "#0c2233" : "transparent", border: `1px solid ${form.docs?.[doc] ? "#164e63" : "#2a2a3e"}`, transition: "all 0.15s" }}>
                  <input type="checkbox" checked={!!form.docs?.[doc]} onChange={e => setForm(f => ({ ...f, docs: { ...f.docs, [doc]: e.target.checked } }))} style={{ accentColor: "#22d3ee" }} />
                  {doc}
                </label>
              ))}
            </div>
          </div>
          <div>
            <label style={labelStyle}>Notes</label>
            <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Any notes, requirements, contacts…" rows={3} style={{ ...inputStyle, resize: "vertical", lineHeight: 1.5 }} />
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <button onClick={onSave} style={{ flex: 1, padding: "11px", borderRadius: 8, border: "none", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff", fontFamily: "monospace", fontSize: 13, cursor: "pointer", fontWeight: 600 }}>
            {form.id ? "Save Changes" : "Add University"}
          </button>
          <button onClick={onClose} style={{ padding: "11px 20px", borderRadius: 8, border: "1px solid #2a2a3e", background: "transparent", color: "#888", cursor: "pointer", fontFamily: "monospace", fontSize: 13 }}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

let nextId = 1;

export default function App() {
  const [apps, setApps] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const openAdd = () => { setForm(emptyForm); setShowModal(true); };
  const openEdit = (app) => { setForm(app); setShowModal(true); };
  const closeModal = () => setShowModal(false);

  const saveApp = () => {
    if (!form.name || !form.university) return;
    if (form.id) {
      setApps(a => a.map(x => x.id === form.id ? form : x));
    } else {
      setApps(a => [...a, { ...form, id: nextId++ }]);
    }
    closeModal();
  };

  const deleteApp = (id) => setApps(a => a.filter(x => x.id !== id));
  const changeStatus = (id, status) => setApps(a => a.map(x => x.id === id ? { ...x, status } : x));
  const totalDeadlines = apps.filter(a => a.applicationDeadline && daysUntil(a.applicationDeadline) >= 0 && daysUntil(a.applicationDeadline) <= 30).length;

  return (
    <div style={{ minHeight: "100vh", background: "#07070f", color: "#e0e0e0", fontFamily: "system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #0a0a14; }
        ::-webkit-scrollbar-thumb { background: #2a2a3e; border-radius: 3px; }
        body { background: #07070f; }
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: "1px solid #1a1a2e", padding: "20px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#0a0a14", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: "#f0f0f0", fontWeight: 700 }}>🎓 MBA Tracker</div>
          <div style={{ fontSize: 11, color: "#555", fontFamily: "monospace", marginTop: 2 }}>Korea Global MBA Applications</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          {totalDeadlines > 0 && (
            <div style={{ fontSize: 11, color: "#fbbf24", fontFamily: "monospace", background: "#2d1f00", padding: "5px 12px", borderRadius: 20, border: "1px solid #7c4d00" }}>
              ⚡ {totalDeadlines} deadline{totalDeadlines > 1 ? "s" : ""} within 30 days
            </div>
          )}
          <div style={{ fontSize: 11, color: "#555", fontFamily: "monospace" }}>{apps.length} universities</div>
          <button onClick={openAdd} style={{ padding: "9px 18px", borderRadius: 8, border: "none", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff", fontFamily: "monospace", fontSize: 12, cursor: "pointer", fontWeight: 500 }}>
            + Add University
          </button>
        </div>
      </div>

      {/* Board */}
      <div style={{ padding: "24px 20px", overflowX: "auto" }}>
        {apps.length === 0 ? (
          <div style={{ textAlign: "center", paddingTop: 80 }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🏫</div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: "#444", marginBottom: 8 }}>No universities yet</div>
            <div style={{ fontSize: 13, color: "#333", fontFamily: "monospace", marginBottom: 24 }}>Start tracking your Korean MBA applications</div>
            <button onClick={openAdd} style={{ padding: "11px 24px", borderRadius: 8, border: "1px solid #6366f1", background: "transparent", color: "#818cf8", cursor: "pointer", fontFamily: "monospace", fontSize: 13 }}>
              + Add your first university
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${STATUSES.length}, minmax(220px, 1fr))`, gap: 16, minWidth: 900 }}>
            {STATUSES.map(status => {
              const col = apps.filter(a => a.status === status);
              const colors = STATUS_COLORS[status];
              return (
                <div key={status}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, padding: "8px 12px", borderRadius: 8, background: colors.bg, border: `1px solid ${colors.border}` }}>
                    <span style={{ fontSize: 14, color: colors.text }}>{STATUS_ICONS[status]}</span>
                    <span style={{ fontFamily: "monospace", fontSize: 11, color: colors.text, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 500 }}>{status}</span>
                    <span style={{ marginLeft: "auto", fontFamily: "monospace", fontSize: 11, color: colors.text, background: colors.badge, padding: "2px 7px", borderRadius: 10, opacity: 0.8 }}>{col.length}</span>
                  </div>
                  {col.map(app => (
                    <Card key={app.id} app={app} onEdit={openEdit} onDelete={deleteApp} onStatusChange={changeStatus} />
                  ))}
                  {col.length === 0 && (
                    <div style={{ border: `1px dashed ${colors.border}`, borderRadius: 10, padding: 20, textAlign: "center", color: "#333", fontSize: 11, fontFamily: "monospace" }}>empty</div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showModal && <Modal form={form} setForm={setForm} onSave={saveApp} onClose={closeModal} />}
    </div>
  );
}
