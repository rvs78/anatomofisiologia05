import React, { useContext } from "react";
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, spring } from "remotion";
import timeline from "./timeline.json";

export const FPS = 30;
export const INTRO = 54; // 1,8 s
export const PAD = 14; // silenci entre frases
const RA_COLOR: Record<string, string> = { RA1: "#2a5caa", RA2: "#6b3fa0", RA3: "#9c3d10", RA4: "#0b7a83" };
const INK = "#1b1533";
const FONT_D = "BigShoulders, 'Arial Narrow', sans-serif";
const FONT_T = "Atkinson, system-ui, sans-serif";

type Scene =
  | { kind: "figure"; fig: string; hl: string[]; caption?: string }
  | { kind: "ladder"; items: string[] }
  | { kind: "cards"; items: [string, string, string][] }
  | { kind: "pairs"; items: [string, string][] }
  | { kind: "timeline"; items: string[] }
  | { kind: "planes" }
  | { kind: "split"; left: [string, string, string]; right: [string, string, string] }
  | { kind: "terms"; items: [string, string][] };

const SCENES: Record<string, Scene[]> = {
  "capsula-ra1": [
    { kind: "figure", fig: "cell", hl: ["membrana", "nucli"], caption: "La cèl·lula: unitat anatòmica i funcional" },
    { kind: "ladder", items: ["Molècula", "Cèl·lula", "Teixit", "Òrgan", "Aparell o sistema", "Organisme"] },
    { kind: "figure", fig: "cell", hl: ["nucli", "mitocondri", "ribosoma"] },
    { kind: "figure", fig: "cell", hl: ["rer", "golgi", "lisosoma"] },
    { kind: "cards", items: [["Epitelial", "Recobreix i forma glàndules", "#2a5caa"], ["Connectiu", "Uneix i sosté", "#9c3d10"], ["Muscular", "Es contrau", "#c0396b"], ["Nerviós", "Transmet informació", "#0b7a83"]] },
    { kind: "split", left: ["Teixit", "Conjunt de cèl·lules semblants amb la mateixa funció", "#2a5caa"], right: ["Òrgan", "Conjunt de teixits que fan una funció", "#1f8a4c"] },
  ],
  "capsula-ra2": [
    { kind: "figure", fig: "front", hl: [], caption: "Posició anatòmica" },
    { kind: "planes" },
    { kind: "pairs", items: [["Superior", "Inferior"], ["Anterior", "Posterior"], ["Medial", "Lateral"], ["Proximal", "Distal"]] },
    { kind: "figure", fig: "front", hl: ["frontal", "orbitaria", "deltoidal"], caption: "Regions corporals" },
    { kind: "figure", fig: "abdomen", hl: ["hcd", "epigastri", "hce", "flancd", "mesogastri", "flance", "fid", "hipogastri", "fie"], caption: "La dreta és la del pacient" },
  ],
  "capsula-ra3": [
    { kind: "split", left: ["Salut", "Equilibri dinàmic de benestar físic, mental i social", "#1f8a4c"], right: ["Malaltia", "Causa · mecanisme · manifestacions", "#9c3d10"] },
    { kind: "split", left: ["Signe", "Objectiu: es veu o es mesura (febre)", "#2a5caa"], right: ["Símptoma", "Subjectiu: ho explica el pacient (dolor)", "#c0396b"] },
    { kind: "timeline", items: ["Prepatogènica", "Patogènica", "Llindar clínic", "Pròdroms", "Període d'estat"] },
    { kind: "cards", items: [["Curació", "Sense seqüeles", "#1f8a4c"], ["Seqüeles", "Queda una alteració", "#b07a00"], ["Cronicitat", "Persisteix", "#6b3fa0"], ["Mort", "Desenllaç fatal", "#3a3252"]] },
    { kind: "terms", items: [["-itis", "inflamació"], ["-àlgia", "dolor"], ["-ectomia", "extirpació"]] },
  ],
};

const SCENES_ES: Record<string, Scene[]> = {
  "capsula-ra1": [
    { kind: "figure", fig: "cell", hl: ["membrana", "nucli"], caption: "La célula: unidad anatómica y funcional" },
    { kind: "ladder", items: ["Molécula", "Célula", "Tejido", "Órgano", "Aparato o sistema", "Organismo"] },
    { kind: "figure", fig: "cell", hl: ["nucli", "mitocondri", "ribosoma"] },
    { kind: "figure", fig: "cell", hl: ["rer", "golgi", "lisosoma"] },
    { kind: "cards", items: [["Epitelial", "Recubre y forma glándulas", "#2a5caa"], ["Conectivo", "Une y sostiene", "#9c3d10"], ["Muscular", "Se contrae", "#c0396b"], ["Nervioso", "Transmite información", "#0b7a83"]] },
    { kind: "split", left: ["Tejido", "Conjunto de células semejantes con la misma función", "#2a5caa"], right: ["Órgano", "Conjunto de tejidos que realizan una función", "#1f8a4c"] },
  ],
  "capsula-ra2": [
    { kind: "figure", fig: "front", hl: [], caption: "Posición anatómica" },
    { kind: "planes" },
    { kind: "pairs", items: [["Superior", "Inferior"], ["Anterior", "Posterior"], ["Medial", "Lateral"], ["Proximal", "Distal"]] },
    { kind: "figure", fig: "front", hl: ["frontal", "orbitaria", "deltoidal"], caption: "Regiones corporales" },
    { kind: "figure", fig: "abdomen", hl: ["hcd", "epigastri", "hce", "flancd", "mesogastri", "flance", "fid", "hipogastri", "fie"], caption: "La derecha es la del paciente" },
  ],
  "capsula-ra3": [
    { kind: "split", left: ["Salud", "Equilibrio dinámico de bienestar físico, mental y social", "#1f8a4c"], right: ["Enfermedad", "Causa · mecanismo · manifestaciones", "#9c3d10"] },
    { kind: "split", left: ["Signo", "Objetivo: se ve o se mide (fiebre)", "#2a5caa"], right: ["Síntoma", "Subjetivo: lo explica el paciente (dolor)", "#c0396b"] },
    { kind: "timeline", items: ["Prepatogénica", "Patogénica", "Umbral clínico", "Pródromos", "Periodo de estado"] },
    { kind: "cards", items: [["Curación", "Sin secuelas", "#1f8a4c"], ["Secuelas", "Queda una alteración", "#b07a00"], ["Cronicidad", "Persiste", "#6b3fa0"], ["Muerte", "Desenlace fatal", "#3a3252"]] },
    { kind: "terms", items: [["-itis", "inflamación"], ["-algia", "dolor"], ["-ectomía", "extirpación"]] },
  ],
};
const LangCtx = React.createContext<"ca" | "es">("ca");
const figOf = (lang: string, key: string) => (timeline as any)[lang === "es" ? "figures_es" : "figures"][key];

const ease = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const, easing: Easing.bezier(0.16, 1, 0.3, 1) };

export const capsuleLength = (id: string) => {
  const c = (timeline as any)[id];
  return INTRO + c.durations.reduce((a: number, d: number) => a + Math.ceil(d * FPS) + PAD, 0) + 20;
};

const Pop: React.FC<{ i: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ i, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 8 - i * 9, fps, config: { damping: 200 } });
  return <div style={{ opacity: s, translate: `0px ${interpolate(s, [0, 1], [40, 0])}px`, ...style }}>{children}</div>;
};

const GridLines: React.FC<{ F: any }> = ({ F }) => {
  const X = [262, 322, 448, 508], Y = [455, 535, 650, 775];
  return <g stroke="#fffdf8" strokeWidth={2.5} strokeDasharray="7 5">{X.map((x) => <line key={`x${x}`} x1={x} y1={Y[0]} x2={x} y2={Y[3]} />)}{Y.map((y) => <line key={`y${y}`} x1={X[0]} y1={y} x2={X[3]} y2={y} />)}</g>;
};

const Figure: React.FC<{ sc: Extract<Scene, { kind: "figure" }> }> = ({ sc }) => {
  const frame = useCurrentFrame();
  const F = figOf(useContext(LangCtx), sc.fig);
  const [, , vw, vh] = F.viewBox.split(" ").map(Number);
  return (
    <div style={{ display: "flex", gap: 60, alignItems: "center", height: "100%" }}>
      <div style={{ position: "relative", height: 760, aspectRatio: `${vw} / ${vh}`, background: "#fffdf8", borderRadius: 28, boxShadow: "0 30px 60px -30px rgba(0,0,0,.55)", padding: 20 }}>
        <svg viewBox={F.viewBox} style={{ position: "absolute", inset: 20, width: "calc(100% - 40px)", height: "calc(100% - 40px)" }}>
          <image href={staticFile(F.img.file)} x={F.img.x} y={F.img.y} width={F.img.w} height={F.img.h} preserveAspectRatio="none" />
          {F.grid && <GridLines F={F} />}
          {sc.hl.map((id, i) => {
            const [x, y] = F.parts[id].at;
            const big = sc.fig === "cell" ? 46 : sc.fig === "abdomen" ? 14 : 30;
            const r = interpolate(frame, [10 + i * 12, 30 + i * 12], [0, big], ease);
            return <circle key={id} cx={x} cy={y} r={r} fill="none" stroke="#ffd86b" strokeWidth={big / 5} />;
          })}
        </svg>
      </div>
      <div style={{ display: "grid", gap: 18 }}>
        {sc.caption && <Pop i={0}><div style={{ fontFamily: FONT_D, fontSize: 64, color: "#fffdf8" }}>{sc.caption}</div></Pop>}
        {sc.hl.slice(0, 5).map((id, i) => (
          <Pop key={id} i={i + 1}><div style={{ fontFamily: FONT_T, fontSize: 40, color: INK, background: "#ffd86b", padding: "10px 22px", borderRadius: 16, display: "inline-block" }}>{F.parts[id].name}</div></Pop>
        ))}
      </div>
    </div>
  );
};

const Card: React.FC<{ t: string; d: string; c: string; i: number; big?: boolean }> = ({ t, d, c, i, big }) => (
  <Pop i={i} style={{ flex: 1 }}>
    <div style={{ background: "#fffdf8", borderRadius: 26, borderTop: `16px solid ${c}`, padding: big ? "40px 44px" : "30px 30px", minHeight: big ? 360 : 300, boxShadow: "0 30px 60px -30px rgba(0,0,0,.55)" }}>
      <div style={{ fontFamily: FONT_D, fontSize: big ? 96 : 68, color: c, lineHeight: 1 }}>{t}</div>
      <div style={{ fontFamily: FONT_T, fontSize: big ? 46 : 36, color: INK, marginTop: 18, lineHeight: 1.25 }}>{d}</div>
    </div>
  </Pop>
);

const SceneView: React.FC<{ sc: Scene }> = ({ sc }) => {
  const frame = useCurrentFrame();
  switch (sc.kind) {
    case "figure": return <Figure sc={sc} />;
    case "ladder":
      return <div style={{ display: "flex", gap: 18, alignItems: "flex-end", height: "100%", paddingBottom: 40 }}>
        {sc.items.map((t, i) => <Pop key={t} i={i * 1.6} style={{ flex: 1 }}><div style={{ height: 160 + i * 80, background: "#fffdf8", borderRadius: 22, display: "flex", alignItems: "flex-end", justifyContent: "center", padding: 20, borderBottom: "14px solid #2a5caa", fontFamily: FONT_D, fontSize: 46, color: INK, textAlign: "center" }}>{t}</div></Pop>)}
      </div>;
    case "cards": return <div style={{ display: "flex", gap: 26, alignItems: "center", height: "100%" }}>{sc.items.map(([t, d, c], i) => <Card key={t} t={t} d={d} c={c} i={i * 1.5} />)}</div>;
    case "split": return <div style={{ display: "flex", gap: 40, alignItems: "center", height: "100%" }}><Card t={sc.left[0]} d={sc.left[1]} c={sc.left[2]} i={0} big /><Card t={sc.right[0]} d={sc.right[1]} c={sc.right[2]} i={3} big /></div>;
    case "pairs":
      return <div style={{ display: "grid", gap: 22, alignContent: "center", height: "100%" }}>{sc.items.map(([a, b], i) => (
        <Pop key={a} i={i * 1.5}><div style={{ display: "grid", gridTemplateColumns: "1fr 140px 1fr", alignItems: "center", fontFamily: FONT_D, fontSize: 64 }}>
          <div style={{ background: "#fffdf8", borderRadius: 18, padding: "12px 28px", textAlign: "right", color: INK }}>{a}</div>
          <div style={{ textAlign: "center", color: "#ffd86b" }}>⟷</div>
          <div style={{ background: "#fffdf8", borderRadius: 18, padding: "12px 28px", color: INK }}>{b}</div></div></Pop>))}</div>;
    case "timeline":
      return <div style={{ display: "flex", alignItems: "center", height: "100%", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 10, background: "#ffd86b", borderRadius: 10, scale: `${interpolate(frame, [0, 60], [0, 1], ease)} 1`, transformOrigin: "left" }} />
        <div style={{ display: "flex", gap: 18, width: "100%", position: "relative" }}>{sc.items.map((t, i) => (
          <Pop key={t} i={i * 2.2} style={{ flex: 1 }}><div style={{ background: "#fffdf8", borderRadius: 22, padding: "26px 16px", textAlign: "center", fontFamily: FONT_D, fontSize: 46, color: INK, borderTop: `12px solid ${["#1f8a4c", "#6b3fa0", "#b07a00", "#c0396b", "#9c3d10"][i]}` }}>{t}</div></Pop>))}</div></div>;
    case "terms":
      return <div style={{ display: "flex", gap: 30, alignItems: "center", height: "100%" }}>{sc.items.map(([a, b], i) => (
        <Pop key={a} i={i * 2} style={{ flex: 1 }}><div style={{ background: "#fffdf8", borderRadius: 26, padding: 40, textAlign: "center" }}>
          <div style={{ fontFamily: FONT_D, fontSize: 110, color: "#9c3d10" }}>{a}</div><div style={{ fontFamily: FONT_T, fontSize: 48, color: INK }}>{b}</div></div></Pop>))}</div>;
    case "planes": {
      const es = useContext(LangCtx) === "es";
      const F = figOf(es ? "es" : "ca", "front");
      const p = (s: number) => interpolate(frame, [s, s + 25], [0, 1], ease);
      return <div style={{ display: "flex", gap: 60, alignItems: "center", height: "100%" }}>
        <div style={{ position: "relative", height: 760, aspectRatio: "528 / 1340", background: "#fffdf8", borderRadius: 28, padding: 20 }}>
          <svg viewBox={F.viewBox} style={{ position: "absolute", inset: 20, width: "calc(100% - 40px)", height: "calc(100% - 40px)" }}>
            <image href={staticFile(F.img.file)} x={F.img.x} y={F.img.y} width={F.img.w} height={F.img.h} preserveAspectRatio="none" />
            <line x1="385" y1="20" x2="385" y2={20 + 1340 * p(5)} stroke="#c0396b" strokeWidth="8" />
            <line x1="120" y1="610" x2={120 + 528 * p(70)} y2="610" stroke="#2a5caa" strokeWidth="8" />
          </svg>
        </div>
        <div style={{ display: "grid", gap: 22 }}>
          {(es ? [["Sagital", "derecha | izquierda", "#c0396b"], ["Frontal (coronal)", "delante | detrás", "#1f8a4c"], ["Transversal", "arriba | abajo", "#2a5caa"]] : [["Sagital", "dreta | esquerra", "#c0396b"], ["Frontal (coronal)", "davant | darrere", "#1f8a4c"], ["Transversal", "dalt | baix", "#2a5caa"]]).map(([t, d, c], i) => (
            <Pop key={t} i={i * 4}><div style={{ background: "#fffdf8", borderLeft: `16px solid ${c}`, borderRadius: 18, padding: "16px 28px" }}>
              <div style={{ fontFamily: FONT_D, fontSize: 62, color: c }}>{t}</div><div style={{ fontFamily: FONT_T, fontSize: 38, color: INK }}>{d}</div></div></Pop>))}
        </div></div>;
    }
  }
};

export const Capsule: React.FC<{ id: string }> = ({ id }) => {
  const frame = useCurrentFrame();
  const c = (timeline as any)[id];
  const color = RA_COLOR[c.ra];
  const es = c.lang === "es";
  const scenes = (es ? SCENES_ES : SCENES)[c.base];
  let at = INTRO;
  const starts = c.durations.map((d: number) => { const s = at; at += Math.ceil(d * FPS) + PAD; return s; });
  return (
    <LangCtx.Provider value={es ? "es" : "ca"}><AbsoluteFill style={{ background: "#22194d", fontFamily: FONT_T }}>
      <style>{`@font-face{font-family:BigShoulders;src:url(${staticFile("big-shoulders-display-latin-900-normal.woff2")})}@font-face{font-family:Atkinson;src:url(${staticFile("atkinson-hyperlegible-latin-700-normal.woff2")})}`}</style>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.07) 2px, transparent 2.4px)", backgroundSize: "34px 34px" }} />
      {/* capçalera */}
      <div style={{ position: "absolute", left: 80, top: 50, display: "flex", gap: 20, alignItems: "center", opacity: interpolate(frame, [INTRO - 10, INTRO + 10], [0, 1], ease) }}>
        <span style={{ background: color, color: "#fff", fontWeight: 700, fontSize: 30, padding: "6px 20px", borderRadius: 99 }}>{c.ra}</span>
        <span style={{ fontFamily: FONT_D, fontSize: 52, color: "#ffd86b" }}>{c.title}</span>
      </div>
      {/* portada */}
      <Sequence durationInFrames={INTRO + 8}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: interpolate(frame, [INTRO - 8, INTRO + 8], [1, 0], ease) }}>
          <div style={{ fontFamily: FONT_T, fontSize: 36, color: "#c4bbef", letterSpacing: 6 }}>{es ? "GRAN REPASO · CÁPSULA" : "GRAN REPÀS · CÀPSULA"}</div>
          <div style={{ fontFamily: FONT_D, fontSize: 150, color: "#ffd86b", scale: interpolate(frame, [0, 20], [0.85, 1], ease) }}>{c.title}</div>
          <span style={{ background: color, color: "#fff", fontWeight: 700, fontSize: 40, padding: "8px 26px", borderRadius: 99, marginTop: 20 }}>{c.ra}</span>
        </AbsoluteFill>
      </Sequence>
      {c.lines.map((line: string, i: number) => {
        const dur = Math.ceil(c.durations[i] * FPS) + PAD;
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={dur}>
            <Audio src={staticFile(`audio/${id}-${i}.mp3`)} />
            <AbsoluteFill style={{ padding: "150px 100px 230px" }}><SceneView sc={scenes[i]} /></AbsoluteFill>
            <Caption cues={c.cues[i]} />
          </Sequence>
        );
      })}
    </AbsoluteFill></LangCtx.Provider>
  );
};

/** Subtítol de la frase que sona (talls alineats amb Whisper). */
const Caption: React.FC<{ cues: [number, number, string][] }> = ({ cues }) => {
  const t = useCurrentFrame() / FPS;
  const cur = cues.find(([a, b]) => t >= a - 0.1 && t <= b + 0.3) || (t < cues[0][0] ? cues[0] : cues[cues.length - 1]);
  return (
    <div style={{ position: "absolute", left: 160, right: 160, bottom: 50, textAlign: "center" }}>
      <span style={{ display: "inline", background: "rgba(10,6,30,.86)", color: "#fff", fontSize: 42, lineHeight: 1.45, padding: "6px 16px", borderRadius: 10, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{cur[2]}</span>
    </div>
  );
};
