import { useState, useEffect, useRef, useCallback } from "react";

const MODES = {
  work:  { label: "MISSION",   seconds: 25 * 60, color: "#ff2233", exp: 100 },
  short: { label: "RECHARGE",  seconds: 5  * 60, color: "#ff6600", exp: 25  },
  long:  { label: "FULL REST", seconds: 15 * 60, color: "#0099ff", exp: 60  },
};

const LEVELS = [
  { name: "ROOKIE",   threshold: 0    },
  { name: "FIGHTER",  threshold: 200  },
  { name: "WARRIOR",  threshold: 500  },
  { name: "ELITE",    threshold: 900  },
  { name: "VETERAN",  threshold: 1400 },
  { name: "ASSASSIN", threshold: 2100 },
  { name: "GHOST",    threshold: 3000 },
  { name: "LEGEND",   threshold: 4200 },
];

const getLvlIdx = (xp) => {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].threshold) return i;
  }
  return 0;
};

const pad = n => String(n).padStart(2, "0");

export default function App() {
  const [mode, setMode] = useState("work");
  const [timeLeft, setTimeLeft] = useState(MODES.work.seconds);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [combo, setCombo] = useState(0);
  const [exp, setExp] = useState(0);
  const [showLevelUp, setShowLevelUp] = useState(null);
  const [particles, setParticles] = useState([]);
  const [flash, setFlash] = useState(false);

  const modeRef  = useRef(mode);
  const expRef   = useRef(exp);
  const comboRef = useRef(combo);

  useEffect(() => { modeRef.current  = mode;  }, [mode]);
  useEffect(() => { expRef.current   = exp;   }, [exp]);
  useEffect(() => { comboRef.current = combo; }, [combo]);

  const modeData = MODES[mode];
  const danger   = running && timeLeft <= 10 && timeLeft > 0;

  const lvlIdx  = getLvlIdx(exp);
  const lvl     = LEVELS[lvlIdx];
  const nextLvl = LEVELS[lvlIdx + 1];
  const expInLvl  = exp - lvl.threshold;
  const expToNext = nextLvl ? nextLvl.threshold - lvl.threshold : null;
  const expPct    = expToNext ? Math.min((expInLvl / expToNext) * 100, 100) : 100;

  const comboMult = 1 + combo * 0.25;
  const expGain   = Math.round(modeData.exp * comboMult);

  const complete = useCallback(() => {
    const cm = modeRef.current;
    const ce = expRef.current;
    const cc = comboRef.current;
    const mult  = 1 + cc * 0.25;
    const gain  = Math.round(MODES[cm].exp * mult);
    const newXp = ce + gain;
    const oldLi = getLvlIdx(ce);
    const newLi = getLvlIdx(newXp);

    setExp(newXp);
    if (cm === "work") {
      setSessions(s => s + 1);
      setCombo(c => c + 1);
    }
    setRunning(false);
    setFlash(true);
    setTimeout(() => setFlash(false), 600);

    const colors = ["#ff2233","#ff6600","#ffd700","#ff99aa","#ffaa55"];
    setParticles(Array.from({ length: 24 }, (_, i) => ({
      id: Date.now() + i,
      angle: Math.random() * 360,
      dist:  70 + Math.random() * 110,
      color: colors[i % colors.length],
      size:  4 + Math.random() * 6,
    })));
    setTimeout(() => setParticles([]), 2200);

    if (newLi > oldLi) {
      setShowLevelUp(LEVELS[newLi].name);
      setTimeout(() => setShowLevelUp(null), 3200);
    }
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(id); complete(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, complete]);

  const switchMode = (m) => { setMode(m); setTimeLeft(MODES[m].seconds); setRunning(false); };
  const resetTimer = ()  => { setTimeLeft(MODES[mode].seconds); setRunning(false); if (mode === "work") setCombo(0); };
  const skipTimer  = ()  => { setCombo(0); resetTimer(); };

  const mm = pad(Math.floor(timeLeft / 60));
  const ss = pad(timeLeft % 60);

  const R    = 108;
  const CIRC = 2 * Math.PI * R;
  const offset = CIRC * (1 - timeLeft / MODES[mode].seconds);

  return (
    <>
      <style>{CSS}</style>
      <div className={`app${danger ? " danger" : ""}${flash ? " flash" : ""}`}>
        <div className="scanlines" />
        <div className="grid-bg" />

        {/* LEVEL UP overlay */}
        {showLevelUp && (
          <div className="lvlup-overlay">
            <div className="lvlup-box">
              <div className="lvlup-arrow">▲</div>
              <div className="lvlup-title">LEVEL UP</div>
              <div className="lvlup-name">{showLevelUp}</div>
              <div className="lvlup-sub">NEW RANK UNLOCKED</div>
            </div>
          </div>
        )}

        {/* PARTICLES */}
        <div className="ptcl-root">
          {particles.map(p => (
            <div key={p.id} className="ptcl" style={{
              background: p.color,
              width: p.size, height: p.size,
              boxShadow: `0 0 6px ${p.color}`,
              "--a": `${p.angle}deg`,
              "--d": `${p.dist}px`,
            }} />
          ))}
        </div>

        {/* HEADER */}
        <div className="hdr">
          <div className="logo">
            <span className="logo-bolt">⚡</span>
            <span>FOCUSEX</span>
          </div>
          <div className="hdr-right">
            <div className="stat-pill">
              <span className="stat-l">SESSIONS</span>
              <span className="stat-v">{sessions}</span>
            </div>
            <div className="stat-pill">
              <span className="stat-l">COMBO</span>
              <span className="stat-v" style={{ color: combo > 2 ? "#ff6600" : combo > 0 ? "#ffaa55" : "#555" }}>
                {combo > 0 ? `×${combo}` : "—"}
              </span>
            </div>
          </div>
        </div>

        {/* LEVEL / EXP */}
        <div className="lvl-section">
          <div className="lvl-row">
            <div className="lvl-name-wrap">
              <span className="lvl-badge">{lvlIdx + 1}</span>
              <span className="lvl-name">{lvl.name}</span>
            </div>
            <span className="lvl-xp-label">
              {Math.round(expInLvl)} / {expToNext ?? "∞"} XP
            </span>
          </div>
          <div className="exp-track">
            <div className="exp-fill" style={{ width: `${expPct}%`, background: modeData.color }} />
            <div className="exp-glow" style={{ left: `${expPct}%`, boxShadow: `0 0 12px 4px ${modeData.color}88` }} />
          </div>
          <div className="lvl-sub-row">
            {LEVELS.map((l, i) => (
              <div key={i} className="lvl-dot" style={{
                background: i <= lvlIdx ? modeData.color : "#1e1e30",
                boxShadow: i === lvlIdx ? `0 0 8px ${modeData.color}` : "none",
              }} title={l.name} />
            ))}
          </div>
        </div>

        {/* MODE TABS */}
        <div className="tabs">
          {Object.entries(MODES).map(([k, v]) => (
            <button key={k}
              className={`tab${mode === k ? " on" : ""}`}
              style={mode === k ? { borderColor: v.color, color: v.color, background: `${v.color}14` } : {}}
              onClick={() => switchMode(k)}>
              {v.label}
            </button>
          ))}
        </div>

        {/* TIMER RING */}
        <div className="ring-wrap">
          <svg viewBox="0 0 256 256" className="ring-svg">
            <defs>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>
            {/* BG ring */}
            <circle cx="128" cy="128" r={R} fill="none" stroke="#0f0f1e" strokeWidth="16" />
            {/* Tick marks */}
            {Array.from({ length: 60 }, (_, i) => {
              const a  = (i / 60) * 2 * Math.PI - Math.PI / 2;
              const r1 = R + 8;
              const r2 = R + (i % 5 === 0 ? 18 : 13);
              return (
                <line key={i}
                  x1={128 + r1 * Math.cos(a)} y1={128 + r1 * Math.sin(a)}
                  x2={128 + r2 * Math.cos(a)} y2={128 + r2 * Math.sin(a)}
                  stroke={i % 5 === 0 ? "#2a2a40" : "#181828"}
                  strokeWidth={i % 5 === 0 ? 2 : 1} />
              );
            })}
            {/* Progress arc */}
            <circle cx="128" cy="128" r={R} fill="none"
              stroke={danger ? "#ff0000" : modeData.color}
              strokeWidth="14" strokeLinecap="round"
              strokeDasharray={CIRC} strokeDashoffset={offset}
              filter="url(#glow)"
              style={{
                transform: "rotate(-90deg)",
                transformOrigin: "128px 128px",
                transition: "stroke-dashoffset 0.9s linear, stroke 0.3s",
              }} />
          </svg>
          <div className="ring-center">
            <div className="time-disp" style={{ color: danger ? "#ff0000" : modeData.color }}>
              {mm}
              <span className="colon"
                style={{ animation: running ? "blink 1s step-end infinite" : "none" }}>:</span>
              {ss}
            </div>
            <div className="time-mode">{modeData.label}</div>
            {danger && <div className="danger-txt">⚠ DANGER ZONE</div>}
          </div>
        </div>

        {/* EXP PREVIEW */}
        <div className="exp-prev">
          <span className="ep-val" style={{ color: "#ffd700" }}>+{expGain} XP</span>
          {combo > 0 && (
            <span className="ep-combo" style={{ borderColor: "#ff6600", color: "#ff6600" }}>
              🔥 {comboMult.toFixed(2)}× COMBO BONUS
            </span>
          )}
        </div>

        {/* CONTROLS */}
        <div className="ctrls">
          <button className="btn-sec" onClick={resetTimer}>ABORT</button>
          <button className="btn-pri"
            onClick={() => setRunning(r => !r)}
            style={{
              background: running ? "#1c1c2e" : modeData.color,
              boxShadow: running ? "none" : `0 0 28px ${modeData.color}55`,
              border: running ? "1px solid #333" : "none",
            }}>
            {running ? "⏸ PAUSE" : "▶ ENGAGE"}
          </button>
          <button className="btn-sec" onClick={skipTimer}>SKIP</button>
        </div>

        {/* TOTAL XP */}
        <div className="total-xp">
          TOTAL XP — <strong style={{ color: modeData.color }}>{Math.round(exp).toLocaleString()}</strong>
        </div>

        {/* NEXT LEVEL PREVIEW */}
        {nextLvl && (
          <div className="next-rank">
            NEXT RANK: <span>{nextLvl.name}</span>
            &nbsp;at&nbsp;
            <span style={{ color: modeData.color }}>{nextLvl.threshold.toLocaleString()} XP</span>
          </div>
        )}
      </div>
    </>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Black+Ops+One&family=Rajdhani:wght@400;600;700&display=swap');

* { box-sizing: border-box; margin: 0; padding: 0; }

.app {
  min-height: 100vh;
  background: #070710;
  color: #ccd0e8;
  font-family: 'Rajdhani', 'Arial Narrow', sans-serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 16px 36px;
  position: relative;
  overflow: hidden;
  transition: box-shadow 0.2s;
}

.app.danger { animation: dpulse .35s ease-in-out infinite alternate; }
@keyframes dpulse {
  from { box-shadow: inset 0 0 30px rgba(255,0,0,.08); }
  to   { box-shadow: inset 0 0 90px rgba(255,0,0,.3); }
}
.app.flash { animation: flashbang .15s ease-out; }
@keyframes flashbang {
  0%   { background: #3a2200; }
  100% { background: #070710; }
}

.scanlines {
  position: fixed; inset: 0; pointer-events: none; z-index: 999;
  background: repeating-linear-gradient(
    to bottom, transparent 0, transparent 3px,
    rgba(0,0,0,.1) 3px, rgba(0,0,0,.1) 4px
  );
}
.grid-bg {
  position: fixed; inset: 0; pointer-events: none; z-index: 0;
  background-image:
    linear-gradient(rgba(255,34,51,.025) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,34,51,.025) 1px, transparent 1px);
  background-size: 48px 48px;
}

/* LEVEL UP */
.lvlup-overlay {
  position: fixed; inset: 0; z-index: 500;
  background: rgba(0,0,0,.9);
  display: flex; align-items: center; justify-content: center;
  animation: foi 3.2s forwards;
}
@keyframes foi {
  0%   { opacity:0 } 8%  { opacity:1 }
  80%  { opacity:1 } 100% { opacity:0 }
}
.lvlup-box { text-align: center; animation: lvlscale .55s cubic-bezier(.34,1.56,.64,1); }
@keyframes lvlscale {
  from { transform: scale(.2) rotate(-15deg); opacity:0; }
  to   { transform: scale(1) rotate(0deg);   opacity:1; }
}
.lvlup-arrow {
  font-size: 80px; color: #ffd700; line-height: 1;
  text-shadow: 0 0 40px #ffd700, 0 0 80px #ffd70066;
  animation: arrowspin .6s ease-out;
}
@keyframes arrowspin {
  from { transform: scale(0) rotate(-720deg); }
  to   { transform: scale(1) rotate(0); }
}
.lvlup-title {
  font-family: 'Black Ops One', sans-serif;
  font-size: 54px; color: #ffd700; letter-spacing: 10px;
  text-shadow: 0 0 40px #ffd700, 0 0 80px #ffd70055;
  margin-top: 4px;
}
.lvlup-name {
  font-family: 'Black Ops One', sans-serif;
  font-size: 28px; color: #ff6600; letter-spacing: 5px; margin-top: 4px;
  text-shadow: 0 0 20px #ff6600;
}
.lvlup-sub {
  font-size: 12px; letter-spacing: 4px; color: #666; margin-top: 8px; font-weight: 700;
}

/* PARTICLES */
.ptcl-root { position: fixed; top: 50%; left: 50%; pointer-events: none; z-index: 400; }
.ptcl {
  position: absolute; border-radius: 50%;
  transform: translate(-50%, -50%);
  animation: burst 2.2s ease-out forwards;
}
@keyframes burst {
  0%   { transform: translate(-50%,-50%) rotate(var(--a)) translateX(0)     scale(1); opacity:1; }
  100% { transform: translate(-50%,-50%) rotate(var(--a)) translateX(var(--d)) scale(0); opacity:0; }
}

/* HEADER */
.hdr {
  width: 100%; max-width: 480px;
  display: flex; align-items: center; justify-content: space-between;
  padding-bottom: 20px; position: relative; z-index: 10;
}
.logo {
  font-family: 'Black Ops One', sans-serif;
  font-size: 21px; color: #ff2233; letter-spacing: 2px;
  text-shadow: 0 0 14px rgba(255,34,51,.5);
  display: flex; align-items: center; gap: 6px;
}
.logo-bolt { animation: boltFlicker 3s infinite; }
@keyframes boltFlicker { 0%,90%,100%{opacity:1} 92%,98%{opacity:.3} }

.hdr-right { display: flex; gap: 10px; }
.stat-pill {
  display: flex; flex-direction: column; align-items: center;
  background: #0f0f1e; border: 1px solid #1e1e30;
  padding: 6px 14px; border-radius: 2px;
  min-width: 70px;
}
.stat-l { font-size: 9px; letter-spacing: 2px; color: #444; font-weight: 700; }
.stat-v { font-size: 22px; font-weight: 700; line-height: 1.1; }

/* LEVEL */
.lvl-section {
  width: 100%; max-width: 480px;
  margin-bottom: 22px; position: relative; z-index: 10;
}
.lvl-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 7px; }
.lvl-name-wrap { display: flex; align-items: center; gap: 8px; }
.lvl-badge {
  width: 22px; height: 22px; border-radius: 50%;
  background: #ff6600; color: #000;
  font-family: 'Black Ops One', sans-serif;
  font-size: 11px; display: flex; align-items: center; justify-content: center;
}
.lvl-name {
  font-family: 'Black Ops One', sans-serif;
  font-size: 14px; letter-spacing: 2px; color: #ff6600;
}
.lvl-xp-label { font-size: 11px; letter-spacing: 1px; color: #555; font-weight: 700; }

.exp-track {
  height: 7px; background: #0f0f1e;
  border: 1px solid #1e1e30; border-radius: 3px;
  overflow: visible; position: relative;
}
.exp-fill {
  height: 100%; border-radius: 3px;
  transition: width .6s cubic-bezier(.22,1,.36,1);
  position: relative;
}
.exp-glow {
  position: absolute; top: 50%; transform: translateY(-50%);
  width: 2px; height: 2px; border-radius: 50%;
  transition: left .6s cubic-bezier(.22,1,.36,1);
  pointer-events: none;
}
.lvl-sub-row {
  display: flex; gap: 5px; margin-top: 7px; align-items: center;
}
.lvl-dot {
  width: 8px; height: 8px; border-radius: 50%;
  transition: background .4s, box-shadow .4s;
  flex-shrink: 0;
}

/* TABS */
.tabs {
  display: flex; gap: 6px; margin-bottom: 24px;
  position: relative; z-index: 10;
}
.tab {
  padding: 7px 16px; background: transparent;
  border: 1px solid #1e1e30; color: #444;
  font-family: 'Black Ops One', sans-serif;
  font-size: 10px; letter-spacing: 2px; cursor: pointer;
  border-radius: 1px; transition: all .2s;
}
.tab:hover { border-color: #444; color: #888; }

/* RING */
.ring-wrap {
  position: relative; width: 256px; height: 256px;
  margin-bottom: 14px; z-index: 10;
}
.ring-svg { width: 100%; height: 100%; }
.ring-center {
  position: absolute; inset: 0;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
}
.time-disp {
  font-family: 'Black Ops One', sans-serif;
  font-size: 62px; line-height: 1;
  transition: color .3s;
  display: flex; align-items: center;
}
.colon { display: inline-block; margin: 0 2px; }
@keyframes blink { 0%,100%{opacity:1} 50%{opacity:.08} }
.time-mode { font-size: 10px; letter-spacing: 4px; color: #444; font-weight: 700; margin-top: 4px; }
.danger-txt {
  font-family: 'Black Ops One', sans-serif;
  font-size: 11px; letter-spacing: 3px; color: #ff0000;
  margin-top: 5px; animation: dtxt .3s infinite alternate;
}
@keyframes dtxt {
  from { opacity:.4; }
  to   { opacity:1; text-shadow: 0 0 12px #ff0000; }
}

/* EXP PREVIEW */
.exp-prev {
  display: flex; align-items: center; gap: 10px;
  margin-bottom: 20px; z-index: 10; position: relative; flex-wrap: wrap; justify-content: center;
}
.ep-val { font-family: 'Black Ops One', sans-serif; font-size: 22px; }
.ep-combo {
  border: 1px solid; font-size: 11px; letter-spacing: 1px;
  padding: 4px 12px; font-weight: 700; border-radius: 1px;
}

/* CONTROLS */
.ctrls { display: flex; gap: 10px; margin-bottom: 18px; position: relative; z-index: 10; }
.btn-pri {
  padding: 15px 38px; font-family: 'Black Ops One', sans-serif;
  font-size: 16px; letter-spacing: 3px; color: #fff;
  border-radius: 1px; cursor: pointer; transition: all .2s;
  min-width: 155px;
}
.btn-pri:hover { filter: brightness(1.2); transform: translateY(-2px); }
.btn-pri:active { transform: scale(.96); }
.btn-sec {
  padding: 15px 18px; font-family: 'Black Ops One', sans-serif;
  font-size: 11px; letter-spacing: 2px;
  background: transparent; border: 1px solid #1e1e2e;
  color: #444; border-radius: 1px; cursor: pointer; transition: all .2s;
}
.btn-sec:hover { border-color: #555; color: #aaa; }
.btn-sec:active { transform: scale(.96); }

/* FOOTER */
.total-xp { font-size: 12px; letter-spacing: 3px; color: #444; z-index: 10; position: relative; margin-bottom: 6px; }
.next-rank { font-size: 10px; letter-spacing: 2px; color: #333; z-index: 10; position: relative; font-weight: 700; }
.next-rank span { color: #555; }
`;
