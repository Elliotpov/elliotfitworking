import { useState, useEffect, useRef, Fragment } from "react";

// ─── WORKOUT DATA ────────────────────────────────────────────────────────────

const ALL_WORKOUTS = {
  legs: { name: "Legs + Abs", exercises: [
    { id:"sq",     name:"Squats",                   sets:3, repRange:[6,8],   dw:60,   unit:"kg",       warmup:"2 warm-up sets: bar then 40kg", restTime:180 },
    { id:"slcr",   name:"Single-leg Calf Raises",   sets:3, repRange:[15,20], dw:17.5, unit:"kg",       restTime:90,  bilateral:true },
    { id:"rdl",    name:"RDL",                      sets:3, repRange:[8,10],  dw:50,   unit:"kg",       restTime:180 },
    { id:"hcurl",  name:"Cable Hamstring Curls",    sets:3, repRange:[12,15], dw:null, unit:"plate",    restTime:90,  bilateral:true },
    { id:"rtwist", name:"Russian Twists",           sets:2, repRange:[30,30], dw:10,   unit:"kg",       restTime:60,  note:"Superset ↓" },
    { id:"ccr",    name:"Cable Crunches",           sets:2, repRange:[12,15], dw:null, unit:"plate 7",  restTime:60,  note:"Superset ↑" },
  ]},
  push: { name: "Chest, Biceps & Delts", exercises: [
    { id:"ibench",  name:"Incline Barbell Bench",   sets:3, repRange:[8,10],  dw:42.5, unit:"kg",            restTime:180 },
    { id:"fdbench", name:"Flat Dumbbell Bench",     sets:3, repRange:[10,12], dw:20,   unit:"kg",            restTime:120 },
    { id:"dfly",    name:"Dumbbell Flyes",          sets:3, repRange:[10,12], dw:15,   unit:"kg",            restTime:90  },
    { id:"bay",     name:"Bayesian Curls",          sets:3, repRange:[12,15], dw:null, unit:"plate 2+2kg",   restTime:90,  bilateral:true },
    { id:"ezcurl",  name:"EZ Bar Curls",            sets:3, repRange:[8,12],  dw:25,   unit:"kg",            restTime:90  },
    { id:"dsp",     name:"Dumbbell Shoulder Press", sets:3, repRange:[8,12],  dw:15,   unit:"kg",            restTime:120 },
    { id:"latr",    name:"Lateral Raises",          sets:3, repRange:[12,15], dw:7.5,  unit:"kg",            restTime:90  },
  ]},
  pull: { name: "Back, Traps & Triceps", exercises: [
    { id:"pu",    name:"Pull-ups",                       sets:3, repRange:[4,10],  dw:0,    unit:"BW",          restTime:180, note:"To failure" },
    { id:"ngpd",  name:"Narrow Neutral Grip Pulldown",   sets:3, repRange:[8,12],  dw:null, unit:"plate 11",    restTime:120 },
    { id:"ngrow", name:"Seated Neutral Grip Row",        sets:3, repRange:[8,12],  dw:null, unit:"plate 10-11", restTime:120 },
    { id:"ishr",  name:"Incline Dumbbell Shrugs",        sets:3, repRange:[12,15], dw:20,   unit:"kg",          restTime:90  },
    { id:"tpd",   name:"Cable Tricep Pushdown",          sets:3, repRange:[10,12], dw:null, unit:"plate 3+3kg", restTime:90  },
    { id:"ohe",   name:"Overhead Tricep Extension",      sets:3, repRange:[10,12], dw:null, unit:"plate 2",     restTime:90  },
  ]},
  upper: { name: "Chest & Back", exercises: [
    { id:"fbench",  name:"Flat Barbell Bench",           sets:3, repRange:[6,8],   dw:50,   unit:"kg",          restTime:180 },
    { id:"idb6",    name:"Incline Dumbbell",             sets:3, repRange:[8,12],  dw:17.5, unit:"kg",          restTime:120 },
    { id:"dfly6",   name:"Dumbbell Flyes",               sets:3, repRange:[10,12], dw:15,   unit:"kg",          restTime:90  },
    { id:"pu6",     name:"Pull-ups",                     sets:3, repRange:[4,10],  dw:0,    unit:"BW",          restTime:180, note:"To failure" },
    { id:"ngpd6",   name:"Narrow Neutral Grip Pulldown", sets:3, repRange:[8,12],  dw:null, unit:"plate 11",    restTime:120 },
    { id:"ngrow6",  name:"Seated Neutral Grip Row",      sets:3, repRange:[8,12],  dw:null, unit:"plate 10-11", restTime:120 },
    { id:"fp6",     name:"Face Pulls",                   sets:3, repRange:[12,15], dw:null, unit:"top pulley",  restTime:90  },
  ]},
  arms: { name: "Arms & Shoulders", exercises: [
    { id:"dsp7",   name:"Dumbbell Shoulder Press",  sets:3, repRange:[8,12],  dw:15,   unit:"kg",       restTime:120 },
    { id:"latr7",  name:"Lateral Raises",           sets:3, repRange:[12,15], dw:7.5,  unit:"kg",       restTime:90  },
    { id:"icurl7", name:"Incline Dumbbell Curls",   sets:3, repRange:[12,15], dw:12.5, unit:"kg",       restTime:90  },
    { id:"pc7",    name:"Single-arm Preacher Curl", sets:3, repRange:[10,15], dw:10,   unit:"kg",       restTime:90  },
    { id:"ohe7",   name:"Overhead Tricep Extension",sets:3, repRange:[10,12], dw:null, unit:"plate 2",  restTime:90  },
    { id:"skc7",   name:"EZ Bar Skull Crushers",    sets:3, repRange:[10,12], dw:20,   unit:"kg",       restTime:90  },
  ]},
  condensed: { name: "Condensed Upper", exercises: [
    { id:"cu_fb", name:"Flat Barbell Bench",         sets:2, repRange:[6,8],   dw:50,   unit:"kg",          restTime:180 },
    { id:"cu_id", name:"Incline Dumbbell",           sets:2, repRange:[8,12],  dw:17.5, unit:"kg",          restTime:120 },
    { id:"cu_pu", name:"Pull-ups",                   sets:2, repRange:[4,10],  dw:0,    unit:"BW",          restTime:180 },
    { id:"cu_rw", name:"Neutral Grip Row",           sets:2, repRange:[8,12],  dw:null, unit:"plate 10-11", restTime:120 },
    { id:"cu_sp", name:"Shoulder Press",             sets:2, repRange:[8,12],  dw:15,   unit:"kg",          restTime:120 },
    { id:"cu_lr", name:"Lateral Raises",             sets:2, repRange:[12,15], dw:7.5,  unit:"kg",          restTime:90  },
    { id:"cu_bc", name:"Bayesian Curls",             sets:2, repRange:[12,15], dw:null, unit:"plate 2+2kg", restTime:90, bilateral:true },
    { id:"cu_pc", name:"Preacher Curl",              sets:2, repRange:[10,15], dw:10,   unit:"kg",          restTime:90  },
    { id:"cu_oh", name:"Overhead Tricep Extension",  sets:2, repRange:[10,12], dw:null, unit:"plate 2",     restTime:90  },
    { id:"cu_sk", name:"EZ Bar Skull Crushers",      sets:2, repRange:[10,12], dw:20,   unit:"kg",          restTime:90  },
  ]},
  rest: { name: "Rest Day", exercises: [] },
};

const DEFAULT_DAYS = { 1:"legs", 2:"push", 3:"pull", 4:"rest", 5:"legs", 6:"upper", 7:"arms" };

const ALL_EXERCISES = [...new Map(
  Object.values(ALL_WORKOUTS).flatMap(w => w.exercises).map(e => [e.id, e])
).values()];

const FOODS = [
  { id:"chicken", name:"Chicken Breast",  cal:165, protein:31,  carbs:0,   fat:3.6, unit:"g"    },
  { id:"egg",     name:"Eggs",            cal:70,  protein:6,   carbs:0.6, fat:5,   unit:"each" },
  { id:"steak",   name:"Steak",           cal:271, protein:26,  carbs:0,   fat:18,  unit:"g"    },
  { id:"mince",   name:"Minced Beef",     cal:250, protein:26,  carbs:0,   fat:15,  unit:"g"    },
  { id:"rice",    name:"White Rice",      cal:130, protein:2.7, carbs:28,  fat:0.3, unit:"g"    },
  { id:"bread",   name:"Bread (slice)",   cal:80,  protein:3,   carbs:15,  fat:1,   unit:"slice"},
  { id:"whey",    name:"Whey Protein",    cal:120, protein:25,  carbs:3,   fat:1.5, unit:"scoop"},
  { id:"milk",    name:"Full Cream Milk", cal:61,  protein:3.2, carbs:4.8, fat:3.3, unit:"ml"   },
  { id:"oats",    name:"Oats",            cal:389, protein:17,  carbs:66,  fat:7,   unit:"g"    },
  { id:"banana",  name:"Banana",          cal:89,  protein:1.1, carbs:23,  fat:0.3, unit:"each" },
  { id:"apple",   name:"Apple",           cal:52,  protein:0.3, carbs:14,  fat:0.2, unit:"each" },
  { id:"yogurt",  name:"Greek Yogurt",    cal:97,  protein:9,   carbs:3.6, fat:5,   unit:"g"    },
  { id:"muesli",  name:"Muesli",          cal:370, protein:10,  carbs:64,  fat:8,   unit:"g"    },
  { id:"peanut",  name:"Peanut Butter",   cal:588, protein:25,  carbs:20,  fat:50,  unit:"g"    },
  { id:"tuna",    name:"Tuna (tin)",      cal:116, protein:26,  carbs:0,   fat:1,   unit:"g"    },
  { id:"pasta",   name:"Pasta (cooked)",  cal:131, protein:5,   carbs:25,  fat:1.1, unit:"g"    },
];

const REST_LABELS = { 60:"1 min", 90:"90 sec", 120:"2 min", 180:"3 min" };

const CLEAN_SCHEDULE = [
  { start:"2026-03-30", end:"2026-04-12", gap:2, label:"Phase 1 — Every 2nd day" },
  { start:"2026-04-13", end:"2026-04-26", gap:3, label:"Phase 2 — Every 3rd day" },
  { start:"2026-04-27", end:"2026-05-10", gap:4, label:"Phase 3 — Every 4th day" },
];

const TIMEFRAMES = {
  daily:    { label:"Daily",     color:"#e94560" },
  weekly:   { label:"Weekly",    color:"#f97316" },
  monthly:  { label:"Monthly",   color:"#8b5cf6" },
  biannual: { label:"6-Monthly", color:"#06b6d4" },
};

const GOAL_TYPES = {
  weight: { label:"Body Weight", icon:"⚖️", unit:"kg"   },
  lift:   { label:"Lift Target", icon:"🏋️", unit:"kg"   },
  streak: { label:"Streak",      icon:"🔥", unit:"days" },
  custom: { label:"Custom",      icon:"✏️", unit:""     },
};

const QUOTES = [
  "You're building the body you'll thank yourself for.",
  "Every rep is a deposit in your future.",
  "Joseph Shin didn't skip leg day. Neither do you.",
  "Progressive overload. Every. Single. Week.",
  "The pain you feel today is the strength you feel tomorrow.",
  "You're 15 and already building habits most people never do.",
  "Rest is part of the program. So is showing up.",
  "Small weights today. Big weights tomorrow.",
  "Discipline beats motivation every time.",
  "You don't need to be motivated. You just need to start.",
];

// ─── STORAGE ─────────────────────────────────────────────────────────────────

const db = {
  get: async (key) => {
    try {
      if (window.storage) {
        const r = await window.storage.get(key);
        if (r) return JSON.parse(r.value);
      }
    } catch {}
    try { const v = localStorage.getItem("ef_" + key); return v ? JSON.parse(v) : null; } catch {}
    return null;
  },
  set: async (key, val) => {
    const s = JSON.stringify(val);
    try { if (window.storage) await window.storage.set(key, s); } catch {}
    try { localStorage.setItem("ef_" + key, s); } catch {}
  },
};

// ─── UTILS ───────────────────────────────────────────────────────────────────

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};

const getDayNum = () => { const d = new Date().getDay(); return d === 0 ? 7 : d; };

const periodStart = (tf) => {
  const d = new Date();
  if (tf === "daily") return todayStr();
  if (tf === "weekly") { d.setDate(d.getDate() - d.getDay()); }
  else if (tf === "monthly") { d.setDate(1); }
  else if (tf === "biannual") { d.setMonth(d.getMonth() < 6 ? 0 : 6); d.setDate(1); }
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};

const cleanDaysForMonth = (year, month) => {
  const allowed = new Set();
  CLEAN_SCHEDULE.forEach(({ start, end, gap }) => {
    let d = new Date(start + "T00:00:00");
    const endD = new Date(end + "T00:00:00");
    while (d <= endD) {
      const [y, m] = d.toISOString().slice(0,10).split("-").map(Number);
      if (y === year && m === month + 1) allowed.add(d.getDate());
      d.setDate(d.getDate() + gap);
    }
  });
  return allowed;
};

const epley1rm = (weight, reps) =>
  reps <= 1 ? weight : Math.round(weight * (1 + reps / 30) * 10) / 10;

const perSetGoal = (ex, history) => {
  if (!history || history.length < 2) return null;
  const last = history[history.length - 1];
  if (!last?.setReps?.length) return null;
  const [lo, hi] = ex.repRange;
  return Array.from({ length: ex.sets }).map((_, i) => {
    const r = (last.setReps || [])[i];
    const w = parseFloat((last.setWeights || [])[i]) || parseFloat(last.weight) || ex.dw || 0;
    if (!r || r <= 0) return null;
    if (r >= hi) return { msg: "Add weight ↑", col: "#00ff88", prev: `was ${w}kg×${r}` };
    if (r >= lo) return { msg: `→ ${r + 1} reps`, col: "#ffd700", prev: `was ${r}` };
    return { msg: `Push to ${lo}`, col: "#f97316", prev: `was ${r}` };
  });
};

const overallGoal = (ex, history) => {
  if (!history || history.length < 2) return null;
  const last = history[history.length - 1];
  const valid = (last?.setReps || []).filter(r => r > 0);
  if (!valid.length) return null;
  const avg = valid.reduce((a, b) => a + b, 0) / valid.length;
  const [lo, hi] = ex.repRange;
  if (avg >= hi) return { msg: `All sets at ${hi}+ — add weight!`, col: "#00ff88", icon: "⬆️" };
  if (avg >= lo) return { msg: `Aim for ${Math.round(avg) + 1} reps/set`, col: "#ffd700", icon: "📈" };
  return { msg: `Push to ${lo} reps`, col: "#f97316", icon: "🎯" };
};

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.35, 0.7].forEach(delay => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = 880; osc.type = "sine";
      gain.gain.setValueAtTime(0.7, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.3);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.3);
    });
  } catch (e) {}
}

// ─── ICONS ───────────────────────────────────────────────────────────────────

function Icon({ name, size = 22 }) {
  const p = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  const icons = {
    dumbbell: <svg {...p}><path d="M6 4v16M18 4v16M8 8h8M8 16h8M4 6h4M16 6h4M4 18h4M16 18h4"/></svg>,
    scale:    <svg {...p}><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4M7 10l2 2 4-4 2 2"/></svg>,
    food:     <svg {...p}><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg>,
    timer:    <svg {...p}><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6M12 2v3"/></svg>,
    calendar: <svg {...p}><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
    goals:    <svg {...p}><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>,
    check:    <svg {...p} strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
    camera:   <svg {...p}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>,
    trash:    <svg {...p}><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2"/></svg>,
    chevron:  <svg {...p} strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>,
    plus:     <svg {...p} strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    swap:     <svg {...p}><path d="M7 16V4m0 0L3 8m4-4l4 4"/><path d="M17 8v12m0 0l4-4m-4 4l-4-4"/></svg>,
    close:    <svg {...p} strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    trophy:   <svg {...p}><path d="M6 9H4a2 2 0 0 1-2-2V5h4"/><path d="M18 9h2a2 2 0 0 0 2-2V5h-4"/><path d="M12 17v4"/><path d="M8 21h8"/><path d="M6 3h12v6a6 6 0 0 1-12 0V3z"/></svg>,
  };
  return icons[name] || null;
}

// ─── SWAP MODAL ──────────────────────────────────────────────────────────────

function SwapModal({ current, onSelect, onClose }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.85)", zIndex:200, display:"flex", alignItems:"flex-end" }} onClick={onClose}>
      <div style={{ background:"#111827", borderRadius:"20px 20px 0 0", padding:24, width:"100%", maxWidth:430, margin:"0 auto" }} onClick={e => e.stopPropagation()}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
          <div style={{ color:"#fff", fontWeight:700, fontSize:16 }}>Switch Today's Workout</div>
          <button onClick={onClose} style={{ background:"none", border:"none", color:"#6b7280", cursor:"pointer" }}><Icon name="close" size={20}/></button>
        </div>
        {Object.entries(ALL_WORKOUTS).map(([key, w]) => (
          <button key={key} onClick={() => onSelect(key)}
            style={{ width:"100%", background:current===key?"#1e3a5f":"#1f2937", border:`1px solid ${current===key?"#3b82f6":"#374151"}`, borderRadius:10, padding:"12px 16px", marginBottom:8, cursor:"pointer", textAlign:"left", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <span style={{ color:current===key?"#60a5fa":"#fff", fontWeight:current===key?700:400, fontSize:14 }}>{w.name}</span>
            {current===key && <span style={{ color:"#60a5fa", fontSize:12 }}>✓ Today</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── WORKOUT TAB ─────────────────────────────────────────────────────────────

function WorkoutTab() {
  const dayNum = getDayNum();
  const [dayMap, setDayMap] = useState(DEFAULT_DAYS);
  const [wKey, setWKey] = useState(DEFAULT_DAYS[dayNum]);
  const [showSwap, setShowSwap] = useState(false);
  const [logs, setLogs] = useState({});
  const [history, setHistory] = useState({});
  const [overrides, setOverrides] = useState({});
  const [saved, setSaved] = useState(false);
  const [expandedEx, setExpandedEx] = useState(null);
  const [editingEx, setEditingEx] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [newPRs, setNewPRs] = useState([]);

  useEffect(() => {
    (async () => {
      const dm = await db.get("dayMap") || DEFAULT_DAYS;
      const k = dm[dayNum] || DEFAULT_DAYS[dayNum];
      setDayMap(dm); setWKey(k);
      const t = await db.get(`workout:${todayStr()}`);
      if (t) setLogs(t);
      const h = await db.get("workout:history") || {};
      setHistory(h);
      const ov = await db.get("ex:overrides") || {};
      setOverrides(ov);
    })();
  }, [dayNum]);

  const workout = ALL_WORKOUTS[wKey] || ALL_WORKOUTS.rest;
  const exercises = workout.exercises;
  const isRest = wKey === "rest";

  const getEx = (ex) => ({ ...ex, ...(overrides[ex.id] || {}) });

  const swapWorkout = async (k) => {
    const dm = { ...dayMap, [dayNum]: k };
    setDayMap(dm); setWKey(k);
    await db.set("dayMap", dm);
    setLogs({}); setSaved(false); setShowSwap(false);
  };

  const updateSetRep = (id, i, val) => {
    setLogs(p => {
      const reps = [...(p[id]?.setReps || [])];
      reps[i] = val === "" ? "" : parseInt(val) || 0;
      return { ...p, [id]: { ...p[id], setReps: reps } };
    }); setSaved(false);
  };

  const updateSetWeight = (id, i, val) => {
    setLogs(p => {
      const sw = [...(p[id]?.setWeights || [])];
      sw[i] = val;
      return { ...p, [id]: { ...p[id], setWeights: sw } };
    }); setSaved(false);
  };

  const updateBilateral = (id, side, field, i, val) => {
    setLogs(p => {
      const sd = { ...(p[id]?.[`b_${side}`] || {}) };
      const arr = [...(sd[field] || [])];
      arr[i] = field === "setReps" ? (val === "" ? "" : parseInt(val) || 0) : val;
      sd[field] = arr;
      return { ...p, [id]: { ...p[id], [`b_${side}`]: sd } };
    }); setSaved(false);
  };

  const updateNotes = (id, val) => {
    setLogs(p => ({ ...p, [id]: { ...p[id], notes: val } })); setSaved(false);
  };

  const saveOverride = async (id, updates) => {
    const ov = { ...overrides, [id]: { ...(overrides[id] || {}), ...updates } };
    if (Object.keys(updates).length === 0) delete ov[id];
    setOverrides(ov); await db.set("ex:overrides", ov); setEditingEx(null);
  };

  const saveWorkout = async () => {
    const saveData = { ...logs, _wKey: wKey };
    await db.set(`workout:${todayStr()}`, saveData);
    const hist = await db.get("workout:history") || {};
    const prs = [];
    exercises.forEach(ex => {
      const log = logs[ex.id];
      if (!log) return;
      if (!hist[ex.id]) hist[ex.id] = [];
      const maxW = Math.max(0, ...(log.setWeights || []).map(w => parseFloat(w) || 0), parseFloat(log.weight) || 0);
      const prevMax = (hist[ex.id] || []).reduce((best, s) => {
        return Math.max(best, ...(s.setWeights || []).map(w => parseFloat(w) || 0), parseFloat(s.weight) || 0);
      }, 0);
      if (maxW > 0 && maxW > prevMax && prevMax > 0) prs.push({ name: ex.name, weight: maxW, prev: prevMax });
      hist[ex.id] = [...hist[ex.id].filter(e => e.date !== todayStr()), {
        date: todayStr(), weight: log.weight,
        setWeights: log.setWeights || [], setReps: log.setReps || []
      }].slice(-20);
    });
    await db.set("workout:history", hist);
    setHistory(hist);
    const s = await db.get("streak") || { count: 0, lastDate: null };
    const yday = new Date(); yday.setDate(yday.getDate() - 1);
    const yk = `${yday.getFullYear()}-${String(yday.getMonth()+1).padStart(2,"0")}-${String(yday.getDate()).padStart(2,"0")}`;
    const nc = s.lastDate === yk ? s.count + 1 : s.lastDate === todayStr() ? s.count : 1;
    await db.set("streak", { count: nc, lastDate: todayStr() });
    if (prs.length > 0) setNewPRs(prs);
    setSaved(true);
  };

  const quote = QUOTES[(new Date().getDay() + new Date().getDate()) % QUOTES.length];

  if (isRest) return (
    <div style={{ paddingBottom: 24 }}>
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"50vh", gap:16 }}>
        <div style={{ fontSize:64 }}>😴</div>
        <div style={{ color:"#fff", fontSize:22, fontFamily:"Bebas Neue, sans-serif", letterSpacing:2 }}>REST DAY</div>
        <div style={{ color:"#888", fontSize:14 }}>Recovery is part of the process</div>
      </div>
      <button onClick={() => setShowSwap(true)} style={{ width:"100%", background:"#111827", border:"1px dashed #374151", borderRadius:14, color:"#6b7280", padding:14, fontSize:14, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
        <Icon name="swap" size={16}/> Switch to a workout
      </button>
      {showSwap && <SwapModal current={wKey} onSelect={swapWorkout} onClose={() => setShowSwap(false)}/>}
    </div>
  );

  return (
    <div style={{ paddingBottom:24 }}>
      {/* PR celebration */}
      {newPRs.length > 0 && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.9)", zIndex:300, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }} onClick={() => setNewPRs([])}>
          <div style={{ background:"linear-gradient(135deg,#064e3b,#1a1a2e)", borderRadius:20, padding:28, width:"100%", maxWidth:360, textAlign:"center", border:"2px solid #00ff88" }}>
            <div style={{ fontSize:52, marginBottom:8 }}>🏆</div>
            <div style={{ color:"#00ff88", fontSize:26, fontFamily:"Bebas Neue, sans-serif", letterSpacing:3, marginBottom:12 }}>NEW PERSONAL RECORD!</div>
            {newPRs.map((pr, i) => (
              <div key={i} style={{ background:"rgba(0,255,136,0.1)", borderRadius:10, padding:"10px 16px", marginBottom:8 }}>
                <div style={{ color:"#fff", fontWeight:700 }}>{pr.name}</div>
                <div style={{ color:"#00ff88", fontSize:20, fontFamily:"Bebas Neue, sans-serif" }}>{pr.weight}kg <span style={{ color:"#6b7280", fontSize:13 }}>prev {pr.prev}kg</span></div>
              </div>
            ))}
            <div style={{ color:"#6b7280", fontSize:12, marginTop:12 }}>Tap to continue</div>
          </div>
        </div>
      )}

      {/* Edit exercise modal */}
      {editingEx && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.85)", zIndex:200, display:"flex", alignItems:"flex-end" }} onClick={() => setEditingEx(null)}>
          <div style={{ background:"#111827", borderRadius:"20px 20px 0 0", padding:24, width:"100%", maxWidth:430, margin:"0 auto" }} onClick={e => e.stopPropagation()}>
            <div style={{ color:"#fff", fontWeight:700, fontSize:16, marginBottom:4 }}>Customise: {editingEx.name}</div>
            <div style={{ color:"#4b5563", fontSize:12, marginBottom:16 }}>Changes saved permanently for this exercise</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
              {[
                { label:"SETS", field:"sets", placeholder:String(editingEx.sets), type:"number" },
                { label:"DEFAULT WEIGHT", field:"dw", placeholder:editingEx.dw!=null?String(editingEx.dw):"–", type:"number" },
                { label:"MIN REPS", field:"repMin", placeholder:String(editingEx.repRange[0]), type:"number" },
                { label:"MAX REPS", field:"repMax", placeholder:String(editingEx.repRange[1]), type:"number" },
              ].map(({ label, field, placeholder, type }) => (
                <div key={field}>
                  <div style={{ color:"#9ca3af", fontSize:10, fontWeight:700, marginBottom:6 }}>{label}</div>
                  <input type={type} value={editForm[field]||""} onChange={e => setEditForm(p => ({ ...p, [field]:e.target.value }))} placeholder={placeholder}
                    style={{ width:"100%", background:"#1f2937", border:"1px solid #374151", borderRadius:8, color:"#fff", padding:"10px 12px", fontSize:15, boxSizing:"border-box" }}/>
                </div>
              ))}
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <button onClick={() => {
                const u = {};
                if (editForm.sets) u.sets = parseInt(editForm.sets);
                if (editForm.dw !== undefined && editForm.dw !== "") u.dw = parseFloat(editForm.dw);
                if (editForm.repMin || editForm.repMax) u.repRange = [parseInt(editForm.repMin)||editingEx.repRange[0], parseInt(editForm.repMax)||editingEx.repRange[1]];
                saveOverride(editingEx.id, u);
              }} style={{ flex:1, background:"#e94560", border:"none", borderRadius:10, color:"#fff", padding:13, fontSize:14, fontWeight:700, cursor:"pointer" }}>Save</button>
              <button onClick={() => saveOverride(editingEx.id, {})} style={{ background:"#1f2937", border:"1px solid #374151", borderRadius:10, color:"#9ca3af", padding:"13px 14px", fontSize:13, cursor:"pointer" }}>Reset</button>
              <button onClick={() => setEditingEx(null)} style={{ background:"#1f2937", border:"1px solid #374151", borderRadius:10, color:"#9ca3af", padding:"13px 14px", fontSize:13, cursor:"pointer" }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ background:"linear-gradient(135deg,#1a1a2e,#16213e)", borderRadius:16, padding:"18px 16px", marginBottom:16, border:"1px solid #0f3460" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
          <div>
            <div style={{ color:"#e94560", fontSize:11, fontWeight:700, letterSpacing:3, textTransform:"uppercase", marginBottom:4 }}>Day {dayNum}</div>
            <div style={{ color:"#fff", fontSize:21, fontFamily:"Bebas Neue, sans-serif", letterSpacing:2 }}>{workout.name}</div>
          </div>
          <button onClick={() => setShowSwap(true)} style={{ background:"#0f3460", border:"none", borderRadius:8, color:"#60a5fa", padding:"6px 10px", cursor:"pointer", display:"flex", alignItems:"center", gap:4, fontSize:12, fontWeight:600 }}>
            <Icon name="swap" size={14}/> Change
          </button>
        </div>
        <div style={{ color:"#374151", fontSize:12, fontStyle:"italic", marginTop:10, paddingTop:10, borderTop:"1px solid #0f3460" }}>
          {`"${quote}"`}
        </div>
      </div>
      {showSwap && <SwapModal current={wKey} onSelect={swapWorkout} onClose={() => setShowSwap(false)}/>}

      {/* Exercises */}
      {exercises.map(rawEx => {
        const ex = getEx(rawEx);
        const log = logs[ex.id] || {};
        const hist = history[ex.id] || [];
        const og = overallGoal(ex, hist);
        const pg = perSetGoal(ex, hist);
        const lastS = hist[hist.length - 1];
        const isOpen = expandedEx === ex.id;
        const done = (log.setReps || []).filter(r => r > 0).length;
        const hasCustom = !!overrides[ex.id];

        return (
          <div key={ex.id} style={{ background:"#111827", borderRadius:14, marginBottom:10, border:`1px solid ${isOpen?"#e94560":"#1f2937"}`, overflow:"hidden" }}>
            <div onClick={() => setExpandedEx(isOpen ? null : ex.id)} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 16px", cursor:"pointer" }}>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                  <div style={{ color:"#fff", fontWeight:700, fontSize:15 }}>{ex.name}</div>
                  {hasCustom && <div style={{ background:"#1e3a5f", borderRadius:4, padding:"1px 5px", fontSize:9, color:"#60a5fa", fontWeight:700 }}>CUSTOM</div>}
                </div>
                <div style={{ color:"#6b7280", fontSize:12, marginTop:2 }}>{ex.sets} sets · {ex.repRange[0]}–{ex.repRange[1]} reps · {ex.unit}</div>
                {ex.warmup && <div style={{ color:"#4b5563", fontSize:11, marginTop:2 }}>⚡ {ex.warmup}</div>}
                {ex.note && <div style={{ color:"#4b5563", fontSize:11, marginTop:2 }}>{ex.note}</div>}
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                {done > 0 && <div style={{ background:done>=ex.sets?"#059669":"#e94560", borderRadius:6, padding:"3px 8px", fontSize:11, color:"#fff", fontWeight:700 }}>{done}/{ex.sets}</div>}
                <button onClick={e => { e.stopPropagation(); setEditingEx(rawEx); setEditForm({}); }} style={{ background:"none", border:"none", color:"#4b5563", cursor:"pointer", fontSize:14, padding:"2px 4px" }}>⚙️</button>
                <div style={{ color:"#6b7280", transform:isOpen?"rotate(90deg)":"none", transition:"0.2s" }}><Icon name="chevron" size={16}/></div>
              </div>
            </div>

            {isOpen && (
              <div style={{ padding:"0 16px 16px", borderTop:"1px solid #1f2937" }}>
                {og ? (
                  <div style={{ background:"#1a1a2e", borderRadius:8, padding:"8px 12px", margin:"12px 0", borderLeft:`3px solid ${og.col}` }}>
                    <div style={{ color:og.col, fontSize:13, fontWeight:700 }}>{og.icon} {og.msg}</div>
                  </div>
                ) : (
                  <div style={{ background:"#1a1a2e", borderRadius:8, padding:"8px 12px", margin:"12px 0" }}>
                    <div style={{ color:"#4b5563", fontSize:12 }}>📊 Log 2 sessions to unlock your progressive overload goal</div>
                  </div>
                )}

                {lastS && (
                  <div style={{ color:"#6b7280", fontSize:12, marginBottom:12 }}>
                    Last: {(lastS.setReps||[]).filter(r=>r>0).map((r,i) => {
                      const w = (lastS.setWeights||[])[i];
                      return w ? `${w}kg×${r}` : String(r);
                    }).join(", ")} reps
                  </div>
                )}

                {/* Sets */}
                <div style={{ marginBottom:14 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                    <div style={{ color:"#9ca3af", fontSize:11, fontWeight:700, letterSpacing:1 }}>
                      SETS {ex.bilateral && <span style={{ color:"#60a5fa", fontSize:9 }}>— L/R tracked</span>}
                    </div>
                    <div style={{ color:"#4b5563", fontSize:10 }}>Weight · Reps</div>
                  </div>

                  {ex.bilateral ? (
                    ["L","R"].map(side => (
                      <div key={side} style={{ marginBottom:10 }}>
                        <div style={{ color:"#60a5fa", fontSize:10, fontWeight:700, marginBottom:6 }}>{side === "L" ? "LEFT" : "RIGHT"}</div>
                        <div style={{ display:"flex", gap:6 }}>
                          {Array.from({ length: ex.sets }).map((_, i) => {
                            const sd = log[`b_${side}`] || {};
                            const rv = (sd.setReps||[])[i];
                            const wv = (sd.setWeights||[])[i];
                            const [lo,hi] = ex.repRange;
                            const above=rv>hi, inR=rv>=lo&&rv<=hi, below=rv>0&&rv<lo;
                            return (
                              <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", gap:3 }}>
                                <div style={{ color:"#6b7280", fontSize:10, textAlign:"center", fontWeight:700 }}>S{i+1}</div>
                                <input type="number" value={wv===undefined?"":wv} onChange={e=>updateBilateral(ex.id,side,"setWeights",i,e.target.value)} placeholder={ex.dw!=null?String(ex.dw):"–"}
                                  style={{ width:"100%", textAlign:"center", background:"#1f2937", border:"1px solid #374151", borderRadius:6, color:"#e2b96f", padding:"5px 2px", fontSize:12, fontWeight:700, boxSizing:"border-box" }}/>
                                <input type="number" value={rv===undefined?"":rv} onChange={e=>updateBilateral(ex.id,side,"setReps",i,e.target.value)} placeholder="–"
                                  style={{ width:"100%", textAlign:"center", background:above?"#064e3b":inR?"#1a2e1a":below?"#2d1a1a":"#1f2937", border:`1px solid ${above?"#059669":inR?"#16a34a":below?"#dc2626":"#374151"}`, borderRadius:6, color:above?"#00ff88":inR?"#4ade80":below?"#f87171":"#fff", padding:"7px 2px", fontSize:15, fontWeight:700, boxSizing:"border-box" }}/>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ display:"flex", gap:6 }}>
                      {Array.from({ length: ex.sets }).map((_, i) => {
                        const rv = (log.setReps||[])[i];
                        const wv = (log.setWeights||[])[i];
                        const [lo,hi] = ex.repRange;
                        const above=rv>hi, inR=rv>=lo&&rv<=hi, below=rv>0&&rv<lo;
                        const sg = pg?.[i];
                        return (
                          <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", gap:4 }}>
                            <div style={{ color:"#6b7280", fontSize:10, textAlign:"center", fontWeight:700 }}>S{i+1}</div>
                            <input type="number" value={wv===undefined?"":wv} onChange={e=>updateSetWeight(ex.id,i,e.target.value)} placeholder={ex.dw!=null?String(ex.dw):"–"}
                              style={{ width:"100%", textAlign:"center", background:"#1f2937", border:"1px solid #374151", borderRadius:6, color:"#e2b96f", padding:"6px 2px", fontSize:13, fontWeight:700, boxSizing:"border-box" }}/>
                            <input type="number" value={rv===undefined?"":rv} onChange={e=>updateSetRep(ex.id,i,e.target.value)} placeholder="–"
                              style={{ width:"100%", textAlign:"center", background:above?"#064e3b":inR?"#1a2e1a":below?"#2d1a1a":"#1f2937", border:`1px solid ${above?"#059669":inR?"#16a34a":below?"#dc2626":"#374151"}`, borderRadius:6, color:above?"#00ff88":inR?"#4ade80":below?"#f87171":"#fff", padding:"8px 2px", fontSize:16, fontWeight:700, boxSizing:"border-box" }}/>
                            {sg && <div style={{ color:sg.col, fontSize:9, textAlign:"center", fontWeight:700 }}>{sg.msg}</div>}
                          </div>
                        );
                      })}
                    </div>
                  )}
                  <div style={{ display:"flex", gap:8, marginTop:6 }}>
                    <span style={{ color:"#e2b96f", fontSize:10 }}>■ Weight</span>
                    <span style={{ color:"#4ade80", fontSize:10 }}>■ In range</span>
                    <span style={{ color:"#00ff88", fontSize:10 }}>■ Above → add weight</span>
                  </div>
                </div>

                <div style={{ marginBottom:10 }}>
                  <div style={{ color:"#9ca3af", fontSize:11, fontWeight:700, letterSpacing:1, marginBottom:4 }}>NOTES</div>
                  <input value={log.notes||""} onChange={e=>updateNotes(ex.id,e.target.value)} placeholder="How did it feel?"
                    style={{ width:"100%", background:"#1f2937", border:"1px solid #374151", borderRadius:8, color:"#fff", padding:"10px 12px", fontSize:14, boxSizing:"border-box" }}/>
                </div>
                <div style={{ color:"#6b7280", fontSize:12 }}>⏱ Rest: {REST_LABELS[ex.restTime]}</div>
              </div>
            )}
          </div>
        );
      })}

      <button onClick={saveWorkout} style={{ width:"100%", background:saved?"#059669":"#e94560", color:"#fff", border:"none", borderRadius:14, padding:16, fontSize:16, fontWeight:700, cursor:"pointer", marginTop:8, display:"flex", alignItems:"center", justifyContent:"center", gap:8, fontFamily:"Bebas Neue, sans-serif", letterSpacing:2 }}>
        {saved ? <><Icon name="check" size={18}/> SAVED</> : "SAVE WORKOUT"}
      </button>
    </div>
  );
}

// ─── WEIGHT TAB ───────────────────────────────────────────────────────────────

function WeightTab() {
  const [entries, setEntries] = useState([]);
  const [inputW, setInputW] = useState("");
  const [photo, setPhoto] = useState(null);
  const fileRef = useRef();
  const canvasRef = useRef();

  useEffect(() => { (async () => { const d = await db.get("weight:history"); if (d) setEntries(d); })(); }, []);
  useEffect(() => { drawChart(); }, [entries]);

  const addEntry = async () => {
    if (!inputW) return;
    const updated = [...entries.filter(e => e.date !== todayStr()), { date:todayStr(), weight:parseFloat(inputW), photo }].sort((a,b) => a.date.localeCompare(b.date));
    setEntries(updated); await db.set("weight:history", updated); setInputW(""); setPhoto(null);
  };

  const handlePhoto = e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = ev => setPhoto(ev.target.result); r.readAsDataURL(f);
  };

  const drawChart = () => {
    const canvas = canvasRef.current; if (!canvas || entries.length < 1) return;
    const ctx = canvas.getContext("2d"); const W = canvas.width, H = canvas.height;
    ctx.clearRect(0,0,W,H);
    const weights = entries.map(e => e.weight);
    const minW = Math.min(...weights)-1, maxW = Math.max(...weights)+1;
    const pad = { l:40, r:16, t:16, b:32 };
    const cW = W-pad.l-pad.r, cH = H-pad.t-pad.b;
    ctx.strokeStyle = "#1f2937"; ctx.lineWidth = 1;
    for (let i=0;i<=4;i++) {
      const y = pad.t+(cH/4)*i;
      ctx.beginPath(); ctx.moveTo(pad.l,y); ctx.lineTo(W-pad.r,y); ctx.stroke();
      ctx.fillStyle="#6b7280"; ctx.font="10px sans-serif"; ctx.textAlign="right";
      ctx.fillText((maxW-((maxW-minW)/4)*i).toFixed(1), pad.l-4, y+4);
    }
    if (entries.length < 2) {
      ctx.fillStyle="#e94560"; ctx.beginPath(); ctx.arc(pad.l+cW/2,pad.t+cH/2,5,0,Math.PI*2); ctx.fill(); return;
    }
    const g = ctx.createLinearGradient(0,0,W,0); g.addColorStop(0,"#e94560"); g.addColorStop(1,"#f97316");
    ctx.strokeStyle=g; ctx.lineWidth=2.5; ctx.lineJoin="round"; ctx.beginPath();
    entries.forEach((e,i) => { const x=pad.l+(i/(entries.length-1))*cW, y=pad.t+cH-((e.weight-minW)/(maxW-minW))*cH; i===0?ctx.moveTo(x,y):ctx.lineTo(x,y); }); ctx.stroke();
    const ag = ctx.createLinearGradient(0,pad.t,0,H); ag.addColorStop(0,"rgba(233,69,96,0.3)"); ag.addColorStop(1,"rgba(233,69,96,0)");
    ctx.fillStyle=ag; ctx.beginPath();
    entries.forEach((e,i) => { const x=pad.l+(i/(entries.length-1))*cW, y=pad.t+cH-((e.weight-minW)/(maxW-minW))*cH; i===0?ctx.moveTo(x,y):ctx.lineTo(x,y); });
    ctx.lineTo(pad.l+cW,pad.t+cH); ctx.lineTo(pad.l,pad.t+cH); ctx.closePath(); ctx.fill();
    entries.forEach((e,i) => {
      const x=pad.l+(i/(entries.length-1))*cW, y=pad.t+cH-((e.weight-minW)/(maxW-minW))*cH;
      ctx.fillStyle="#e94560"; ctx.beginPath(); ctx.arc(x,y,4,0,Math.PI*2); ctx.fill();
      ctx.fillStyle="#fff"; ctx.beginPath(); ctx.arc(x,y,2,0,Math.PI*2); ctx.fill();
      if (entries.length<=7||i%Math.ceil(entries.length/6)===0) { ctx.fillStyle="#6b7280"; ctx.font="9px sans-serif"; ctx.textAlign="center"; ctx.fillText(e.date.slice(5),x,H-6); }
    });
  };

  const latest = entries[entries.length-1], first = entries[0];
  const gained = latest && first ? (latest.weight-first.weight).toFixed(1) : null;

  return (
    <div style={{ paddingBottom:24 }}>
      <div style={{ background:"linear-gradient(135deg,#1a1a2e,#16213e)", borderRadius:16, padding:"20px 16px", marginBottom:16, border:"1px solid #0f3460" }}>
        <div style={{ color:"#e94560", fontSize:12, fontWeight:700, letterSpacing:3, textTransform:"uppercase", marginBottom:8 }}>Body Weight</div>
        <div style={{ display:"flex", gap:24 }}>
          {latest && <div><div style={{ color:"#fff", fontSize:28, fontFamily:"Bebas Neue, sans-serif" }}>{latest.weight} kg</div><div style={{ color:"#6b7280", fontSize:11 }}>Current</div></div>}
          {gained && <div><div style={{ color:gained>0?"#00ff88":"#ff6b6b", fontSize:28, fontFamily:"Bebas Neue, sans-serif" }}>{gained>0?"+":""}{gained} kg</div><div style={{ color:"#6b7280", fontSize:11 }}>Total gained</div></div>}
        </div>
      </div>
      <div style={{ background:"#111827", borderRadius:14, padding:16, marginBottom:16, border:"1px solid #1f2937" }}>
        <div style={{ color:"#9ca3af", fontSize:12, fontWeight:700, letterSpacing:2, marginBottom:12 }}>LOG TODAY</div>
        <div style={{ display:"flex", gap:10, marginBottom:12 }}>
          <input type="number" step="0.1" value={inputW} onChange={e=>setInputW(e.target.value)} placeholder="68.0 kg"
            style={{ flex:1, background:"#1f2937", border:"1px solid #374151", borderRadius:8, color:"#fff", padding:"12px", fontSize:18, boxSizing:"border-box" }}/>
          <button onClick={addEntry} style={{ background:"#e94560", border:"none", borderRadius:8, color:"#fff", padding:"0 20px", cursor:"pointer", fontWeight:700 }}>ADD</button>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <button onClick={() => fileRef.current.click()} style={{ background:"#1f2937", border:"1px solid #374151", borderRadius:8, color:"#9ca3af", padding:"10px 14px", cursor:"pointer", display:"flex", alignItems:"center", gap:6, fontSize:13 }}>
            <Icon name="camera" size={16}/> Add Progress Photo
          </button>
          {photo && <div style={{ color:"#00ff88", fontSize:12 }}>✓ Ready</div>}
          <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display:"none" }}/>
        </div>
      </div>
      <div style={{ background:"#111827", borderRadius:14, padding:16, marginBottom:16, border:"1px solid #1f2937" }}>
        <div style={{ color:"#9ca3af", fontSize:12, fontWeight:700, letterSpacing:2, marginBottom:12 }}>PROGRESS</div>
        {entries.length === 0 ? <div style={{ color:"#4b5563", textAlign:"center", padding:"30px 0" }}>No entries yet</div>
          : <canvas ref={canvasRef} width={340} height={180} style={{ width:"100%", height:"auto" }}/>}
      </div>
      <div style={{ background:"#111827", borderRadius:14, padding:16, border:"1px solid #1f2937" }}>
        <div style={{ color:"#9ca3af", fontSize:12, fontWeight:700, letterSpacing:2, marginBottom:12 }}>HISTORY</div>
        {[...entries].reverse().slice(0,10).map((e,i) => (
          <div key={i} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderBottom:"1px solid #1f2937" }}>
            {e.photo ? <img src={e.photo} style={{ width:44, height:44, borderRadius:8, objectFit:"cover" }}/> : <div style={{ width:44, height:44, borderRadius:8, background:"#1f2937", display:"flex", alignItems:"center", justifyContent:"center", color:"#4b5563" }}><Icon name="camera" size={16}/></div>}
            <div><div style={{ color:"#fff", fontWeight:700 }}>{e.weight} kg</div><div style={{ color:"#6b7280", fontSize:12 }}>{e.date}</div></div>
          </div>
        ))}
        {entries.length === 0 && <div style={{ color:"#4b5563", textAlign:"center", padding:16 }}>No entries yet</div>}
      </div>
    </div>
  );
}

// ─── NUTRITION TAB ────────────────────────────────────────────────────────────

function NutritionTab() {
  const [meals, setMeals] = useState([]);
  const [selFood, setSelFood] = useState(FOODS[0].id);
  const [qty, setQty] = useState("");

  useEffect(() => { (async () => { const d = await db.get(`nutrition:${todayStr()}`); if (d) setMeals(d); })(); }, []);

  const food = FOODS.find(f => f.id === selFood);

  const addMeal = async () => {
    if (!qty) return;
    const q = parseFloat(qty);
    const m = food.unit==="g"||food.unit==="ml" ? q/100 : q;
    const entry = { name:food.name, qty:q, unit:food.unit, cal:Math.round(food.cal*m), protein:Math.round(food.protein*m*10)/10, carbs:Math.round(food.carbs*m*10)/10, fat:Math.round(food.fat*m*10)/10, time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) };
    const updated = [...meals, entry];
    setMeals(updated); await db.set(`nutrition:${todayStr()}`, updated); setQty("");
  };

  const removeMeal = async (i) => {
    const updated = meals.filter((_,idx) => idx !== i);
    setMeals(updated); await db.set(`nutrition:${todayStr()}`, updated);
  };

  const totals = meals.reduce((a,m) => ({ cal:a.cal+m.cal, protein:a.protein+m.protein, carbs:a.carbs+m.carbs, fat:a.fat+m.fat }), { cal:0, protein:0, carbs:0, fat:0 });

  const Bar = ({ pct, color }) => (
    <div style={{ background:"#1f2937", borderRadius:4, height:8, overflow:"hidden", marginTop:4 }}>
      <div style={{ width:`${Math.min(pct,100)}%`, background:color, height:"100%", borderRadius:4, transition:"width 0.4s" }}/>
    </div>
  );

  return (
    <div style={{ paddingBottom:24 }}>
      <div style={{ background:"linear-gradient(135deg,#1a1a2e,#16213e)", borderRadius:16, padding:"20px 16px", marginBottom:16, border:"1px solid #0f3460" }}>
        <div style={{ color:"#e94560", fontSize:12, fontWeight:700, letterSpacing:3, textTransform:"uppercase", marginBottom:12 }}>Today's Nutrition</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <div>
            <div style={{ display:"flex", justifyContent:"space-between" }}><span style={{ color:"#9ca3af", fontSize:12 }}>Calories</span><span style={{ color:totals.cal>=4000?"#00ff88":"#fff", fontSize:12, fontWeight:700 }}>{totals.cal} / 4000</span></div>
            <Bar pct={(totals.cal/4000)*100} color={totals.cal>=4000?"#00ff88":"#e94560"}/>
          </div>
          <div>
            <div style={{ display:"flex", justifyContent:"space-between" }}><span style={{ color:"#9ca3af", fontSize:12 }}>Protein</span><span style={{ color:totals.protein>=150?"#00ff88":"#fff", fontSize:12, fontWeight:700 }}>{totals.protein}g / 150g</span></div>
            <Bar pct={(totals.protein/150)*100} color={totals.protein>=150?"#00ff88":"#f97316"}/>
          </div>
        </div>
        <div style={{ display:"flex", gap:16, marginTop:12 }}>
          <span style={{ color:"#6b7280", fontSize:12 }}>Carbs: <span style={{ color:"#fff" }}>{totals.carbs}g</span></span>
          <span style={{ color:"#6b7280", fontSize:12 }}>Fat: <span style={{ color:"#fff" }}>{totals.fat}g</span></span>
        </div>
      </div>
      <div style={{ background:"#111827", borderRadius:14, padding:16, marginBottom:16, border:"1px solid #1f2937" }}>
        <div style={{ color:"#9ca3af", fontSize:12, fontWeight:700, letterSpacing:2, marginBottom:12 }}>ADD FOOD</div>
        <select value={selFood} onChange={e => setSelFood(e.target.value)} style={{ width:"100%", background:"#1f2937", border:"1px solid #374151", borderRadius:8, color:"#fff", padding:"10px 12px", fontSize:14, marginBottom:8, boxSizing:"border-box" }}>
          {FOODS.map(f => <option key={f.id} value={f.id}>{f.name} (per {f.unit==="g"||f.unit==="ml"?"100"+f.unit:f.unit})</option>)}
        </select>
        <div style={{ color:"#4b5563", fontSize:12, marginBottom:10 }}>Per {food.unit==="g"||food.unit==="ml"?"100"+food.unit:food.unit}: {food.cal} cal · {food.protein}g protein</div>
        <div style={{ display:"flex", gap:10 }}>
          <input type="number" value={qty} onChange={e=>setQty(e.target.value)} placeholder={food.unit==="g"?"grams":food.unit==="ml"?"ml":"qty"}
            style={{ flex:1, background:"#1f2937", border:"1px solid #374151", borderRadius:8, color:"#fff", padding:"12px", fontSize:16, boxSizing:"border-box" }}/>
          <button onClick={addMeal} style={{ background:"#e94560", border:"none", borderRadius:8, color:"#fff", padding:"0 20px", cursor:"pointer", fontWeight:700 }}>ADD</button>
        </div>
      </div>
      <div style={{ background:"#111827", borderRadius:14, padding:16, border:"1px solid #1f2937" }}>
        <div style={{ color:"#9ca3af", fontSize:12, fontWeight:700, letterSpacing:2, marginBottom:12 }}>TODAY'S MEALS</div>
        {meals.length === 0 && <div style={{ color:"#4b5563", textAlign:"center", padding:"20px 0", fontSize:13 }}>No food logged yet</div>}
        {meals.map((m,i) => (
          <div key={i} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"10px 0", borderBottom:"1px solid #1f2937" }}>
            <div><div style={{ color:"#fff", fontWeight:600 }}>{m.name}</div><div style={{ color:"#6b7280", fontSize:12 }}>{m.qty}{m.unit} · {m.time}</div></div>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ textAlign:"right" }}><div style={{ color:"#e94560", fontWeight:700 }}>{m.cal} cal</div><div style={{ color:"#f97316", fontSize:12 }}>{m.protein}g</div></div>
              <button onClick={() => removeMeal(i)} style={{ background:"none", border:"none", color:"#4b5563", cursor:"pointer" }}><Icon name="trash" size={16}/></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── TIMER TAB ────────────────────────────────────────────────────────────────

function TimerTab() {
  const dayNum = getDayNum();
  const [dayMap, setDayMap] = useState(DEFAULT_DAYS);
  const wKey = dayMap[dayNum] || DEFAULT_DAYS[dayNum];
  const workout = ALL_WORKOUTS[wKey] || ALL_WORKOUTS.rest;
  const exList = workout.exercises.length > 0 ? workout.exercises : ALL_EXERCISES;
  const unique = [...new Map(exList.map(e => [e.name, e])).values()];

  useEffect(() => { (async () => { const dm = await db.get("dayMap") || DEFAULT_DAYS; setDayMap(dm); })(); }, []);

  const [sel, setSel] = useState(unique[0] || ALL_EXERCISES[0]);
  const [timeLeft, setTimeLeft] = useState(null);
  const [duration, setDuration] = useState(null);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const startRef = useRef(null);
  const durRef = useRef(null);
  const intervalRef = useRef(null);
  const wakeLockRef = useRef(null);

  useEffect(() => {
    if (unique.length > 0) setSel(unique[0]);
  }, [wKey]);

  const clearTimer = () => { if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; } };
  const releaseLock = () => { if (wakeLockRef.current) { wakeLockRef.current.release().catch(()=>{}); wakeLockRef.current = null; } };

  const remaining = () => startRef.current && durRef.current ? Math.max(durRef.current - Math.floor((Date.now()-startRef.current)/1000), 0) : 0;

  const startTimer = async (dur) => {
    clearTimer(); releaseLock();
    durRef.current = dur; startRef.current = Date.now();
    setDuration(dur); setTimeLeft(dur); setRunning(true); setFinished(false);
    intervalRef.current = setInterval(() => {
      const r = remaining();
      setTimeLeft(r);
      if (r <= 0) { clearTimer(); releaseLock(); setRunning(false); setFinished(true); playBeep(); }
    }, 500);
    try { if (navigator.wakeLock) wakeLockRef.current = await navigator.wakeLock.request("screen"); } catch {}
  };

  const stopTimer = () => {
    clearTimer(); releaseLock();
    setRunning(false); setFinished(false); setTimeLeft(null);
    startRef.current = null; durRef.current = null;
  };

  useEffect(() => {
    const onVisible = () => {
      if (!running || !startRef.current) return;
      const r = remaining();
      setTimeLeft(r);
      if (r <= 0) { clearTimer(); releaseLock(); setRunning(false); setFinished(true); playBeep(); }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => { document.removeEventListener("visibilitychange", onVisible); clearTimer(); };
  }, [running]);

  const pct = timeLeft !== null && duration ? (timeLeft / duration) * 100 : 100;
  const R = 78, C = 2 * Math.PI * R;
  const display = finished ? "DONE!" : timeLeft !== null ? `${Math.floor(timeLeft/60)}:${(timeLeft%60).toString().padStart(2,"0")}` : sel ? REST_LABELS[sel.restTime] : "–";

  return (
    <div style={{ paddingBottom:24 }}>
      <div style={{ background:"linear-gradient(135deg,#1a1a2e,#16213e)", borderRadius:16, padding:"20px 16px", marginBottom:16, border:"1px solid #0f3460" }}>
        <div style={{ color:"#e94560", fontSize:12, fontWeight:700, letterSpacing:3, textTransform:"uppercase", marginBottom:4 }}>Rest Timer</div>
        <div style={{ color:"#6b7280", fontSize:13 }}>Today: <span style={{ color:"#fff", fontWeight:600 }}>{workout.name}</span></div>
      </div>
      <div style={{ background:"#111827", borderRadius:14, padding:16, marginBottom:12, border:"1px solid #1f2937" }}>
        <select value={sel?.name||""} onChange={e => { setSel(unique.find(u=>u.name===e.target.value)); stopTimer(); }}
          style={{ width:"100%", background:"#1f2937", border:"1px solid #374151", borderRadius:8, color:"#fff", padding:"10px 12px", fontSize:14, boxSizing:"border-box" }}>
          {unique.map(ex => <option key={ex.id} value={ex.name}>{ex.name} — {REST_LABELS[ex.restTime]}</option>)}
        </select>
      </div>
      <div style={{ display:"flex", gap:8, marginBottom:16 }}>
        {[60,90,120,180].map(s => (
          <button key={s} onClick={() => startTimer(s)}
            style={{ flex:1, background:duration===s&&running?"#e94560":"#111827", border:`1px solid ${duration===s&&running?"#e94560":"#374151"}`, borderRadius:10, color:"#fff", padding:"8px 0", fontSize:11, fontWeight:700, cursor:"pointer" }}>
            {REST_LABELS[s]}
          </button>
        ))}
      </div>
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", padding:"16px 0 24px" }}>
        <svg width={180} height={180} style={{ transform:"rotate(-90deg)" }}>
          <circle cx={90} cy={90} r={R} fill="none" stroke="#1f2937" strokeWidth={10}/>
          <circle cx={90} cy={90} r={R} fill="none" stroke={finished?"#00ff88":"#e94560"} strokeWidth={10}
            strokeDasharray={`${(pct/100)*C} ${C}`} strokeLinecap="round" style={{ transition:"stroke-dasharray 0.5s linear" }}/>
        </svg>
        <div style={{ marginTop:-118, fontSize:52, fontFamily:"Bebas Neue, sans-serif", color:finished?"#00ff88":"#fff", letterSpacing:2 }}>{display}</div>
        <div style={{ marginTop:66, color:"#6b7280", fontSize:13 }}>{sel?.name}</div>
      </div>
      <div style={{ display:"flex", gap:12 }}>
        <button onClick={running ? stopTimer : () => startTimer(sel?.restTime || 90)}
          style={{ flex:1, background:running?"#1f2937":finished?"#059669":"#e94560", border:running?"1px solid #374151":"none", color:"#fff", borderRadius:14, padding:16, fontSize:16, fontWeight:700, cursor:"pointer", fontFamily:"Bebas Neue, sans-serif", letterSpacing:2 }}>
          {running ? "STOP" : finished ? "AGAIN" : "START REST"}
        </button>
        {timeLeft !== null && !running && (
          <button onClick={stopTimer} style={{ background:"#1f2937", border:"1px solid #374151", color:"#9ca3af", borderRadius:14, padding:"16px 20px", fontSize:14, cursor:"pointer" }}>Reset</button>
        )}
      </div>
    </div>
  );
}

// ─── GOALS / PR TAB ───────────────────────────────────────────────────────────

function GoalsTab() {
  const [goals, setGoals] = useState([]);
  const [prs, setPrs] = useState([]);
  const [dayPlan, setDayPlan] = useState("");
  const [wHistory, setWHistory] = useState([]);
  const [exHistory, setExHistory] = useState({});
  const [streak, setStreak] = useState(0);
  const [activeTf, setActiveTf] = useState("daily");
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalForm, setGoalForm] = useState({ type:"custom", title:"", target:"", timeframe:"daily", exercise:"" });
  const [showPRForm, setShowPRForm] = useState(false);
  const [prForm, setPrForm] = useState({ exercise:"", customEx:"", weight:"", reps:"", date:todayStr(), note:"" });
  const [activeSection, setActiveSection] = useState("prs"); // "prs" or "goals"

  useEffect(() => {
    (async () => {
      try {
        const g = await db.get("goals:all") || [];
        const p = await db.get("prs:all") || [];
        const dp = await db.get(`dayplan:${todayStr()}`) || "";
        const wh = await db.get("weight:history") || [];
        const eh = await db.get("workout:history") || {};
        const s = await db.get("streak") || { count:0 };
        const reset = g.map(goal => {
          const curr = periodStart(goal.timeframe);
          return goal.pStart !== curr ? { ...goal, done:false, pStart:curr } : goal;
        });
        setGoals(reset); setPrs(p); setDayPlan(dp); setWHistory(wh); setExHistory(eh); setStreak(s.count);
        if (JSON.stringify(reset) !== JSON.stringify(g)) await db.set("goals:all", reset);
      } catch (e) { console.error(e); }
    })();
  }, []);

  const saveDayPlan = async val => { setDayPlan(val); await db.set(`dayplan:${todayStr()}`, val); };

  // ── PR functions
  const addPR = async () => {
    const exName = prForm.exercise === "custom" ? prForm.customEx : prForm.exercise;
    if (!exName || !prForm.weight) return;
    const reps = parseInt(prForm.reps) || 1;
    const weight = parseFloat(prForm.weight);
    const est1rm = reps > 1 ? epley1rm(weight, reps) : null;
    const newPR = { id:Date.now(), exercise:exName, weight, reps, date:prForm.date||todayStr(), note:prForm.note, est1rm };
    const updated = [...prs, newPR].sort((a,b) => b.date.localeCompare(a.date));
    setPrs(updated); await db.set("prs:all", updated);
    setPrForm({ exercise:"", customEx:"", weight:"", reps:"", date:todayStr(), note:"" });
    setShowPRForm(false);
  };

  const deletePR = async (id) => {
    const updated = prs.filter(p => p.id !== id);
    setPrs(updated); await db.set("prs:all", updated);
  };

  const bestPRs = Object.values(prs.reduce((acc, pr) => {
    if (!acc[pr.exercise] || pr.weight > acc[pr.exercise].weight) acc[pr.exercise] = pr;
    return acc;
  }, {})).sort((a,b) => a.exercise.localeCompare(b.exercise));

  // ── Goal functions
  const addGoal = async () => {
    if (!goalForm.title.trim()) return;
    const newGoal = { id:Date.now(), ...goalForm, title:goalForm.title.trim(), pStart:periodStart(goalForm.timeframe), done:false };
    const updated = [...goals, newGoal];
    setGoals(updated); await db.set("goals:all", updated);
    setGoalForm({ type:"custom", title:"", target:"", timeframe:"daily", exercise:"" });
    setShowGoalForm(false);
  };

  const toggleGoal = async (id) => {
    const updated = goals.map(g => g.id===id ? { ...g, done:!g.done } : g);
    setGoals(updated); await db.set("goals:all", updated);
  };

  const deleteGoal = async (id) => {
    const updated = goals.filter(g => g.id !== id);
    setGoals(updated); await db.set("goals:all", updated);
  };

  const getProgress = (goal) => {
    if (goal.type==="weight" && goal.target) {
      const latest = wHistory[wHistory.length-1]; if (!latest) return null;
      return { current:`${latest.weight}kg`, pct:Math.min((latest.weight/parseFloat(goal.target))*100,100), done:latest.weight>=parseFloat(goal.target) };
    }
    if (goal.type==="streak" && goal.target) {
      return { current:`${streak} days`, pct:Math.min((streak/parseFloat(goal.target))*100,100), done:streak>=parseFloat(goal.target) };
    }
    if (goal.type==="lift" && goal.target && goal.exercise) {
      const h = exHistory[goal.exercise] || []; const last = h[h.length-1]; if (!last) return null;
      const cur = parseFloat(last.weight)||0; const tgt = parseFloat(goal.target);
      return { current:`${cur}kg`, pct:Math.min((cur/tgt)*100,100), done:cur>=tgt };
    }
    return null;
  };

  const tfGoals = goals.filter(g => g.timeframe === activeTf);
  const tfColor = TIMEFRAMES[activeTf]?.color || "#e94560";

  return (
    <div style={{ paddingBottom:24 }}>
      {/* Day plan */}
      <div style={{ background:"linear-gradient(135deg,#1a1a2e,#16213e)", borderRadius:16, padding:16, marginBottom:16, border:"1px solid #0f3460" }}>
        <div style={{ color:"#e94560", fontSize:11, fontWeight:700, letterSpacing:3, textTransform:"uppercase", marginBottom:8 }}>
          {new Date().toLocaleDateString("en-AU",{weekday:"long",day:"numeric",month:"short"})}
        </div>
        <textarea value={dayPlan} onChange={e=>saveDayPlan(e.target.value)} placeholder="Plan for today..."
          style={{ width:"100%", background:"#0f172a", border:"1px solid #1e3a5f", borderRadius:8, color:"#fff", padding:"12px", fontSize:14, resize:"none", minHeight:72, boxSizing:"border-box", fontFamily:"DM Sans, sans-serif" }}/>
      </div>

      {/* Section toggle */}
      <div style={{ display:"flex", gap:8, marginBottom:16 }}>
        {[["prs","🏆 PRs"],["goals","✅ Goals"]].map(([k,label]) => (
          <button key={k} onClick={() => setActiveSection(k)}
            style={{ flex:1, background:activeSection===k?"#7c3aed":"#111827", border:`1px solid ${activeSection===k?"#7c3aed":"#374151"}`, borderRadius:10, color:"#fff", padding:"10px 0", fontSize:13, fontWeight:700, cursor:"pointer" }}>
            {label}
          </button>
        ))}
      </div>

      {/* ── PR SECTION ── */}
      {activeSection === "prs" && (
        <div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
            <div style={{ color:"#a78bfa", fontSize:12, fontWeight:700, letterSpacing:2, textTransform:"uppercase" }}>Personal Records</div>
            <button onClick={() => setShowPRForm(p=>!p)}
              style={{ background:"#7c3aed", border:"none", borderRadius:8, color:"#fff", padding:"6px 14px", fontSize:12, fontWeight:700, cursor:"pointer" }}>
              {showPRForm ? "Cancel" : "+ Log PR"}
            </button>
          </div>

          {showPRForm && (
            <div style={{ background:"#111827", borderRadius:14, padding:16, marginBottom:16, border:"1px solid #4c1d95" }}>
              <div style={{ marginBottom:10 }}>
                <div style={{ color:"#9ca3af", fontSize:10, fontWeight:700, marginBottom:6 }}>EXERCISE</div>
                <select value={prForm.exercise} onChange={e=>setPrForm(p=>({...p,exercise:e.target.value}))}
                  style={{ width:"100%", background:"#1f2937", border:"1px solid #374151", borderRadius:8, color:"#fff", padding:"9px 10px", fontSize:13, boxSizing:"border-box" }}>
                  <option value="">Select exercise</option>
                  {ALL_EXERCISES.map(ex => <option key={ex.id} value={ex.name}>{ex.name}</option>)}
                  <option value="custom">Custom / other...</option>
                </select>
              </div>
              {prForm.exercise === "custom" && (
                <div style={{ marginBottom:10 }}>
                  <input value={prForm.customEx} onChange={e=>setPrForm(p=>({...p,customEx:e.target.value}))} placeholder="Exercise name"
                    style={{ width:"100%", background:"#1f2937", border:"1px solid #374151", borderRadius:8, color:"#fff", padding:"9px 10px", fontSize:13, boxSizing:"border-box" }}/>
                </div>
              )}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:10 }}>
                <div>
                  <div style={{ color:"#9ca3af", fontSize:10, fontWeight:700, marginBottom:6 }}>WEIGHT (kg)</div>
                  <input type="number" value={prForm.weight} onChange={e=>setPrForm(p=>({...p,weight:e.target.value}))} placeholder="e.g. 100"
                    style={{ width:"100%", background:"#1f2937", border:"1px solid #374151", borderRadius:8, color:"#fff", padding:"9px 10px", fontSize:16, fontWeight:700, boxSizing:"border-box" }}/>
                </div>
                <div>
                  <div style={{ color:"#9ca3af", fontSize:10, fontWeight:700, marginBottom:6 }}>REPS (blank = 1RM)</div>
                  <input type="number" value={prForm.reps} onChange={e=>setPrForm(p=>({...p,reps:e.target.value}))} placeholder="e.g. 5"
                    style={{ width:"100%", background:"#1f2937", border:"1px solid #374151", borderRadius:8, color:"#fff", padding:"9px 10px", fontSize:16, fontWeight:700, boxSizing:"border-box" }}/>
                </div>
                <div>
                  <div style={{ color:"#9ca3af", fontSize:10, fontWeight:700, marginBottom:6 }}>DATE</div>
                  <input type="date" value={prForm.date} onChange={e=>setPrForm(p=>({...p,date:e.target.value}))}
                    style={{ width:"100%", background:"#1f2937", border:"1px solid #374151", borderRadius:8, color:"#fff", padding:"9px 10px", fontSize:13, boxSizing:"border-box" }}/>
                </div>
                <div>
                  <div style={{ color:"#9ca3af", fontSize:10, fontWeight:700, marginBottom:6 }}>NOTE</div>
                  <input value={prForm.note} onChange={e=>setPrForm(p=>({...p,note:e.target.value}))} placeholder="optional"
                    style={{ width:"100%", background:"#1f2937", border:"1px solid #374151", borderRadius:8, color:"#fff", padding:"9px 10px", fontSize:13, boxSizing:"border-box" }}/>
                </div>
              </div>
              {prForm.weight && prForm.reps && parseInt(prForm.reps) > 1 && (
                <div style={{ background:"rgba(124,58,237,0.15)", borderRadius:8, padding:"8px 12px", marginBottom:10, color:"#a78bfa", fontSize:12 }}>
                  Estimated 1RM: <strong>{epley1rm(parseFloat(prForm.weight), parseInt(prForm.reps))} kg</strong>
                  <span style={{ color:"#4b5563" }}> (Epley formula)</span>
                </div>
              )}
              <button onClick={addPR}
                style={{ width:"100%", background:"#7c3aed", border:"none", borderRadius:10, color:"#fff", padding:"12px", fontSize:14, fontWeight:700, cursor:"pointer" }}>
                Save PR
              </button>
            </div>
          )}

          {bestPRs.length === 0 ? (
            <div style={{ background:"#111827", borderRadius:14, padding:"30px 16px", border:"1px solid #1f2937", textAlign:"center", color:"#4b5563", fontSize:13 }}>
              No PRs yet — tap + Log PR to add your best lifts
            </div>
          ) : (
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
              {bestPRs.map(pr => (
                <div key={pr.id} style={{ background:"#111827", borderRadius:12, padding:"12px", border:"1px solid #4c1d95", position:"relative" }}>
                  <button onClick={() => deletePR(pr.id)} style={{ position:"absolute", top:6, right:8, background:"none", border:"none", color:"#4b5563", cursor:"pointer", fontSize:16, lineHeight:1 }}>×</button>
                  <div style={{ color:"#a78bfa", fontSize:10, fontWeight:700, marginBottom:4, paddingRight:16 }}>{pr.exercise}</div>
                  <div style={{ color:"#fff", fontSize:22, fontFamily:"Bebas Neue, sans-serif", lineHeight:1 }}>
                    {pr.weight}kg {pr.reps>1 && <span style={{ color:"#6b7280", fontSize:14 }}>x{pr.reps}</span>}
                  </div>
                  {pr.est1rm && pr.reps > 1 && <div style={{ color:"#7c3aed", fontSize:11, fontWeight:600, marginTop:3 }}>~{pr.est1rm}kg 1RM</div>}
                  <div style={{ color:"#4b5563", fontSize:10, marginTop:4 }}>{pr.date}{pr.note ? ` · ${pr.note}` : ""}</div>
                </div>
              ))}
            </div>
          )}

          {prs.length > 0 && (
            <div style={{ background:"#111827", borderRadius:14, padding:16, border:"1px solid #1f2937" }}>
              <div style={{ color:"#6b7280", fontSize:11, fontWeight:700, letterSpacing:1, marginBottom:10 }}>ALL HISTORY</div>
              {prs.slice(0,10).map(pr => (
                <div key={pr.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"8px 0", borderBottom:"1px solid #1f2937" }}>
                  <div>
                    <span style={{ color:"#9ca3af", fontSize:12 }}>{pr.exercise}</span>
                    <span style={{ color:"#4b5563", fontSize:11 }}> · {pr.date}</span>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <span style={{ color:"#fff", fontWeight:700, fontSize:13 }}>{pr.weight}kg{pr.reps>1?` x${pr.reps}`:""}</span>
                    <button onClick={() => deletePR(pr.id)} style={{ background:"none", border:"none", color:"#4b5563", cursor:"pointer", fontSize:16 }}>×</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── GOALS SECTION ── */}
      {activeSection === "goals" && (
        <div>
          <div style={{ display:"flex", gap:6, marginBottom:14 }}>
            {Object.entries(TIMEFRAMES).map(([key,tf]) => (
              <button key={key} onClick={() => setActiveTf(key)}
                style={{ flex:1, background:activeTf===key?tf.color:"#111827", border:`1px solid ${activeTf===key?tf.color:"#1f2937"}`, color:activeTf===key?"#fff":"#6b7280", borderRadius:10, padding:"8px 4px", fontSize:10, fontWeight:700, cursor:"pointer" }}>
                {tf.label}
              </button>
            ))}
          </div>

          {tfGoals.length === 0 && !showGoalForm && (
            <div style={{ background:"#111827", borderRadius:14, padding:"28px 16px", border:"1px solid #1f2937", textAlign:"center", color:"#4b5563", fontSize:13, marginBottom:12 }}>
              No {TIMEFRAMES[activeTf].label.toLowerCase()} goals yet
            </div>
          )}

          {tfGoals.map(goal => {
            const prog = getProgress(goal);
            const done = goal.done || prog?.done;
            return (
              <div key={goal.id} style={{ background:"#111827", borderRadius:14, padding:16, marginBottom:10, border:`1px solid ${done?"#059669":"#1f2937"}` }}>
                <div style={{ display:"flex", alignItems:"flex-start", gap:12 }}>
                  <button onClick={() => toggleGoal(goal.id)}
                    style={{ width:24, height:24, borderRadius:6, background:done?"#059669":"#1f2937", border:`1px solid ${done?"#059669":"#374151"}`, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, marginTop:2, color:"#fff" }}>
                    {done && <Icon name="check" size={14}/>}
                  </button>
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:4 }}>
                      <span style={{ fontSize:15 }}>{GOAL_TYPES[goal.type]?.icon}</span>
                      <span style={{ color:done?"#6b7280":"#fff", fontWeight:700, fontSize:14, textDecoration:goal.done?"line-through":"none" }}>{goal.title}</span>
                    </div>
                    {goal.target && !prog && <div style={{ color:"#6b7280", fontSize:12 }}>Target: {goal.target}{GOAL_TYPES[goal.type]?.unit?" "+GOAL_TYPES[goal.type].unit:""}</div>}
                    {prog && (
                      <div style={{ marginTop:6 }}>
                        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                          <span style={{ color:"#6b7280", fontSize:11 }}>Now: {prog.current}</span>
                          <span style={{ color:prog.done?"#00ff88":"#9ca3af", fontSize:11, fontWeight:700 }}>{prog.done?"✓ Done!":Math.round(prog.pct)+"%"}</span>
                        </div>
                        <div style={{ background:"#1f2937", borderRadius:4, height:6 }}>
                          <div style={{ width:`${prog.pct}%`, background:prog.done?"#059669":tfColor, height:"100%", borderRadius:4, transition:"width 0.4s" }}/>
                        </div>
                      </div>
                    )}
                  </div>
                  <button onClick={() => deleteGoal(goal.id)} style={{ background:"none", border:"none", color:"#4b5563", cursor:"pointer", padding:0 }}><Icon name="trash" size={16}/></button>
                </div>
              </div>
            );
          })}

          {showGoalForm ? (
            <div style={{ background:"#111827", borderRadius:14, padding:16, border:"1px solid #374151" }}>
              <div style={{ color:"#9ca3af", fontSize:12, fontWeight:700, letterSpacing:2, marginBottom:14 }}>NEW {TIMEFRAMES[activeTf].label.toUpperCase()} GOAL</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:12 }}>
                {Object.entries(GOAL_TYPES).map(([key,gt]) => (
                  <button key={key} onClick={() => setGoalForm(p=>({...p,type:key}))}
                    style={{ background:goalForm.type===key?"#1e3a5f":"#1f2937", border:`1px solid ${goalForm.type===key?"#3b82f6":"#374151"}`, color:goalForm.type===key?"#60a5fa":"#9ca3af", borderRadius:8, padding:"8px", fontSize:12, cursor:"pointer", fontWeight:600 }}>
                    {gt.icon} {gt.label}
                  </button>
                ))}
              </div>
              <div style={{ display:"flex", gap:6, marginBottom:12 }}>
                {Object.entries(TIMEFRAMES).map(([key,tf]) => (
                  <button key={key} onClick={() => setGoalForm(p=>({...p,timeframe:key}))}
                    style={{ flex:1, background:goalForm.timeframe===key?"#1e3a5f":"#1f2937", border:`1px solid ${goalForm.timeframe===key?"#3b82f6":"#374151"}`, color:goalForm.timeframe===key?"#60a5fa":"#9ca3af", borderRadius:8, padding:"6px 2px", fontSize:9, cursor:"pointer", fontWeight:600 }}>
                    {tf.label}
                  </button>
                ))}
              </div>
              <div style={{ marginBottom:10 }}>
                <div style={{ color:"#6b7280", fontSize:10, fontWeight:700, marginBottom:6 }}>TITLE *</div>
                <input value={goalForm.title} onChange={e=>setGoalForm(p=>({...p,title:e.target.value}))} placeholder="e.g. Reach 75kg bodyweight"
                  style={{ width:"100%", background:"#1f2937", border:"1px solid #374151", borderRadius:8, color:"#fff", padding:"10px 12px", fontSize:14, boxSizing:"border-box" }}/>
              </div>
              {(goalForm.type==="weight"||goalForm.type==="lift"||goalForm.type==="streak") && (
                <div style={{ marginBottom:10 }}>
                  <div style={{ color:"#6b7280", fontSize:10, fontWeight:700, marginBottom:6 }}>TARGET {goalForm.type==="streak"?"(DAYS)":"(KG)"}</div>
                  <input type="number" value={goalForm.target} onChange={e=>setGoalForm(p=>({...p,target:e.target.value}))} placeholder="e.g. 75"
                    style={{ width:"100%", background:"#1f2937", border:"1px solid #374151", borderRadius:8, color:"#fff", padding:"10px 12px", fontSize:14, boxSizing:"border-box" }}/>
                </div>
              )}
              {goalForm.type==="lift" && (
                <div style={{ marginBottom:10 }}>
                  <div style={{ color:"#6b7280", fontSize:10, fontWeight:700, marginBottom:6 }}>EXERCISE (for auto-tracking)</div>
                  <select value={goalForm.exercise} onChange={e=>setGoalForm(p=>({...p,exercise:e.target.value}))}
                    style={{ width:"100%", background:"#1f2937", border:"1px solid #374151", borderRadius:8, color:"#fff", padding:"10px 12px", fontSize:13, boxSizing:"border-box" }}>
                    <option value="">Select (optional)</option>
                    {ALL_EXERCISES.map(ex => <option key={ex.id} value={ex.id}>{ex.name}</option>)}
                  </select>
                </div>
              )}
              <div style={{ display:"flex", gap:10 }}>
                <button onClick={addGoal}
                  style={{ flex:1, background:goalForm.title.trim()?"#e94560":"#374151", border:"none", borderRadius:10, color:"#fff", padding:13, fontSize:14, fontWeight:700, cursor:goalForm.title.trim()?"pointer":"default" }}>
                  Add Goal
                </button>
                <button onClick={() => { setShowGoalForm(false); setGoalForm({ type:"custom",title:"",target:"",timeframe:"daily",exercise:"" }); }}
                  style={{ background:"#1f2937", border:"1px solid #374151", borderRadius:10, color:"#9ca3af", padding:"13px 16px", fontSize:13, cursor:"pointer" }}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button onClick={() => { setShowGoalForm(true); setGoalForm(p=>({...p,timeframe:activeTf})); }}
              style={{ width:"100%", background:"#111827", border:"2px dashed #374151", borderRadius:14, color:"#6b7280", padding:16, fontSize:14, fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
              <Icon name="plus" size={18}/> Add {TIMEFRAMES[activeTf].label} Goal
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ─── CALENDAR TAB ─────────────────────────────────────────────────────────────

function CalendarTab() {
  const [month, setMonth] = useState(new Date());
  const [workoutDates, setWorkoutDates] = useState({});
  const [streak, setStreak] = useState(0);
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedLog, setSelectedLog] = useState(null);

  const y = month.getFullYear(), m2 = month.getMonth();
  const firstDay = new Date(y,m2,1).getDay();
  const daysInMonth = new Date(y,m2+1,0).getDate();
  const todayS = todayStr();
  const cDays = cleanDaysForMonth(y, m2);
  const curPhase = CLEAN_SCHEDULE.find(p => todayS >= p.start && todayS <= p.end) || null;

  useEffect(() => {
    (async () => {
      const s = await db.get("streak"); if (s) setStreak(s.count);
      const dates = {};
      for (let d=1; d<=daysInMonth; d++) {
        const key = `${y}-${String(m2+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
        const data = await db.get(`workout:${key}`);
        if (data && Object.keys(data).filter(k=>k!=="_wKey").length > 0) dates[key] = true;
      }
      setWorkoutDates(dates);
    })();
  }, [month]);

  const openDay = async (key) => {
    const data = await db.get(`workout:${key}`);
    setSelectedDay(key); setSelectedLog(data || null);
  };

  return (
    <div style={{ paddingBottom:24 }}>
      {/* Workout streak */}
      <div style={{ background:"linear-gradient(135deg,#7c2d12,#1a1a2e)", borderRadius:16, padding:"20px 16px", marginBottom:12, border:"1px solid #9a3412", display:"flex", alignItems:"center", gap:16 }}>
        <div style={{ fontSize:44 }}>🔥</div>
        <div>
          <div style={{ color:"#fb923c", fontSize:32, fontFamily:"Bebas Neue, sans-serif", lineHeight:1 }}>{streak} DAY{streak!==1?"S":""}</div>
          <div style={{ color:"#9ca3af", fontSize:12, marginTop:2 }}>Workout streak</div>
          {streak >= 14 && <div style={{ color:"#fbbf24", fontSize:11, marginTop:3, fontWeight:700 }}>🏆 Beast mode!</div>}
          {streak >= 7 && streak < 14 && <div style={{ color:"#fbbf24", fontSize:11, marginTop:3, fontWeight:700 }}>🔥 7 days strong!</div>}
        </div>
      </div>

      {/* Clean tracker */}
      <div style={{ background:"linear-gradient(135deg,#0f172a,#1e293b)", borderRadius:16, padding:16, marginBottom:12, border:"1px solid #1e40af" }}>
        <div style={{ color:"#60a5fa", fontSize:12, fontWeight:700, letterSpacing:2, textTransform:"uppercase", marginBottom:8 }}>🧠 Clean Tracker</div>
        {curPhase ? (
          <>
            <div style={{ color:"#fff", fontSize:14, fontWeight:700 }}>{curPhase.label}</div>
            <div style={{ color:"#6b7280", fontSize:12, marginTop:2, marginBottom:12 }}>Blue dots on calendar show allowed days</div>
            <div style={{ display:"flex", alignItems:"center", gap:6 }}>
              {CLEAN_SCHEDULE.map((p,i) => {
                const done = todayS > p.end;
                const curr = curPhase?.start === p.start;
                return (
                  <Fragment key={i}>
                    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:2 }}>
                      <div style={{ width:10, height:10, borderRadius:"50%", background:done?"#059669":curr?"#3b82f6":"#374151", border:curr?"2px solid #60a5fa":"none" }}/>
                      <div style={{ color:curr?"#60a5fa":"#4b5563", fontSize:9 }}>P{i+1}</div>
                    </div>
                    {i < CLEAN_SCHEDULE.length-1 && <div style={{ flex:1, height:1, background:"#1f2937" }}/>}
                  </Fragment>
                );
              })}
              <div style={{ flex:1, height:1, background:"#1f2937" }}/>
              <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:2 }}>
                <div style={{ width:10, height:10, borderRadius:"50%", background:todayS>"2026-05-10"?"#059669":"#374151" }}/>
                <div style={{ color:"#4b5563", fontSize:9 }}>🏆</div>
              </div>
            </div>
          </>
        ) : todayS > "2026-05-10" ? (
          <div style={{ color:"#00ff88", fontSize:15, fontWeight:700 }}>🏆 All phases complete — you did it!</div>
        ) : (
          <div style={{ color:"#6b7280", fontSize:13 }}>Starts March 30, 2026</div>
        )}
      </div>

      {/* Calendar */}
      <div style={{ background:"#111827", borderRadius:14, padding:16, marginBottom:16, border:"1px solid #1f2937" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16 }}>
          <button onClick={() => setMonth(new Date(y,m2-1,1))} style={{ background:"#1f2937", border:"none", color:"#fff", borderRadius:8, padding:"6px 12px", cursor:"pointer" }}>‹</button>
          <div style={{ color:"#fff", fontWeight:700, fontFamily:"Bebas Neue, sans-serif", letterSpacing:2, fontSize:18 }}>{month.toLocaleString("default",{month:"long",year:"numeric"}).toUpperCase()}</div>
          <button onClick={() => setMonth(new Date(y,m2+1,1))} style={{ background:"#1f2937", border:"none", color:"#fff", borderRadius:8, padding:"6px 12px", cursor:"pointer" }}>›</button>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:4, marginBottom:8 }}>
          {["S","M","T","W","T","F","S"].map((d,i) => <div key={i} style={{ textAlign:"center", color:"#6b7280", fontSize:11, fontWeight:700 }}>{d}</div>)}
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:4 }}>
          {Array.from({ length:firstDay===0?6:firstDay-1 }).map((_,i) => <div key={`e${i}`}/>)}
          {Array.from({ length:daysInMonth }).map((_,i) => {
            const d = i+1;
            const key = `${y}-${String(m2+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
            const isToday = key===todayS, hw = workoutDates[key], isClean = cDays.has(d);
            return (
              <div key={d} onClick={() => hw && openDay(key)}
                style={{ aspectRatio:"1", borderRadius:8, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:hw?"#e94560":isToday?"#1f2937":"transparent", border:isToday?"1px solid #e94560":"1px solid transparent", color:hw?"#fff":isToday?"#e94560":"#9ca3af", fontSize:12, fontWeight:isToday||hw?700:400, cursor:hw?"pointer":"default", gap:1 }}>
                {d}
                {isClean && <div style={{ width:4, height:4, borderRadius:"50%", background:hw?"#fff":"#3b82f6" }}/>}
              </div>
            );
          })}
        </div>
        <div style={{ display:"flex", gap:12, marginTop:12, flexWrap:"wrap" }}>
          <span style={{ color:"#6b7280", fontSize:10, display:"flex", alignItems:"center", gap:4 }}><span style={{ display:"inline-block", width:8, height:8, borderRadius:2, background:"#e94560" }}/> Workout (tap)</span>
          <span style={{ color:"#6b7280", fontSize:10, display:"flex", alignItems:"center", gap:4 }}><span style={{ display:"inline-block", width:6, height:6, borderRadius:"50%", background:"#3b82f6" }}/> Clean allowed</span>
        </div>
      </div>

      {/* Weekly split */}
      <div style={{ background:"#111827", borderRadius:14, padding:16, border:"1px solid #1f2937" }}>
        <div style={{ color:"#9ca3af", fontSize:12, fontWeight:700, letterSpacing:2, marginBottom:12 }}>WEEKLY SPLIT</div>
        {[1,2,3,4,5,6,7].map(dayN => {
          const wk = DEFAULT_DAYS[dayN];
          const w = ALL_WORKOUTS[wk];
          const labels = ["","Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
          return (
            <div key={dayN} style={{ display:"flex", alignItems:"center", gap:12, padding:"8px 0", borderBottom:"1px solid #1f2937" }}>
              <div style={{ width:36, height:26, borderRadius:8, background:dayN===getDayNum()?"#e94560":"#1f2937", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:11, fontWeight:700 }}>
                {labels[dayN]}
              </div>
              <div style={{ color:dayN===getDayNum()?"#fff":"#9ca3af", fontSize:13, fontWeight:dayN===getDayNum()?700:400 }}>{w?.name||"Rest"}</div>
              {dayN===getDayNum() && <div style={{ marginLeft:"auto", color:"#e94560", fontSize:11, fontWeight:700 }}>TODAY</div>}
            </div>
          );
        })}
      </div>

      {/* Day log modal */}
      {selectedDay && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.85)", zIndex:200, display:"flex", alignItems:"flex-end" }} onClick={() => setSelectedDay(null)}>
          <div style={{ background:"#111827", borderRadius:"20px 20px 0 0", padding:24, width:"100%", maxWidth:430, margin:"0 auto", maxHeight:"80vh", overflowY:"auto" }} onClick={e=>e.stopPropagation()}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
              <div>
                <div style={{ color:"#e94560", fontSize:11, fontWeight:700, letterSpacing:2 }}>WORKOUT LOG</div>
                <div style={{ color:"#fff", fontWeight:700, fontSize:16 }}>{selectedDay}</div>
                {selectedLog?._wKey && <div style={{ color:"#6b7280", fontSize:12, marginTop:2 }}>{ALL_WORKOUTS[selectedLog._wKey]?.name}</div>}
              </div>
              <button onClick={() => setSelectedDay(null)} style={{ background:"none", border:"none", color:"#6b7280", cursor:"pointer" }}><Icon name="close" size={22}/></button>
            </div>
            {!selectedLog || Object.keys(selectedLog).filter(k=>k!=="_wKey").length===0 ? (
              <div style={{ color:"#4b5563", textAlign:"center", padding:"20px 0" }}>No data logged for this day</div>
            ) : (
              Object.entries(selectedLog).filter(([k]) => k !== "_wKey").map(([exId, log]) => {
                const ex = ALL_EXERCISES.find(e => e.id === exId);
                if (!ex || !log || typeof log !== "object") return null;
                const reps = (log.setReps||[]).filter(r=>r>0);
                return (
                  <div key={exId} style={{ padding:"10px 0", borderBottom:"1px solid #1f2937" }}>
                    <div style={{ color:"#fff", fontWeight:600, fontSize:14 }}>{ex.name}</div>
                    <div style={{ color:"#6b7280", fontSize:12, marginTop:4 }}>
                      {reps.length > 0 ? (
                        (log.setReps||[]).filter(r=>r>0).map((r,i) => {
                          const w = (log.setWeights||[])[i];
                          return w ? `${w}kg×${r}` : String(r);
                        }).join(", ") + " reps"
                      ) : "No reps logged"}
                    </div>
                    {log.notes && <div style={{ color:"#4b5563", fontSize:12, marginTop:2, fontStyle:"italic" }}>"{log.notes}"</div>}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [tab, setTab] = useState("workout");
  const tabs = [
    { id:"workout",   label:"Workout",  icon:"dumbbell" },
    { id:"weight",    label:"Weight",   icon:"scale"    },
    { id:"nutrition", label:"Food",     icon:"food"     },
    { id:"timer",     label:"Timer",    icon:"timer"    },
    { id:"goals",     label:"Goals",    icon:"goals"    },
    { id:"calendar",  label:"Cal",      icon:"calendar" },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; -webkit-tap-highlight-color:transparent; }
        body { background:#0a0a0f; font-family:'DM Sans',sans-serif; color:#fff; }
        input,select,button,textarea { font-family:'DM Sans',sans-serif; }
        input:focus,select:focus,textarea:focus { outline:1px solid #e94560; }
        ::-webkit-scrollbar { width:0; }
      `}</style>
      <div style={{ maxWidth:430, margin:"0 auto", background:"#0a0a0f", minHeight:"100vh" }}>
        <div style={{ padding:"16px 16px 0", background:"#0a0a0f", position:"sticky", top:0, zIndex:10 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", paddingBottom:12, borderBottom:"1px solid #1f2937" }}>
            <div style={{ fontFamily:"Bebas Neue, sans-serif", fontSize:22, color:"#fff", letterSpacing:3 }}>ELLIOT<span style={{ color:"#e94560" }}>FIT</span></div>
            <div style={{ color:"#6b7280", fontSize:13 }}>{new Date().toLocaleDateString("en-AU",{weekday:"short",day:"numeric",month:"short"})}</div>
          </div>
        </div>
        <div style={{ padding:"16px 16px 90px" }}>
          {tab==="workout"   && <WorkoutTab/>}
          {tab==="weight"    && <WeightTab/>}
          {tab==="nutrition" && <NutritionTab/>}
          {tab==="timer"     && <TimerTab/>}
          {tab==="goals"     && <GoalsTab/>}
          {tab==="calendar"  && <CalendarTab/>}
        </div>
        <div style={{ position:"fixed", bottom:0, left:"50%", transform:"translateX(-50%)", width:"100%", maxWidth:430, background:"#0d0d14", borderTop:"1px solid #1f2937", display:"flex", zIndex:20, paddingBottom:"env(safe-area-inset-bottom)" }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ flex:1, background:"none", border:"none", padding:"10px 0 8px", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:3, color:tab===t.id?"#e94560":"#4b5563", transition:"color 0.2s" }}>
              <Icon name={t.icon} size={20}/>
              <span style={{ fontSize:8, fontWeight:700, letterSpacing:0.5, textTransform:"uppercase" }}>{t.label}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
