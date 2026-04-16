import { useState, useEffect, useRef } from “react”;

const ACCENT_OPTIONS = [
{ name: “Amber”,   val: “#f0a500” },
{ name: “Cyan”,    val: “#00d9ff” },
{ name: “Magenta”, val: “#ff2d78” },
{ name: “Acid”,    val: “#b8ff00” },
{ name: “Ghost”,   val: “#f0f0f0” },
{ name: “Violet”,  val: “#9b5de5” },
];
const BG_OPTIONS = [
{ name: “Void”,     bg: “#080808”, surface: “#0f0f0f”, text: “#e2e2e2”, muted: “rgba(226,226,226,0.28)” },
{ name: “Charcoal”, bg: “#151515”, surface: “#1d1d1d”, text: “#e2e2e2”, muted: “rgba(226,226,226,0.28)” },
{ name: “Paper”,    bg: “#f0ebe0”, surface: “#e5dfd3”, text: “#181818”, muted: “rgba(24,24,24,0.32)” },
];
const FONT_OPTIONS = [
{ name: “Dramatic”,   display: “‘Bebas Neue’, sans-serif”,   body: “‘JetBrains Mono’, monospace” },
{ name: “Editorial”,  display: “‘Playfair Display’, serif”,  body: “‘DM Mono’, monospace” },
{ name: “Futuristic”, display: “‘Syne’, sans-serif”,         body: “‘Space Mono’, monospace” },
];
const CATEGORIES = [“All”, “Brand”, “Motion”, “3D”, “Web3”, “Experimental”];
const SAMPLE_WORKS = [
{ id: “p1”, title: “Neural Drift”,  category: “Motion”,       desc: “Generative motion exploring neural network topology through time”, tags: [“generative”,“abstract”], colors: [”#f0a500”,”#ff5500”], r: 0.72 },
{ id: “p2”, title: “DeFi Pulse”,    category: “Web3”,         desc: “Visual identity & motion system for a DeFi protocol dashboard”,    tags: [“web3”,“identity”],       colors: [”#00d9ff”,”#0040ff”], r: 1.15 },
{ id: “p3”, title: “Glitch Season”, category: “Experimental”, desc: “Distortion studies via analog signal processing”,                  tags: [“glitch”,“analog”],       colors: [”#ff2d78”,”#8b00ff”], r: 0.65 },
{ id: “p4”, title: “Volume I”,      category: “3D”,           desc: “Abstract volumetric render series exploring light & form”,         tags: [“3d”,“render”],           colors: [”#b8ff00”,”#00ff88”], r: 1.0  },
{ id: “p5”, title: “Monolith”,      category: “Brand”,        desc: “Geometric identity for a Web3 infrastructure company”,            tags: [“brand”,“geometric”],     colors: [”#e8e8e8”,”#666666”], r: 0.88 },
{ id: “p6”, title: “Entropy Loop”,  category: “Experimental”, desc: “Time-based sculpture — looping chaos rendered in 4K”,            tags: [“loop”,“4k”],             colors: [”#ff6b35”,”#9b5de5”], r: 0.6  },
];

// localStorage helpers
const store = {
get: (key) => { try { return localStorage.getItem(key); } catch { return null; } },
set: (key, val) => { try { localStorage.setItem(key, val); } catch {} },
del: (key) => { try { localStorage.removeItem(key); } catch {} },
};

// Global mouse tracker
const MP = { x: -9999, y: -9999 };
let _mb = false;
function bindMouse() {
if (_mb) return;
_mb = true;
window.addEventListener(“mousemove”, (e) => { MP.x = e.clientX; MP.y = e.clientY; }, { passive: true });
}

// PIN hashing
async function hashPIN(pin) {
const buf = await crypto.subtle.digest(“SHA-256”, new TextEncoder().encode(“grex_salt_” + pin));
return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, “0”)).join(””);
}

// Style injection
function useStyles(bg, font) {
useEffect(() => {
let el = document.getElementById(“p-css”);
if (!el) {
el = document.createElement(“style”);
el.id = “p-css”;
document.head.prepend(el);
}
const css = [
“@import url(‘https://fonts.googleapis.com/css2?family=Bebas+Neue&family=JetBrains+Mono:wght@300;400;700&family=Playfair+Display:wght@400;700;900&family=Syne:wght@400;700;800&family=DM+Mono:wght@300;400&family=Space+Mono:wght@400;700&display=swap’);”,
“*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}”,
“body{background:” + bg.bg + “;color:” + bg.text + “;font-family:” + font.body + “;overflow-x:hidden;}”,
“.grain{position:fixed;inset:0;pointer-events:none;z-index:9000;opacity:.04;mix-blend-mode:screen;background-image:url("data:image/svg+xml,%3Csvg xmlns=‘http://www.w3.org/2000/svg’ width=‘180’ height=‘180’%3E%3Cfilter id=‘n’%3E%3CfeTurbulence type=‘fractalNoise’ baseFrequency=’.85’ numOctaves=‘4’ stitchTiles=‘stitch’/%3E%3C/filter%3E%3Crect width=‘180’ height=‘180’ filter=‘url(%23n)’/%3E%3C/svg%3E");}”,
“.scanline{position:fixed;left:0;right:0;height:1px;top:0;pointer-events:none;z-index:9001;background:linear-gradient(90deg,transparent,var(–acc),transparent);opacity:.18;animation:scan 14s linear infinite;}”,
“@keyframes scan{from{top:0}to{top:100vh}}”,
“@keyframes fadeUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}}”,
“@keyframes fadeIn{from{opacity:0}to{opacity:1}}”,
“@keyframes slideR{from{transform:translateX(108%)}to{transform:translateX(0)}}”,
“@keyframes slideU{from{transform:translateY(56px);opacity:0}to{transform:translateY(0);opacity:1}}”,
“@keyframes charIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}”,
“@keyframes gradFlow{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}”,
“@keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}”,
“@keyframes pinPop{from{transform:scale(.92);opacity:0}to{transform:scale(1);opacity:1}}”,
“.hc{display:inline-block;opacity:0;animation:charIn .5s cubic-bezier(.16,1,.3,1) both;}”,
“.card{cursor:pointer;overflow:visible;position:relative;break-inside:avoid;margin-bottom:16px;outline:1px solid transparent;transition:outline-color .25s;will-change:transform;transform-origin:center center;}”,
“.card-inner{overflow:hidden;position:relative;}”,
“.card:hover{outline-color:var(–acc);}”,
“.card-img{width:100%;display:block;transition:transform .55s cubic-bezier(.16,1,.3,1);}”,
“.card:hover .card-img{transform:scale(1.06);}”,
“.card-vid{width:100%;display:block;object-fit:cover;background:#000;}”,
“.card-ov{position:absolute;inset:0;opacity:0;transition:opacity .3s;background:linear-gradient(to top,rgba(0,0,0,.92) 0%,rgba(0,0,0,.3) 45%,transparent 72%);display:flex;flex-direction:column;justify-content:flex-end;padding:20px;pointer-events:none;}”,
“.card:hover .card-ov{opacity:1;}”,
“.card-info{transform:translateY(9px);transition:transform .36s .04s cubic-bezier(.16,1,.3,1);}”,
“.card:hover .card-info{transform:translateY(0);}”,
“.list-row{display:flex;align-items:center;gap:18px;padding:18px 0;border-bottom:1px solid rgba(255,255,255,.05);cursor:pointer;transition:padding-left .2s;}”,
“.list-row:hover{padding-left:10px;}”,
“.b-acc{background:var(–acc);color:#000;border:none;font-family:” + font.body + “;font-weight:700;font-size:11px;letter-spacing:.1em;text-transform:uppercase;padding:11px 22px;cursor:pointer;transition:opacity .2s,transform .15s;}”,
“.b-acc:hover{opacity:.85;transform:translateY(-1px);}”,
“.b-acc:disabled{opacity:.28;cursor:not-allowed;transform:none;}”,
“.b-ghost{background:transparent;color:” + bg.text + “;border:1px solid rgba(128,128,128,.2);font-family:” + font.body + “;font-size:11px;letter-spacing:.1em;text-transform:uppercase;padding:10px 20px;cursor:pointer;transition:border-color .2s,color .2s;}”,
“.b-ghost:hover{border-color:var(–acc);}”,
“.field{background:rgba(128,128,128,.07);border:1px solid rgba(128,128,128,.15);color:” + bg.text + “;font-family:” + font.body + “;font-size:13px;padding:11px 14px;width:100%;outline:none;resize:none;transition:border-color .2s;}”,
“.field:focus{border-color:var(–acc);}”,
“.field::placeholder{opacity:.28;}”,
“select.field option{background:#111;color:#eee;}”,
“.uzone{border:2px dashed rgba(128,128,128,.18);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;cursor:pointer;padding:32px;min-height:140px;text-align:center;transition:border-color .2s,background .2s;}”,
“.uzone-sm{padding:16px;min-height:82px;}”,
“.uzone:hover,.uzone.drag{border-color:var(–acc);background:rgba(128,128,128,.04);}”,
“.backdrop{position:fixed;inset:0;background:rgba(0,0,0,.85);backdrop-filter:blur(8px);z-index:100;animation:fadeIn .2s ease;display:flex;align-items:center;justify-content:center;}”,
“.modal-bottom{position:fixed;inset:0;background:rgba(0,0,0,.82);backdrop-filter:blur(7px);z-index:100;animation:fadeIn .2s ease;display:flex;align-items:flex-end;justify-content:center;}”,
“.modal{background:” + bg.surface + “;border-top:1px solid rgba(128,128,128,.1);width:100%;max-width:600px;max-height:90vh;overflow-y:auto;padding:32px;animation:slideU .4s cubic-bezier(.16,1,.3,1);}”,
“.detail-box{background:” + bg.bg + “;border-top:1px solid rgba(128,128,128,.08);width:100%;max-width:880px;max-height:92vh;overflow-y:auto;animation:slideU .4s cubic-bezier(.16,1,.3,1);}”,
“.pin-box{background:” + bg.surface + “;border:1px solid rgba(128,128,128,.12);padding:36px 32px;width:100%;max-width:340px;animation:pinPop .3s cubic-bezier(.16,1,.3,1);}”,
“.pin-input{background:rgba(128,128,128,.07);border:1px solid rgba(128,128,128,.15);color:” + bg.text + “;font-family:” + font.body + “;font-size:22px;letter-spacing:.5em;text-align:center;padding:14px;width:100%;outline:none;transition:border-color .25s;}”,
“.pin-input:focus{border-color:var(–acc);}”,
“.pin-input.shake{animation:shake .35s ease;}”,
“.s-drawer{position:fixed;right:0;top:0;bottom:0;width:310px;background:” + bg.surface + “;border-left:1px solid rgba(128,128,128,.1);z-index:200;overflow-y:auto;padding:28px 22px;animation:slideR .38s cubic-bezier(.16,1,.3,1);}”,
“.swatch{width:30px;height:30px;border-radius:50%;cursor:pointer;border:2px solid transparent;transition:transform .18s,box-shadow .18s;flex-shrink:0;}”,
“.swatch:hover{transform:scale(1.22);}”,
“.swatch.on{border-color:” + bg.text + “;box-shadow:0 0 0 3px var(–acc);}”,
“.tag{display:inline-block;padding:2px 8px;font-size:9px;letter-spacing:.12em;text-transform:uppercase;border:1px solid rgba(128,128,128,.2);color:” + bg.muted + “;}”,
“.fopt{background:transparent;color:” + bg.text + “;border:1px solid rgba(128,128,128,.1);font-size:11px;padding:10px 12px;cursor:pointer;width:100%;text-align:left;transition:border-color .2s;font-family:” + font.body + “;}”,
“.fopt.on{border-color:var(–acc);background:rgba(128,128,128,.04);}”,
“.lbl{font-size:9px;letter-spacing:.22em;text-transform:uppercase;opacity:.28;margin-top:24px;margin-bottom:10px;}”,
“.logo-btn{background:none;border:none;cursor:pointer;padding:0;font-family:inherit;font-size:inherit;color:inherit;letter-spacing:inherit;-webkit-tap-highlight-color:transparent;user-select:none;}”,
“.bg-layer{position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none;}”,
“.bg-layer img,.bg-layer video{width:100%;height:100%;object-fit:cover;display:block;}”,
“.bg-overlay{position:fixed;inset:0;pointer-events:none;z-index:1;}”,
“::-webkit-scrollbar{width:3px;}”,
“::-webkit-scrollbar-track{background:transparent;}”,
“::-webkit-scrollbar-thumb{background:rgba(128,128,128,.15);}”,
“@media(max-width:640px){.hero-head{font-size:72px!important;}.grid-wrap,.grid-uniform{padding:20px!important;}.grid-wrap{columns:1!important;}.grid-uniform{grid-template-columns:1fr!important;}header,.filter-bar{padding-left:20px!important;padding-right:20px!important;}.desktop-bg{display:none!important;}}”,
“@media(min-width:641px){.mobile-bg{display:none!important;}}”,
].join(”\n”);
el.textContent = css;
}, [bg, font]);
}

function AnimText({ text, delay = 0 }) {
return (
<span>
{text.split(””).map((c, i) => (
<span
key={i}
className=“hc”
style={{ animationDelay: (delay + i * 0.042) + “s”, color: c === “_” ? “var(–acc)” : “inherit” }}
>
{c === “ “ ? “\u00a0” : c}
</span>
))}
</span>
);
}

function GradPlaceholder({ colors, r }) {
const h = Math.round(260 * (r || 1));
return (
<div style={{ width: “100%”, height: h, background: “linear-gradient(135deg,” + colors[0] + “,” + colors[1] + “,” + colors[0] + “)”, backgroundSize: “300% 300%”, animation: “gradFlow 5s ease infinite”, position: “relative”, overflow: “hidden” }}>
<svg style={{ position: “absolute”, inset: 0, width: “100%”, height: “100%”, opacity: .1 }} viewBox=“0 0 260 260” preserveAspectRatio=“none”>
<line x1="0" y1="260" x2="260" y2="0" stroke="white" strokeWidth=".6"/>
<line x1="0" y1="130" x2="260" y2="0" stroke="white" strokeWidth=".6"/>
<circle cx="130" cy="130" r="75" fill="none" stroke="white" strokeWidth=".6"/>
<circle cx="130" cy="130" r="34" fill="none" stroke="white" strokeWidth=".6"/>
<rect x="88" y="88" width="84" height="84" fill="none" stroke="white" strokeWidth=".6" transform="rotate(45 130 130)"/>
</svg>
</div>
);
}

function AutoVideo({ src, height }) {
const ref = useRef(null);
useEffect(() => {
const v = ref.current;
if (!v) return;
const obs = new IntersectionObserver(([e]) => {
if (e.isIntersecting) v.play().catch(() => {});
else v.pause();
}, { threshold: 0.1 });
obs.observe(v);
return () => obs.disconnect();
}, []);
return <video ref={ref} src={src} muted loop playsInline preload=“metadata” className=“card-vid” style={{ height, minHeight: 140 }} />;
}

function useEffector(ref, active) {
useEffect(() => {
if (!active) return;
const RADIUS = 320, BOOST = 0.24, LERP = 0.1;
let cur = 1, raf;
const tick = () => {
raf = requestAnimationFrame(tick);
const el = ref.current;
if (!el) return;
const r = el.getBoundingClientRect();
const dx = MP.x - (r.left + r.width / 2);
const dy = MP.y - (r.top + r.height / 2);
const d = Math.sqrt(dx * dx + dy * dy);
const n = Math.max(0, 1 - d / RADIUS);
const s = n * n * (3 - 2 * n);
const target = 1 + BOOST * s;
cur += (target - cur) * LERP;
el.style.transform = “scale(” + cur.toFixed(4) + “)”;
el.style.zIndex = cur > 1.01 ? “10” : “”;
};
raf = requestAnimationFrame(tick);
return () => {
cancelAnimationFrame(raf);
if (ref.current) { ref.current.style.transform = “”; ref.current.style.zIndex = “”; }
};
}, [active, ref]);
}

function PINModal({ mode, onSuccess, onClose, font, bg }) {
const [pin, setPin] = useState(””);
const [confirm, setConfirm] = useState(””);
const [err, setErr] = useState(””);
const [shake, setShake] = useState(false);
const [loading, setLoading] = useState(false);
const inputRef = useRef(null);

useEffect(() => { setTimeout(() => inputRef.current && inputRef.current.focus(), 80); }, []);

const doShake = (msg) => {
setErr(msg); setShake(true);
setTimeout(() => setShake(false), 400);
};

const handleSubmit = async () => {
if (loading) return;
if (pin.length < 4) { doShake(“Minimum 4 digits”); return; }
if (mode === “setup”) {
if (pin !== confirm) { doShake(“PINs don’t match”); return; }
setLoading(true);
const hash = await hashPIN(pin);
store.set(“gp_pin”, hash);
onSuccess();
} else {
setLoading(true);
const hash = await hashPIN(pin);
const stored = store.get(“gp_pin”);
if (stored === hash) {
onSuccess();
} else {
setLoading(false);
doShake(“Wrong PIN”);
setPin(””);
}
}
};

return (
<div className="backdrop" onClick={onClose}>
<div className=“pin-box” onClick={e => e.stopPropagation()}>
<div style={{ display: “flex”, justifyContent: “space-between”, alignItems: “flex-start”, marginBottom: 24 }}>
<div>
<div style={{ fontFamily: font.display, fontSize: 22, letterSpacing: “.1em”, marginBottom: 5 }}>
{mode === “setup” ? “SET OWNER PIN” : “OWNER ACCESS”}
</div>
<div style={{ fontSize: 10, opacity: .28, lineHeight: 1.6 }}>
{mode === “setup” ? “Set a PIN to protect upload & settings.” : “Enter your PIN to unlock owner controls.”}
</div>
</div>
<button onClick={onClose} style={{ background: “none”, border: “none”, color: bg.text, opacity: .3, cursor: “pointer”, fontSize: 18, padding: 0, marginLeft: 12 }}>✕</button>
</div>
<div style={{ display: “flex”, flexDirection: “column”, gap: 10 }}>
<input
ref={inputRef}
type=“password”
inputMode=“numeric”
maxLength={12}
className={“pin-input” + (shake ? “ shake” : “”)}
placeholder=”••••”
value={pin}
onChange={e => { setPin(e.target.value.replace(/\D/g, “”)); setErr(””); }}
onKeyDown={e => e.key === “Enter” && handleSubmit()}
/>
{mode === “setup” && (
<input
type=“password”
inputMode=“numeric”
maxLength={12}
className=“pin-input”
placeholder=“Confirm PIN”
value={confirm}
onChange={e => { setConfirm(e.target.value.replace(/\D/g, “”)); setErr(””); }}
onKeyDown={e => e.key === “Enter” && handleSubmit()}
/>
)}
{err && <div style={{ fontSize: 11, color: “#ff4444”, textAlign: “center”, marginTop: 2 }}>{err}</div>}
</div>
<button className=“b-acc” onClick={handleSubmit} disabled={loading || pin.length < 4}
style={{ width: “100%”, marginTop: 20, fontSize: 12, padding: “13px” }}>
{loading ? “…” : mode === “setup” ? “Set PIN & Unlock” : “Unlock”}
</button>
</div>
</div>
);
}

function WorkCard({ work, index, layout, font, effector, isOwner, onDelete }) {
const cardRef = useRef(null);
const delay = Math.min(index * 0.065, 0.55) + “s”;
useEffector(cardRef, effector && layout !== “list”);
const vidH = work.r ? Math.round(260 * work.r) : 200;

if (layout === “list”) {
return (
<div className=“list-row” style={{ animation: “fadeUp .5s “ + delay + “ both” }}>
<div style={{ width: 70, height: 48, flexShrink: 0, overflow: “hidden” }}>
{work.img
? work.isVid
? <video src={work.img} muted loop playsInline autoPlay style={{ width: “100%”, height: “100%”, objectFit: “cover” }} />
: <img src={work.img} style={{ width: “100%”, height: “100%”, objectFit: “cover” }} alt=”” />
: <div style={{ width: “100%”, height: “100%”, background: “linear-gradient(135deg,” + work.colors[0] + “,” + work.colors[1] + “)” }} />
}
</div>
<div style={{ flex: 1, minWidth: 0 }}>
<div style={{ fontFamily: font.display, fontSize: 18, letterSpacing: “.03em”, overflow: “hidden”, textOverflow: “ellipsis”, whiteSpace: “nowrap” }}>{work.title}</div>
<div style={{ fontSize: 10, opacity: .28, letterSpacing: “.1em”, textTransform: “uppercase”, marginTop: 3 }}>{work.category}</div>
</div>
<div style={{ display: “flex”, gap: 6, flexShrink: 0 }}>
{(work.tags || []).slice(0, 2).map(t => <span key={t} className="tag">{t}</span>)}
</div>
{isOwner && work.id.startsWith(“w”) && (
<button onClick={e => { e.stopPropagation(); onDelete(work.id); }}
style={{ background: “none”, border: “none”, color: “rgba(255,80,80,.5)”, cursor: “pointer”, fontSize: 14, padding: “0 4px” }}>✕</button>
)}
<div style={{ color: “var(–acc)”, fontSize: 18, opacity: .45, flexShrink: 0 }}>›</div>
</div>
);
}

return (
<div ref={cardRef} className=“card” style={{ animation: “fadeUp .55s “ + delay + “ cubic-bezier(.16,1,.3,1) both” }}>
<div className="card-inner">
{work.img
? work.isVid
? <AutoVideo src={work.img} height={vidH} />
: <img src={work.img} alt={work.title} className=“card-img” style={{ width: “100%”, height: vidH, objectFit: “cover”, minHeight: 140 }} />
: <GradPlaceholder colors={work.colors} r={work.r} />
}
<div className="card-ov">
<div className="card-info">
<div style={{ fontSize: 9, letterSpacing: “.18em”, textTransform: “uppercase”, color: “var(–acc)”, marginBottom: 5 }}>{work.category}</div>
<div style={{ fontFamily: font.display, fontSize: 21, letterSpacing: “.04em”, color: “#fff”, marginBottom: 6 }}>{work.title}</div>
{work.desc && <div style={{ fontSize: 11, opacity: .48, lineHeight: 1.55, marginBottom: 8 }}>{work.desc}</div>}
<div style={{ display: “flex”, gap: 5, flexWrap: “wrap” }}>
{(work.tags || []).map(t => <span key={t} className="tag">{t}</span>)}
</div>
</div>
</div>
</div>
</div>
);
}

function BgUploadZone({ label, icon, accept, value, isVid, onFile, onClear }) {
const inputRef = useRef(null);
const [drag, setDrag] = useState(false);
const read = (f) => {
if (!f) return;
const r = new FileReader();
r.onload = e => onFile(e.target.result);
r.readAsDataURL(f);
};
return (
<div>
<div style={{ fontSize: 9, letterSpacing: “.14em”, opacity: .3, textTransform: “uppercase”, marginBottom: 6 }}>{icon} {label}</div>
{value
? <div style={{ position: “relative” }}>
{isVid
? <video src={value} muted loop autoPlay playsInline style={{ width: “100%”, height: 68, objectFit: “cover”, display: “block” }} />
: <img src={value} style={{ width: “100%”, height: 68, objectFit: “cover”, display: “block” }} alt=”” />
}
<button onClick={onClear} style={{ position: “absolute”, top: 4, right: 4, background: “rgba(0,0,0,.75)”, border: “none”, color: “#fff”, fontSize: 10, padding: “3px 8px”, cursor: “pointer” }}>✕ clear</button>
</div>
: <div
className={“uzone uzone-sm” + (drag ? “ drag” : “”)}
onDragOver={e => { e.preventDefault(); setDrag(true); }}
onDragLeave={() => setDrag(false)}
onDrop={e => { e.preventDefault(); setDrag(false); read(e.dataTransfer.files[0]); }}
onClick={() => inputRef.current && inputRef.current.click()}>
<div style={{ fontSize: 22, opacity: .15 }}>⊕</div>
<div style={{ fontSize: 10, opacity: .3 }}>Click or drag</div>
</div>
}
<input ref={inputRef} type=“file” accept={accept} style={{ display: “none” }} onChange={e => e.target.files && read(e.target.files[0])} />
</div>
);
}

function UploadModal({ onClose, onAdd, font }) {
const [d, setD] = useState({ title: “”, desc: “”, cat: “Motion”, tags: “”, preview: null, isVid: false });
const [drag, setDrag] = useState(false);
const inputRef = useRef(null);
const set = (k, v) => setD(p => ({ …p, [k]: v }));
const readFile = (f) => {
if (!f) return;
const isVid = f.type.startsWith(“video/”);
const r = new FileReader();
r.onload = e => setD(p => ({ …p, preview: e.target.result, isVid }));
r.readAsDataURL(f);
};
const submit = () => {
if (!d.title.trim()) return;
onAdd({ id: “w” + Date.now(), title: d.title.trim(), desc: d.desc.trim(), category: d.cat, tags: d.tags.split(”,”).map(t => t.trim()).filter(Boolean), img: d.preview, isVid: d.isVid, colors: [”#888”,”#444”], r: 1 });
};
return (
<div className="modal-bottom" onClick={onClose}>
<div className=“modal” onClick={e => e.stopPropagation()}>
<div style={{ display: “flex”, justifyContent: “space-between”, alignItems: “center”, marginBottom: 26 }}>
<span style={{ fontFamily: font.display, fontSize: 24, letterSpacing: “.08em” }}>ADD WORK</span>
<button className=“b-ghost” onClick={onClose} style={{ padding: “6px 12px” }}>✕</button>
</div>
<div
className={“uzone” + (drag ? “ drag” : “”)}
onDragOver={e => { e.preventDefault(); setDrag(true); }}
onDragLeave={() => setDrag(false)}
onDrop={e => { e.preventDefault(); setDrag(false); readFile(e.dataTransfer.files[0]); }}
onClick={() => inputRef.current && inputRef.current.click()}
style={{ marginBottom: 20 }}>
{d.preview
? d.isVid
? <video src={d.preview} controls style={{ maxWidth: “100%”, maxHeight: 200 }} />
: <img src={d.preview} style={{ maxWidth: “100%”, maxHeight: 200, objectFit: “contain” }} alt=”” />
: <>
<div style={{ fontSize: 34, opacity: .14 }}>⊕</div>
<div style={{ fontSize: 11, opacity: .36, letterSpacing: “.09em”, textTransform: “uppercase” }}>Drag & drop or click to upload</div>
<div style={{ fontSize: 10, opacity: .18 }}>Image or video — videos autoplay on loop</div>
</>
}
</div>
<input ref={inputRef} type=“file” accept=“image/*,video/*” style={{ display: “none” }} onChange={e => e.target.files && readFile(e.target.files[0])} />
<div style={{ display: “flex”, flexDirection: “column”, gap: 10 }}>
<input className=“field” placeholder=“Title *” value={d.title} onChange={e => set(“title”, e.target.value)} />
<textarea className=“field” placeholder=“Description” value={d.desc} onChange={e => set(“desc”, e.target.value)} rows={3} />
<select className=“field” value={d.cat} onChange={e => set(“cat”, e.target.value)}>
{CATEGORIES.filter(c => c !== “All”).map(c => <option key={c}>{c}</option>)}
</select>
<input className=“field” placeholder=“Tags — e.g. motion, 3d, web3” value={d.tags} onChange={e => set(“tags”, e.target.value)} />
</div>
<div style={{ display: “flex”, gap: 10, marginTop: 22 }}>
<button className="b-acc" onClick={submit} disabled={!d.title.trim()}>Add to Portfolio</button>
<button className="b-ghost" onClick={onClose}>Cancel</button>
</div>
</div>
</div>
);
}

function WorkDetail({ work, onClose, font, onDelete, isOwner }) {
return (
<div className="modal-bottom" onClick={onClose}>
<div className=“detail-box” onClick={e => e.stopPropagation()}>
<div style={{ position: “relative” }}>
{work.img
? work.isVid
? <video src={work.img} controls autoPlay loop style={{ width: “100%”, maxHeight: “55vh”, display: “block”, background: “#000”, objectFit: “contain” }} />
: <img src={work.img} alt={work.title} style={{ width: “100%”, maxHeight: “55vh”, objectFit: “contain”, background: “#000”, display: “block” }} />
: <GradPlaceholder colors={work.colors} r={0.48} />
}
<button onClick={onClose} style={{ position: “absolute”, top: 12, right: 12, background: “rgba(0,0,0,.7)”, border: “none”, color: “#fff”, width: 34, height: 34, cursor: “pointer”, fontSize: 16, backdropFilter: “blur(4px)”, display: “flex”, alignItems: “center”, justifyContent: “center” }}>✕</button>
</div>
<div style={{ padding: “28px 32px 32px” }}>
<div style={{ fontSize: 9, letterSpacing: “.22em”, textTransform: “uppercase”, color: “var(–acc)”, marginBottom: 10 }}>{work.category}</div>
<h2 style={{ fontFamily: font.display, fontSize: “clamp(28px,4.5vw,54px)”, letterSpacing: “.03em”, lineHeight: .92, marginBottom: 14 }}>{work.title}</h2>
{work.desc && <p style={{ fontSize: 13, opacity: .42, lineHeight: 1.72, maxWidth: 520, marginBottom: 18 }}>{work.desc}</p>}
<div style={{ display: “flex”, gap: 8, flexWrap: “wrap”, marginBottom: isOwner && work.id.startsWith(“w”) ? 24 : 0 }}>
{(work.tags || []).map(t => <span key={t} className="tag">{t}</span>)}
</div>
{isOwner && work.id.startsWith(“w”) && (
<button className=“b-ghost” onClick={() => onDelete(work.id)} style={{ fontSize: 10, borderColor: “rgba(255,60,60,.25)”, color: “rgba(255,100,100,.7)” }}>Remove Work</button>
)}
</div>
</div>
</div>
);
}

function SettingsPanel({ theme, setTheme, onClose, font, studioName, setStudioName, bgMedia, setBgMedia, onLock, onResetPIN }) {
const s = (k, v) => setTheme(t => ({ …t, [k]: v }));
const Lbl = ({ t }) => <div className="lbl">{t}</div>;
return (
<>
<div onClick={onClose} style={{ position: “fixed”, inset: 0, zIndex: 199 }} />
<div className="s-drawer">
<div style={{ display: “flex”, justifyContent: “space-between”, alignItems: “center”, marginBottom: 6 }}>
<span style={{ fontFamily: font.display, fontSize: 22, letterSpacing: “.1em” }}>CUSTOMIZE</span>
<button className=“b-ghost” onClick={onClose} style={{ padding: “6px 10px” }}>✕</button>
</div>
<div style={{ fontSize: 10, opacity: .2, marginBottom: 2 }}>Your studio, your rules.</div>

```
    <Lbl t="Studio Name" />
    <input className="field" value={studioName} onChange={e => setStudioName(e.target.value)} placeholder="GR3X_STUDIO" style={{ fontSize: 12 }} />

    <Lbl t="Background Media" />
    <div style={{ border: "1px solid rgba(128,128,128,.1)", padding: "14px", display: "flex", flexDirection: "column", gap: 14 }}>
      <BgUploadZone label="Mobile background" icon="📱" accept="image/*" value={bgMedia.photo} isVid={false}
        onFile={v => setBgMedia(m => ({ ...m, photo: v }))}
        onClear={() => setBgMedia(m => ({ ...m, photo: null }))} />
      <BgUploadZone label="Desktop background video" icon="🖥" accept="video/*" value={bgMedia.video} isVid={true}
        onFile={v => setBgMedia(m => ({ ...m, video: v }))}
        onClear={() => setBgMedia(m => ({ ...m, video: null }))} />
      <div>
        <div style={{ fontSize: 9, letterSpacing: ".14em", opacity: .3, textTransform: "uppercase", marginBottom: 7 }}>
          Overlay — {Math.round((theme.bgOverlay || 0.62) * 100)}%
        </div>
        <input type="range" min="0" max="0.95" step="0.05"
          value={theme.bgOverlay || 0.62}
          onChange={e => s("bgOverlay", parseFloat(e.target.value))}
          style={{ width: "100%", accentColor: "var(--acc)", cursor: "pointer" }} />
      </div>
    </div>

    <Lbl t="Accent Color" />
    <div style={{ display: "flex", gap: 9, flexWrap: "wrap", marginBottom: 12 }}>
      {ACCENT_OPTIONS.map(a => (
        <div key={a.val} className={"swatch" + (theme.accent === a.val ? " on" : "")}
          style={{ background: a.val }} title={a.name} onClick={() => s("accent", a.val)} />
      ))}
    </div>
    <input type="color" value={theme.accent} onChange={e => s("accent", e.target.value)}
      style={{ width: "100%", height: 34, background: "none", border: "1px solid rgba(128,128,128,.15)", cursor: "pointer", padding: 2 }} />

    <Lbl t="Background Tone" />
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {BG_OPTIONS.map((b, i) => (
        <div key={b.name} onClick={() => s("bgIndex", i)}
          style={{ padding: "10px 14px", background: b.bg, border: "1px solid " + (theme.bgIndex === i ? "var(--acc)" : "rgba(128,128,128,.1)"), cursor: "pointer", display: "flex", justifyContent: "space-between", transition: "border-color .2s" }}>
          <span style={{ fontFamily: font.body, fontSize: 11, color: b.text }}>{b.name}</span>
          {theme.bgIndex === i && <span style={{ color: "var(--acc)" }}>✓</span>}
        </div>
      ))}
    </div>

    <Lbl t="Typography" />
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {FONT_OPTIONS.map((f, i) => (
        <button key={f.name} className={"fopt" + (theme.fontIndex === i ? " on" : "")} onClick={() => s("fontIndex", i)}>
          <span style={{ fontFamily: f.display, fontSize: 13 }}>{f.name}</span>
          <span style={{ fontFamily: f.body, opacity: .3, marginLeft: 8, fontSize: 10 }}>{f.display.split("'")[1]}</span>
        </button>
      ))}
    </div>

    <Lbl t="Grid Layout" />
    <div style={{ display: "flex", gap: 8 }}>
      {["masonry","grid","list"].map(l => (
        <button key={l} className="b-ghost" onClick={() => s("layout", l)}
          style={{ flex: 1, fontSize: 10, padding: "8px 4px", borderColor: theme.layout === l ? "var(--acc)" : undefined, background: theme.layout === l ? "rgba(128,128,128,.05)" : undefined }}>
          {l[0].toUpperCase() + l.slice(1)}
        </button>
      ))}
    </div>

    <Lbl t="Proximity Effector" />
    <div style={{ display: "flex", gap: 8 }}>
      {["On","Off"].map(v => (
        <button key={v} className="b-ghost" onClick={() => s("effector", v === "On")}
          style={{ flex: 1, fontSize: 10, padding: "8px 4px", borderColor: (theme.effector !== false) === (v === "On") ? "var(--acc)" : undefined, background: (theme.effector !== false) === (v === "On") ? "rgba(128,128,128,.05)" : undefined }}>
          {v}
        </button>
      ))}
    </div>

    <div style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 10, borderTop: "1px solid rgba(128,128,128,.08)", paddingTop: 20 }}>
      <button className="b-ghost" onClick={onResetPIN} style={{ fontSize: 10, width: "100%" }}>🔑 Change PIN</button>
      <button className="b-ghost" onClick={onLock} style={{ fontSize: 10, width: "100%", borderColor: "rgba(255,100,100,.2)", color: "rgba(255,120,120,.6)" }}>🔒 Lock & Exit Owner Mode</button>
    </div>

    <div style={{ marginTop: 20, padding: "12px", border: "1px solid rgba(128,128,128,.08)" }}>
      <div style={{ fontSize: 9, opacity: .18, letterSpacing: ".08em", marginBottom: 4 }}>HANDLE</div>
      <div style={{ fontSize: 11, opacity: .38 }}>@grex_scout</div>
    </div>
  </div>
</>
```

);
}

export default function App() {
const [works, setWorks] = useState(SAMPLE_WORKS);
const [theme, setTheme] = useState({ accent: “#f0a500”, bgIndex: 0, fontIndex: 0, layout: “masonry”, effector: true, bgOverlay: 0.62 });
const [studioName, setStudioName] = useState(“GR3X_STUDIO”);
const [bgMedia, setBgMedia] = useState({ photo: null, video: null });
const [cat, setCat] = useState(“All”);
const [showUp, setShowUp] = useState(false);
const [showSet, setShowSet] = useState(false);
const [sel, setSel] = useState(null);
const [ready, setReady] = useState(false);
const [isOwner, setIsOwner] = useState(false);
const [pinModal, setPinModal] = useState(null);
const [hasPIN, setHasPIN] = useState(false);
const clickRef = useRef({ count: 0, timer: null });

const bg = BG_OPTIONS[theme.bgIndex];
const font = FONT_OPTIONS[theme.fontIndex];
const isDesktop = !window.matchMedia(”(pointer: coarse)”).matches;

useStyles(bg, font);

useEffect(() => { document.documentElement.style.setProperty(”–acc”, theme.accent); }, [theme.accent]);
useEffect(() => { if (isDesktop && theme.effector !== false) bindMouse(); }, [isDesktop, theme.effector]);

useEffect(() => {
try {
const t = store.get(“gp_theme”); if (t) setTheme(JSON.parse(t));
const n = store.get(“gp_name”); if (n) setStudioName(n);
const w = store.get(“gp_works”); if (w) setWorks([…SAMPLE_WORKS, …JSON.parse(w)]);
const bm = store.get(“gp_bgm”); if (bm) setBgMedia(JSON.parse(bm));
const pin = store.get(“gp_pin”); if (pin) setHasPIN(true);
} catch (e) {}
setTimeout(() => setReady(true), 90);
}, []);

useEffect(() => { store.set(“gp_theme”, JSON.stringify(theme)); }, [theme]);
useEffect(() => { store.set(“gp_name”, studioName); }, [studioName]);
useEffect(() => { try { store.set(“gp_bgm”, JSON.stringify(bgMedia)); } catch {} }, [bgMedia]);

const handleLogoClick = () => {
if (isOwner) return;
const c = clickRef.current;
c.count += 1;
clearTimeout(c.timer);
if (c.count >= 3) {
c.count = 0;
setPinModal(hasPIN ? “unlock” : “setup”);
} else {
c.timer = setTimeout(() => { c.count = 0; }, 600);
}
};

const handlePINSuccess = () => { setIsOwner(true); setHasPIN(true); setPinModal(null); };
const handleLock = () => { setIsOwner(false); setShowSet(false); };
const handleResetPIN = () => { store.del(“gp_pin”); setHasPIN(false); setShowSet(false); setPinModal(“setup”); };

const addWork = (w) => {
const user = works.filter(x => !SAMPLE_WORKS.find(s => s.id === x.id));
const next = [w, …user];
setWorks([…SAMPLE_WORKS, …next]);
setShowUp(false);
store.set(“gp_works”, JSON.stringify(next));
};

const deleteWork = (id) => {
const user = works.filter(x => !SAMPLE_WORKS.find(s => s.id === x.id) && x.id !== id);
setWorks([…SAMPLE_WORKS, …user]);
setSel(null);
store.set(“gp_works”, JSON.stringify(user));
};

const filtered = cat === “All” ? works : works.filter(w => w.category === cat);
const userCount = works.filter(x => !SAMPLE_WORKS.find(s => s.id === x.id)).length;
const hasBg = !!(bgMedia.photo || bgMedia.video);
const effectorOn = isDesktop && theme.effector !== false;

const nameDisplay = studioName || “GR3X_STUDIO”;
const us = nameDisplay.lastIndexOf(”_”);
const namePre = us >= 0 ? nameDisplay.slice(0, us) : nameDisplay;
const nameSuf = us >= 0 ? nameDisplay.slice(us) : “”;

const gridStyle = theme.layout === “list”
? { padding: “28px 40px” }
: theme.layout === “grid”
? { padding: “28px 40px”, display: “grid”, gridTemplateColumns: “repeat(auto-fill,minmax(255px,1fr))”, gap: 16 }
: { padding: “28px 40px”, columns: “255px”, columnGap: 16 };

return (
<div style={{ minHeight: “100vh”, color: bg.text, fontFamily: font.body, background: hasBg ? “transparent” : bg.bg }}>

```
  {hasBg && (
    <>
      {bgMedia.photo && <div className="bg-layer mobile-bg"><img src={bgMedia.photo} alt="" /></div>}
      <div className="bg-layer desktop-bg">
        {bgMedia.video
          ? <video src={bgMedia.video} autoPlay muted loop playsInline style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          : bgMedia.photo && <img src={bgMedia.photo} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        }
      </div>
      <div className="bg-overlay" style={{ background: "rgba(0,0,0," + (theme.bgOverlay || 0.62) + ")" }} />
    </>
  )}

  <div style={{ position: "relative", zIndex: 2 }}>
    <div className="grain" />
    <div className="scanline" />

    <header style={{ position: "sticky", top: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 40px", background: hasBg ? "rgba(0,0,0,.52)" : bg.bg + "f2", backdropFilter: "blur(18px)", borderBottom: "1px solid rgba(128,128,128,.1)" }}>
      <button className="logo-btn" onClick={handleLogoClick} style={{ fontFamily: font.display, fontSize: 20, letterSpacing: ".14em" }}>
        {namePre}<span style={{ color: theme.accent }}>{nameSuf || "_"}</span>
        {isOwner && (
          <span style={{ marginLeft: 10, fontSize: 8, letterSpacing: ".12em", textTransform: "uppercase", color: theme.accent, opacity: .6, border: "1px solid " + theme.accent, padding: "2px 6px", verticalAlign: "middle" }}>
            OWNER
          </span>
        )}
      </button>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        {isOwner && (
          <>
            {userCount > 0 && <span style={{ fontSize: 10, opacity: .3, marginRight: 4 }}>{userCount} uploaded</span>}
            <button className="b-ghost" onClick={() => setShowUp(true)}>+ Upload</button>
            <button className="b-ghost" onClick={() => setShowSet(s => !s)} style={{ padding: "10px 14px", fontSize: 16 }}>⚙</button>
          </>
        )}
      </div>
    </header>

    <section style={{ padding: "80px 40px 60px", borderBottom: "1px solid rgba(128,128,128,.08)" }}>
      <div style={{ fontSize: 10, letterSpacing: ".28em", textTransform: "uppercase", color: theme.accent, marginBottom: 20, opacity: .8, animation: ready ? "fadeUp .6s .1s both" : "none" }}>
        Motion Design Studio
      </div>
      <h1 className="hero-head" style={{ fontFamily: font.display, fontSize: "clamp(68px,10.5vw,148px)", lineHeight: .88, letterSpacing: "-.01em", marginBottom: 26 }}>
        {ready && <><AnimText text="MOVING" delay={0} /><br /><AnimText text="PICTURES_" delay={0.3} /></>}
      </h1>
      <p style={{ fontSize: 13, opacity: .38, maxWidth: 380, lineHeight: 1.78, animation: ready ? "fadeUp .7s .72s both" : "none" }}>
        Motion graphics, visual identities, and experimental work at the edge of digital craft.
      </p>
    </section>

    {!isOwner && !hasPIN && ready && (
      <div style={{ padding: "10px 40px", borderBottom: "1px solid rgba(128,128,128,.04)" }}>
        <div style={{ fontSize: 9, opacity: .14, letterSpacing: ".1em", textTransform: "uppercase" }}>
          Owner? Triple-tap the studio name to set your PIN
        </div>
      </div>
    )}

    <div className="filter-bar" style={{ padding: "18px 40px", borderBottom: "1px solid rgba(128,128,128,.06)", display: "flex", gap: 8, alignItems: "center", overflowX: "auto" }}>
      {CATEGORIES.map(c => (
        <button key={c} onClick={() => setCat(c)} style={{ background: cat === c ? theme.accent : "transparent", color: cat === c ? "#000" : bg.text, border: "1px solid " + (cat === c ? theme.accent : "rgba(128,128,128,.15)"), fontFamily: font.body, fontSize: 10, letterSpacing: ".1em", textTransform: "uppercase", padding: "6px 14px", cursor: "pointer", transition: "all .2s", whiteSpace: "nowrap" }}>{c}</button>
      ))}
      <span style={{ marginLeft: "auto", fontSize: 10, opacity: .2, whiteSpace: "nowrap" }}>{filtered.length} work{filtered.length !== 1 ? "s" : ""}</span>
    </div>

    <div className={theme.layout === "masonry" ? "grid-wrap" : "grid-uniform"} style={gridStyle}>
      {filtered.map((w, i) => (
        <div key={w.id} onClick={() => setSel(w)} style={{ breakInside: theme.layout === "masonry" ? "avoid" : undefined }}>
          <WorkCard work={w} index={i} layout={theme.layout} font={font} effector={effectorOn} isOwner={isOwner} onDelete={deleteWork} />
        </div>
      ))}
      {filtered.length === 0 && (
        <div style={{ opacity: .2, padding: "60px 0", textAlign: "center", gridColumn: "1/-1" }}>
          <div style={{ fontFamily: font.display, fontSize: 32, letterSpacing: ".08em", marginBottom: 8 }}>EMPTY</div>
          <div style={{ fontSize: 11 }}>No works in this category yet</div>
        </div>
      )}
    </div>

    {isOwner && userCount === 0 && (
      <div style={{ padding: "0 40px 60px", display: "flex", gap: 16, alignItems: "center" }}>
        <div style={{ height: 1, flex: 1, background: "rgba(128,128,128,.08)" }} />
        <button className="b-acc" onClick={() => setShowUp(true)}>Upload Your First Work</button>
        <div style={{ height: 1, flex: 1, background: "rgba(128,128,128,.08)" }} />
      </div>
    )}

    <footer style={{ padding: "28px 40px", borderTop: "1px solid rgba(128,128,128,.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ fontFamily: font.display, fontSize: 13, letterSpacing: ".1em", opacity: .18 }}>{nameDisplay}</span>
      <span style={{ fontSize: 10, opacity: .16, letterSpacing: ".08em" }}>@grex_scout</span>
    </footer>

    {pinModal && <PINModal mode={pinModal} onSuccess={handlePINSuccess} onClose={() => setPinModal(null)} font={font} bg={bg} />}
    {showUp && isOwner && <UploadModal onClose={() => setShowUp(false)} onAdd={addWork} font={font} />}
    {sel && <WorkDetail work={sel} onClose={() => setSel(null)} font={font} onDelete={deleteWork} isOwner={isOwner} />}
    {showSet && isOwner && (
      <SettingsPanel
        theme={theme} setTheme={setTheme} onClose={() => setShowSet(false)}
        font={font} studioName={studioName} setStudioName={setStudioName}
        bgMedia={bgMedia} setBgMedia={setBgMedia}
        onLock={handleLock} onResetPIN={handleResetPIN}
      />
    )}
  </div>
</div>
```

);
}