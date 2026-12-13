import React from 'react';
import {useCurrentFrame} from 'remotion';

// S04 cast v1: cinematic flat-vector, realistic proportions, painted light.
// Key light warm from screen-left, cool fill on the shadow side.

export type Expr = 'neutral' | 'focus' | 'doubt' | 'guilt' | 'relief' | 'shock' | 'stare';

export type Look = {
  skin: string;
  skinShade: string;
  skinLight: string;
  hair: string;
  uniform: string;
  uniformShade: string;
  cap: boolean;
  mustache?: boolean;
  stubble?: number;
  age?: number; // 0..1 adds lines
};

export const LOOKS: Record<string, Look> = {
  lead: {skin: '#c68b67', skinShade: '#94604a', skinLight: '#e7b48e', hair: '#2b211c', uniform: '#33403f', uniformShade: '#1f2829', cap: true, stubble: 0.5, age: 0.35},
  b: {skin: '#e0b090', skinShade: '#ad7a60', skinLight: '#f5d0b0', hair: '#5a3a24', uniform: '#33403f', uniformShade: '#1f2829', cap: true, mustache: true, stubble: 0.2, age: 0.6},
  c: {skin: '#8d5a3e', skinShade: '#643c29', skinLight: '#b47a55', hair: '#1a1411', uniform: '#33403f', uniformShade: '#1f2829', cap: true, stubble: 0.35, age: 0.15},
  home: {skin: '#c68b67', skinShade: '#94604a', skinLight: '#e7b48e', hair: '#2b211c', uniform: '#5d6066', uniformShade: '#3c3e44', cap: false, stubble: 0.5, age: 0.35},
};

const EX: Record<Expr, {lid: number; low: number; bIn: number; bOut: number; bMid: number; mouth: string; lipOpen?: boolean; gaze: [number, number]}> = {
  neutral: {lid: 0.18, low: 0.05, bIn: 0, bOut: 0, bMid: 0, mouth: 'M122 279 Q150 283 178 279', gaze: [0, 0]},
  focus: {lid: 0.42, low: 0.25, bIn: 8, bOut: -2, bMid: 4, mouth: 'M124 280 Q150 279 176 280', gaze: [0.3, 0]},
  doubt: {lid: 0.12, low: 0.1, bIn: -12, bOut: 3, bMid: -5, mouth: 'M124 282 Q138 278 150 280 Q164 283 176 278', gaze: [-0.55, 0.1]},
  guilt: {lid: 0.45, low: 0.05, bIn: -10, bOut: 5, bMid: -2, mouth: 'M124 283 Q150 277 176 283', gaze: [0.1, 0.7]},
  relief: {lid: 1, low: 0, bIn: -3, bOut: 0, bMid: -2, mouth: 'M122 278 Q150 287 178 277', gaze: [0, 0]},
  shock: {lid: 0, low: 0, bIn: -14, bOut: -10, bMid: -14, mouth: 'M132 276 Q150 270 168 276 Q166 296 150 298 Q134 296 132 276', lipOpen: true, gaze: [0, 0]},
  stare: {lid: 0.08, low: 0.12, bIn: -4, bOut: 0, bMid: -2, mouth: 'M126 281 Q150 281 174 281', gaze: [0, -0.15]},
};

let uid = 0;

// Front / slight 3-4 head. viewBox 0 0 300 380. id must be unique per instance on screen.
export const Head: React.FC<{look: Look; expr?: Expr; id: string; gaze?: [number, number]; blinkSeed?: number; noBlink?: boolean; box?: [number, number, number, number]}> = ({look, expr = 'neutral', id, gaze, blinkSeed = 0, noBlink, box}) => {
  const f = useCurrentFrame() + blinkSeed * 41;
  const e = EX[expr];
  const bc = f % 117;
  const blink = noBlink ? 0 : bc < 5 ? Math.sin((bc / 5) * Math.PI) : 0;
  const lid = Math.max(e.lid, blink);
  const [gx, gy] = gaze ?? e.gaze;
  const L = look;
  const face = 'M150 72 C214 72 244 116 242 186 C241 236 224 274 190 300 C175 311 161 316 150 316 C139 316 125 311 110 300 C76 274 59 236 58 186 C56 116 86 72 150 72 Z';
  const eye = (x: number, side: -1 | 1) => {
    const y = 190;
    const al = `M${x - 25} ${y + 1} C${x - 14} ${y - 14} ${x + 12} ${y - 15} ${x + 25} ${y - 1} C${x + 12} ${y + 10} ${x - 12} ${y + 11} ${x - 25} ${y + 1} Z`;
    const top = y - 15;
    const lidY = top + lid * 26;
    const lowY = y + 11 - e.low * 10;
    const bIn = e.bIn, bOut = e.bOut, bMid = e.bMid;
    const inner = side === -1 ? x + 22 : x - 22;
    const outer = side === -1 ? x - 30 : x + 30;
    const by = y - 34;
    const brow = `M${outer} ${by + 6 + bOut} Q${x} ${by - 6 + bMid} ${inner} ${by + bIn} L${inner} ${by + 7 + bIn} Q${x} ${by + 2 + bMid} ${outer} ${by + 10 + bOut} Z`;
    return (
      <g key={x}>
        {/* socket shade */}
        <ellipse cx={x} cy={y - 6} rx={34} ry={20} fill={L.skinShade} opacity={0.35} filter={`url(#soft-${id})`} />
        <clipPath id={`eye-${id}-${x}`}>
          <path d={al} />
        </clipPath>
        <path d={al} fill="#efe4d8" />
        <g clipPath={`url(#eye-${id}-${x})`}>
          <circle cx={x + gx * 11} cy={y - 1 + gy * 5} r={10.5} fill="#4a2f22" />
          <circle cx={x + gx * 11} cy={y - 1 + gy * 5} r={10.5} fill="url(#iris-${id})" />
          <circle cx={x + gx * 11} cy={y - 1 + gy * 5} r={4.6} fill="#120c0a" />
          <circle cx={x + gx * 11 - 3.5} cy={y - 5 + gy * 5} r={2.4} fill="#fff" opacity={0.9} />
          {/* upper lid shadow on eyeball */}
          <rect x={x - 30} y={top - 4} width={60} height={9 + lid * 26} fill="#000" opacity={0.18} />
          {/* lids */}
          <rect x={x - 30} y={top - 30} width={60} height={30 + lid * 26} fill={L.skin} />
          <rect x={x - 30} y={lowY} width={60} height={30} fill={L.skin} />
        </g>
        {/* lash line */}
        <path d={`M${x - 26} ${y + 1 + (lidY - top) * 0.55} Q${x} ${lidY - 2} ${x + 26} ${y - 1 + (lidY - top) * 0.55}`} stroke="#24170f" strokeWidth={lid > 0.9 ? 3 : 4.2} fill="none" strokeLinecap="round" />
        {/* crease */}
        {lid < 0.9 && <path d={`M${x - 22} ${y - 13} Q${x} ${y - 26} ${x + 22} ${y - 14}`} stroke={L.skinShade} strokeWidth={2.5} fill="none" opacity={0.7} />}
        {/* lower lid */}
        <path d={`M${x - 20} ${lowY + 2} Q${x} ${lowY + 7} ${x + 20} ${lowY + 1}`} stroke={L.skinShade} strokeWidth={2} fill="none" opacity={0.6} />
        {(L.age ?? 0) > 0.3 && <path d={`M${x - 16} ${y + 20} Q${x} ${y + 26} ${x + 16} ${y + 19}`} stroke={L.skinShade} strokeWidth={1.8} fill="none" opacity={0.45} />}
        <path d={brow} fill={L.hair} />
      </g>
    );
  };
  return (
    <svg viewBox="0 0 300 380" overflow="visible" {...(box ? {x: box[0], y: box[1], width: box[2], height: box[3]} : {style: {overflow: 'visible', width: '100%', height: '100%'}})}>
      <defs>
        <filter id={`soft-${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={6} />
        </filter>
        <filter id={`soft2-${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={14} />
        </filter>
        <clipPath id={`face-${id}`}>
          <path d={face} />
        </clipPath>
        <linearGradient id={`shade-${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={L.skinShade} stopOpacity={0} />
          <stop offset="0.55" stopColor={L.skinShade} stopOpacity={0} />
          <stop offset="0.78" stopColor={L.skinShade} stopOpacity={0.85} />
          <stop offset="1" stopColor="#4c5a78" stopOpacity={0.9} />
        </linearGradient>
        <radialGradient id={`iris-${id}`} cx="0.5" cy="0.6" r="0.6">
          <stop offset="0" stopColor="#8a5a34" stopOpacity={0.9} />
          <stop offset="1" stopColor="#2a1810" stopOpacity={0.2} />
        </radialGradient>
        <pattern id={`stub-${id}`} width={5} height={5} patternUnits="userSpaceOnUse">
          <circle cx={1.5} cy={1.5} r={0.9} fill={L.hair} />
          <circle cx={4} cy={3.8} r={0.7} fill={L.hair} />
        </pattern>
      </defs>
      {/* neck */}
      <path d="M110 270 L190 270 L196 372 L104 372 Z" fill={L.skinShade} />
      <path d="M108 296 Q150 340 192 296 L192 320 Q150 352 108 320 Z" fill="#000" opacity={0.22} />
      {/* ears */}
      <path d="M60 170 Q40 168 42 196 Q44 226 66 232 Z" fill={L.skin} />
      <path d="M52 182 Q48 200 58 218" stroke={L.skinShade} strokeWidth={4} fill="none" />
      <path d="M240 172 Q258 170 257 196 Q255 224 236 232 Z" fill={L.skinShade} />
      {/* face */}
      <path d={face} fill={L.skin} />
      <g clipPath={`url(#face-${id})`}>
        {/* warm key light on left cheek + forehead */}
        <ellipse cx={100} cy={150} rx={50} ry={70} fill={L.skinLight} opacity={0.55} filter={`url(#soft2-${id})`} />
        <ellipse cx={108} cy={236} rx={28} ry={18} fill={L.skinLight} opacity={0.45} filter={`url(#soft-${id})`} />
        {/* cheek warmth */}
        <ellipse cx={104} cy={236} rx={20} ry={11} fill="#c45a45" opacity={0.18} filter={`url(#soft-${id})`} />
        {/* shadow side */}
        <rect x={0} y={0} width={300} height={380} fill={`url(#shade-${id})`} />
        {/* cheekbone hollow */}
        <path d="M200 228 Q214 258 196 286" stroke={L.skinShade} strokeWidth={10} fill="none" opacity={0.35} filter={`url(#soft-${id})`} />
        {/* jaw underside */}
        <path d="M70 260 Q150 345 230 260 L240 400 L60 400 Z" fill={L.skinShade} opacity={0.25} filter={`url(#soft-${id})`} />
        {/* stubble */}
        {(L.stubble ?? 0) > 0 && <path d="M74 240 Q84 300 150 318 Q216 300 226 240 Q214 262 196 262 Q176 300 150 300 Q124 300 104 262 Q86 262 74 240 Z" fill={`url(#stub-${id})`} opacity={L.stubble} />}
        {/* forehead lines */}
        {(L.age ?? 0) > 0.3 && (
          <g stroke={L.skinShade} strokeWidth={2} fill="none" opacity={0.35 + (expr === 'doubt' || expr === 'shock' ? 0.3 : 0)}>
            <path d="M112 128 Q150 120 188 128" />
            <path d="M120 140 Q150 134 180 140" />
          </g>
        )}
        {/* hair line under cap / or hair */}

        {L.cap && (
          <>
            {/* cap brim shadow on forehead */}
            <rect x={0} y={112} width={300} height={34} fill="#1b1410" opacity={0.35} filter={`url(#soft-${id})`} />
            <path d="M58 150 L58 196 Q66 200 70 186 L72 150 Z" fill={L.hair} />
            <path d="M242 150 L242 196 Q234 200 230 186 L228 150 Z" fill={L.hair} />
          </>
        )}
      </g>
      {eye(110, -1)}
      {eye(190, 1)}
      {/* nose */}
      <path d="M160 196 Q166 226 172 244 Q176 256 162 258" fill={L.skinShade} opacity={0.55} />
      <path d="M150 196 L146 236" stroke={L.skinLight} strokeWidth={4} opacity={0.5} strokeLinecap="round" />
      <path d="M130 250 Q138 262 150 259 Q162 262 172 250" stroke={L.skinShade} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <ellipse cx={139} cy={254} rx={5} ry={2.6} fill="#3a2016" opacity={0.75} />
      <ellipse cx={162} cy={254} rx={5} ry={2.6} fill="#3a2016" opacity={0.75} />
      <ellipse cx={146} cy={243} rx={6} ry={4} fill={L.skinLight} opacity={0.7} />
      {/* nasolabial */}
      <path d="M126 252 Q116 266 120 282" stroke={L.skinShade} strokeWidth={2.4} fill="none" opacity={0.45} />
      <path d="M174 252 Q186 266 182 282" stroke={L.skinShade} strokeWidth={2.4} fill="none" opacity={0.55} />
      {/* mustache */}
      {L.mustache && <path d="M118 272 Q134 258 150 266 Q166 258 182 272 Q168 270 150 274 Q132 270 118 272 Z" fill={L.hair} />}
      {/* mouth */}
      {e.lipOpen && <path d={e.mouth} fill="#3a1612" />}
      <path d={e.mouth} stroke="#5a2a22" strokeWidth={4} fill="none" strokeLinecap="round" />
      {!e.lipOpen && <path d="M132 287 Q150 296 168 287 Q150 292 132 287 Z" fill={L.skinShade} opacity={0.6} />}
      <path d="M140 300 Q150 304 160 300" stroke={L.skinShade} strokeWidth={3} fill="none" opacity={0.5} />
      {!L.cap && (
        <g>
          <path d="M56 176 Q36 96 96 64 Q150 36 212 60 Q262 86 246 178 Q240 132 226 118 Q200 96 160 104 Q120 92 92 112 Q66 128 56 176 Z" fill={L.hair} />
          <path d="M96 66 Q150 40 210 62 Q170 58 140 72 Q116 70 96 66 Z" fill="#fff" opacity={0.08} />
          <g stroke="#000" strokeWidth={2.5} opacity={0.25} fill="none">
            <path d="M110 80 Q130 92 150 84" />
            <path d="M160 78 Q186 92 210 84" />
          </g>
          <path d="M60 150 Q56 120 74 100" stroke="#ffc58a" strokeWidth={3} opacity={0.5} fill="none" />
        </g>
      )}
      {/* cap */}
      {L.cap && (
        <g>
          <path d="M52 132 Q50 60 150 46 Q252 58 250 132 Z" fill={L.uniformShade} />
          <path d="M52 132 Q50 60 150 46 Q130 70 112 132 Z" fill={L.uniform} />
          <path d="M60 84 Q150 54 242 84" stroke="#000" strokeWidth={2} opacity={0.3} fill="none" />
          <rect x={52} y={116} width={198} height={18} rx={4} fill="#16191b" />
          <path d="M44 134 Q150 112 258 134 Q258 152 240 156 Q150 140 62 156 Q44 152 44 134 Z" fill="#0f1213" />
          <path d="M48 134 Q150 114 254 134" stroke="#b98a5c" strokeWidth={2.5} opacity={0.55} fill="none" />
          <circle cx={150} cy={104} r={9} fill="#9c8457" />
          <circle cx={147} cy={101} r={3} fill="#e8d6a8" opacity={0.8} />
        </g>
      )}
      {/* warm rim light, left edge */}
      <clipPath id={`rimc-${id}`}>
        <rect x={30} y={L.cap ? 150 : 90} width={86} height={170} />
      </clipPath>
      <path d={face} stroke="#ffc58a" strokeWidth={7} fill="none" opacity={0.7} clipPath={`url(#rimc-${id})`} />
    </svg>
  );
};

// Shoulders + head, for close-ups. viewBox 0 0 400 560
export const Bust: React.FC<{look: Look; expr?: Expr; id: string; gaze?: [number, number]; tilt?: number; turn?: number; noBlink?: boolean}> = ({look, expr, id, gaze, tilt = 0, turn = 0, noBlink}) => {
  const L = look;
  return (
    <svg viewBox="0 0 400 560" style={{overflow: 'visible', width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id={`jk-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={L.uniform} />
          <stop offset="0.6" stopColor={L.uniform} />
          <stop offset="1" stopColor={L.uniformShade} />
        </linearGradient>
      </defs>
      <g transform={`rotate(${tilt} 200 300) translate(${turn * 8} 0)`}>
        <Head look={look} expr={expr} id={id} gaze={gaze} noBlink={noBlink} box={[50, 20, 300, 380]} />
      </g>
      {/* torso */}
      <path d="M0 560 Q8 430 110 392 L160 372 L240 372 L290 392 Q392 430 400 560 Z" fill={`url(#jk-${id})`} />
      {L.cap ? (
        <>
          <path d="M160 372 L200 450 L240 372 Z" fill="#cfc9bd" />
          <path d="M184 404 L200 450 L216 404 L208 560 L192 560 Z" fill="#1d2224" />
          <path d="M160 372 L200 450 L172 470 L140 384 Z" fill={L.uniformShade} />
          <path d="M240 372 L200 450 L228 470 L260 384 Z" fill={L.uniformShade} />
          <path d="M60 470 L130 470" stroke="#000" strokeWidth={3} opacity={0.25} />
          <rect x={268} y={462} width={58} height={8} rx={3} fill="#000" opacity={0.25} />
          <circle cx={226} cy={500} r={6} fill="#9c8457" />
          <circle cx={226} cy={540} r={6} fill="#9c8457" />
        </>
      ) : (
        <>
          <path d="M150 376 Q200 420 250 376 L250 392 Q200 438 150 392 Z" fill={L.uniformShade} />
          <g stroke="#000" opacity={0.12} strokeWidth={3}>
            {[420, 450, 480, 510, 540].map((y) => (
              <path key={y} d={`M30 ${y} Q200 ${y + 12} 370 ${y}`} fill="none" />
            ))}
          </g>
        </>
      )}
      <path d="M8 560 Q14 440 110 394" stroke="#ffc58a" strokeWidth={4} opacity={0.6} fill="none" />

    </svg>
  );
};

// Full body, profile facing right, aiming a rifle. viewBox 0 0 600 900
export const Aimer: React.FC<{look: Look; id: string; flash?: number; recoil?: number; squint?: boolean; lower?: number}> = ({look, id, flash = 0, recoil = 0, lower = 0}) => {
  const L = look;
  const r = recoil * 10; // px kick back
  const rot = -lower * 22;
  return (
    <svg viewBox="0 0 600 900" style={{overflow: 'visible', width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id={`ub-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={L.uniformShade} />
          <stop offset="0.5" stopColor={L.uniform} />
          <stop offset="1" stopColor={L.uniform} />
        </linearGradient>
        <radialGradient id={`fl-${id}`}>
          <stop offset="0" stopColor="#fffbe6" />
          <stop offset="0.35" stopColor="#ffd06a" />
          <stop offset="1" stopColor="#ff7a1a" stopOpacity={0} />
        </radialGradient>
        <filter id={`b-${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={8} />
        </filter>
      </defs>
      <ellipse cx={230} cy={886} rx={170} ry={14} fill="#000" opacity={0.3} />
      {/* legs */}
      <path d="M196 520 L150 870 L196 872 L236 560 Z" fill={L.uniformShade} />
      <path d="M240 520 L292 864 L338 866 L280 520 Z" fill={L.uniform} />
      <path d="M138 862 Q140 840 196 846 L206 880 L130 882 Z" fill="#141617" />
      <path d="M286 856 Q300 838 352 852 L360 880 L284 880 Z" fill="#141617" />
      <g transform={`translate(${-r} 0)`}>
        {/* torso leaning forward */}
        <path d="M176 300 Q190 268 250 268 Q300 272 304 320 L292 540 Q236 556 180 536 Z" fill={`url(#ub-${id})`} />
        <rect x={178} y={500} width={118} height={18} fill="#121516" />
        <rect x={250} y={498} width={18} height={22} rx={3} fill="#9c8457" />
        {/* back rim light */}
        <path d="M178 300 Q170 420 182 534" stroke="#ffc58a" strokeWidth={4} opacity={0.6} fill="none" />
        <g transform={`translate(0 -62) rotate(${rot} 270 330)`}>
          {/* rear arm (trigger) */}
          <path d="M240 300 Q206 360 250 400 L318 380 L310 360 L262 372 Q250 350 268 314 Z" fill={L.uniformShade} />
          {/* rifle */}
          <g>
            <path d="M210 352 L300 330 L310 362 L230 392 Q206 392 210 352 Z" fill="#5b3a22" />
            <path d="M296 326 L560 318 L560 332 L306 354 Z" fill="#6b4529" />
            <rect x={300} y={318} width={300} height={8} rx={3} fill="#2a2d30" />
            <rect x={340} y={308} width={22} height={12} rx={2} fill="#2a2d30" />
            <path d="M300 320 L600 314" stroke="#d9b98a" strokeWidth={2} opacity={0.6} />
            <rect x={596} y={312} width={8} height={10} fill="#1c1e20" />
          </g>
          {/* front arm under the stock */}
          <path d="M258 306 Q300 296 360 324 L436 330 L438 356 L356 360 Q290 356 258 346 Z" fill={L.uniform} />
          <path d="M300 340 Q360 352 436 350" stroke="#000" strokeWidth={3} opacity={0.25} fill="none" />
          <ellipse cx={444} cy={342} rx={18} ry={13} fill={L.skin} />
          <ellipse cx={312} cy={372} rx={16} ry={12} fill={L.skin} />
          {flash > 0 && (
            <g opacity={flash}>
              <ellipse cx={640} cy={318} rx={90 * flash + 20} ry={40 * flash + 10} fill={`url(#fl-${id})`} />
              <path d="M604 318 L700 300 L660 318 L720 336 Z" fill="#fff1c0" opacity={0.9} />
              <circle cx={640} cy={318} r={140} fill="#ffb347" opacity={0.25} filter={`url(#b-${id})`} />
            </g>
          )}
        </g>
        {/* head in profile, facing right */}
        <g transform="translate(236 168) rotate(8 70 80)">
          <defs>
            <linearGradient id={`ph-${id}`} x1="0" x2="1">
              <stop offset="0" stopColor={L.skinShade} />
              <stop offset="0.45" stopColor={L.skin} />
              <stop offset="1" stopColor={L.skinLight} />
            </linearGradient>
          </defs>
          {/* neck */}
          <path d="M40 112 L84 120 L92 160 L36 158 Z" fill={L.skinShade} />
          {/* head */}
          <path d="M12 60 Q10 28 50 22 L100 30 Q110 44 108 58 L106 66 Q114 76 126 88 Q122 94 112 95 L114 100 Q110 103 111 106 Q114 110 108 114 Q112 122 106 128 Q96 136 84 134 L64 128 Q40 122 26 104 Q12 86 12 60 Z" fill={`url(#ph-${id})`} />
          {/* hair back + sideburn */}
          <path d="M12 60 Q12 40 30 34 L50 40 L46 74 Q40 96 30 104 Q12 86 12 60 Z" fill={L.hair} />
          <path d="M58 44 L70 44 L68 76 L60 80 Z" fill={L.hair} />
          {/* ear */}
          <path d="M40 62 Q30 60 30 76 Q30 94 44 96 Q50 90 48 78 Z" fill={L.skin} />
          <path d="M37 70 Q34 80 40 88" stroke={L.skinShade} strokeWidth={3} fill="none" />
          {/* jaw shade */}
          <path d="M60 100 Q70 126 100 130 Q86 136 70 132 Q54 124 52 104 Z" fill={L.skinShade} opacity={0.6} />
          {/* stubble */}
          {(L.stubble ?? 0) > 0 && <path d="M70 104 Q80 126 106 128 Q112 120 108 114 Q96 116 86 108 Z" fill={L.hair} opacity={0.25 * (L.stubble ?? 0) + 0.1} />}
          {L.mustache && <path d="M100 96 Q114 94 118 101 Q108 104 100 102 Z" fill={L.hair} />}
          {/* brow + aiming eye (squint) */}
          <path d="M84 56 Q96 50 108 56 L106 60 Q96 56 86 60 Z" fill={L.hair} />
          <path d="M90 68 Q98 63 106 67 Q100 71 92 70 Z" fill="#efe4d8" />
          <circle cx={100} cy={67.5} r={2.6} fill="#1a0f0b" />
          <path d="M88 67 Q98 61 107 66" stroke="#24170f" strokeWidth={3} fill="none" strokeLinecap="round" />
          <path d="M90 74 Q98 76 104 72" stroke={L.skinShade} strokeWidth={1.6} fill="none" />
          {/* nostril + lips */}
          <path d="M108 90 Q112 93 116 91" stroke={L.skinShade} strokeWidth={2.5} fill="none" />
          <path d="M106 105 L113 105" stroke="#5a2a22" strokeWidth={2.5} strokeLinecap="round" />
          {/* warm rim on face front */}
          <path d="M108 58 L106 66 Q114 76 126 88" stroke="#ffd2a0" strokeWidth={3} fill="none" strokeLinecap="round" />
          <path d="M106 128 Q112 120 108 114" stroke="#ffd2a0" strokeWidth={2.5} fill="none" opacity={0.7} />
          {/* cap */}
          <path d="M4 46 Q2 -6 58 -10 Q108 -8 110 40 Z" fill={L.uniform} />
          <path d="M4 46 Q2 -6 58 -10 Q30 10 26 46 Z" fill={L.uniformShade} />
          <rect x={4} y={32} width={108} height={14} rx={2} fill="#16191b" />
          <path d="M96 44 Q128 40 146 52 Q124 57 96 52 Z" fill="#0f1213" />
          <circle cx={100} cy={22} r={5} fill="#9c8457" />
        </g>
      </g>
    </svg>
  );
};
