import {useId,type ReactNode} from 'react';

export type Scene = {art: ReactNode; slots: [number, number][]; mode: 'bob' | 'skate' | 'sway' | 'cheer'; tagline: string};

const rnd = (i: number, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const COLS = ['#ffcf6b', '#ff7a8a', '#7ee8b0', '#7cc4ff', '#c79bff'];

const Defs = () => <defs>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="glowL" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="blur6"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="blur14"><feGaussianBlur stdDeviation="14"/></filter>
  <radialGradient id="halo"><stop offset="0" stopColor="#fff" stopOpacity=".95"/><stop offset=".25" stopColor="#fff" stopOpacity=".35"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></radialGradient>
  <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd88a" stopOpacity=".5"/><stop offset="1" stopColor="#ffd88a" stopOpacity="0"/></linearGradient>
  <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0"/><stop offset="1" stopColor="#000" stopOpacity=".55"/></linearGradient>
</defs>;
const Halo = ({x, y, r, c, o = 0.55}: {x: number; y: number; r: number; c: string; o?: number}) => { const id = useId(); return <g pointerEvents="none"><defs><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={o}/><stop offset=".35" stopColor={c} stopOpacity={o * .45}/><stop offset="1" stopColor={c} stopOpacity="0"/></radialGradient></defs><circle cx={x} cy={y} r={r} fill={`url(#${id})`} style={{mixBlendMode: 'screen'}}/></g>; };
const Bulb = ({x, y, c, r = 3, d = 0}: {x: number; y: number; c: string; r?: number; d?: number}) => <g className="tw" style={{animationDelay: `${d}s`}}><circle cx={x} cy={y} r={r * 3.2} fill={c} opacity=".3" filter="url(#blur6)"/><circle cx={x} cy={y} r={r} fill={c}/><circle cx={x} cy={y} r={r * .45} fill="#fff"/></g>;
const Stars = ({n = 60, h = 190}: {n?: number; h?: number}) => <g>{Array.from({length: n}, (_, i) => <circle key={i} className="tw" style={{animationDelay: `${rnd(i, 2) * 3}s`}} cx={rnd(i) * 800} cy={rnd(i, 3) * h} r={0.5 + rnd(i, 4) * 1.1} fill="#fff6dc" opacity={.5 + rnd(i, 5) * .5}/>)}</g>;
const Strand = ({y, a = 0, b = 800, sag = 20, n = 18, seed = 1}: {y: number; a?: number; b?: number; sag?: number; n?: number; seed?: number}) => <g>
  <path d={`M${a} ${y} Q${(a + b) / 2} ${y + sag * 2} ${b} ${y}`} stroke="#0c0a10" strokeWidth="1.6" fill="none"/>
  {Array.from({length: n}, (_, i) => { const t = (i + .5) / n; return <Bulb key={i} x={a + (b - a) * t} y={y + sag * 2 * 2 * t * (1 - t) * .5 + 3} c={COLS[(i + seed) % 5]} r={2.4} d={(i % 5) * .35}/>; })}</g>;
const Snow = ({n = 46}: {n?: number}) => <g pointerEvents="none">{Array.from({length: n}, (_, i) => <circle key={i} className="flake" style={{animationDelay: `${-rnd(i, 7) * 10}s`, animationDuration: `${6 + rnd(i, 8) * 6}s`}} cx={rnd(i, 9) * 800} cy="0" r={0.9 + rnd(i, 10) * 1.8} fill="#fff" opacity={.45 + rnd(i, 11) * .5}/>)}</g>;
const Lamp = ({x, y, h = 120, c = '#ffd88a'}: {x: number; y: number; h?: number; c?: string}) => <g><rect x={x - 2} y={y - h} width="4" height={h} fill="#15121c"/><rect x={x - 9} y={y - h - 4} width="18" height="6" rx="3" fill="#15121c"/><Halo x={x} y={y - h + 6} r={34} c={c}/><Bulb x={x} y={y - h + 4} c={c} r={4}/></g>;
const Tree = ({x, y, s = 1, lit = true, seed = 0}: {x: number; y: number; s?: number; lit?: boolean; seed?: number}) => <g transform={`translate(${x} ${y}) scale(${s})`}>
  <rect x="-5" y="-4" width="10" height="26" fill="#2a1b12"/>
  {[[-110, 38, 0.9], [-80, 52, 1], [-48, 64, 1.1], [-14, 76, 1.2]].map(([t, w], i) => <polygon key={i} points={`0,${t - 22} ${-w},${t + 34} ${w},${t + 34}`} fill={['#0e3d27', '#115232', '#14623b', '#17724a'][i]}/>)}
  {lit && Array.from({length: 26}, (_, i) => { const yy = -100 + rnd(i, seed + 1) * 112, w = 12 + (yy + 100) * .5; return <Bulb key={i} x={(rnd(i, seed + 2) - .5) * w * 1.6} y={yy} c={COLS[i % 5]} r={2.2} d={rnd(i, 3) * 2}/>; })}
  <polygon points="0,-148 5,-134 20,-134 8,-125 12,-110 0,-119 -12,-110 -8,-125 -20,-134 -5,-134" fill="#ffd36b" filter="url(#glow)"/></g>;

const Floor = ({y, a, b}: {y: number; a: string; b: string}) => <g><defs><linearGradient id={`fl${y}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a}/><stop offset="1" stopColor={b}/></linearGradient></defs><rect y={y} width="800" height={450 - y} fill={`url(#fl${y})`}/></g>;
const Reflect = ({x, w, y, c, h = 70, o = .3}: {x: number; w: number; y: number; c: string; h?: number; o?: number}) => { const id = useId(); return <g pointerEvents="none"><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity={o}/><stop offset="1" stopColor={c} stopOpacity="0"/></linearGradient></defs><rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} filter="url(#blur6)" style={{mixBlendMode: 'screen'}}/></g>; };

/* ---------- 1. Winter Wonderland ---------- */
const winter: Scene = {
  mode: 'cheer', tagline: 'A neon fairground in Hyde Park, built for agents',
  slots: [[12, 84], [26, 90], [40, 85], [54, 92], [68, 85], [82, 90], [32, 76], [62, 76]],
  art: <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice"><Defs/>
    <defs><linearGradient id="w-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050818"/><stop offset=".55" stopColor="#1e1650"/><stop offset=".85" stopColor="#6a2e6a"/><stop offset="1" stopColor="#c0587a"/></linearGradient></defs>
    <rect width="800" height="450" fill="url(#w-sky)"/><Stars/>
    <path d="M-20 120 Q200 40 420 110 T820 70" stroke="#5ff0c8" strokeWidth="26" fill="none" opacity=".18" filter="url(#blur14)"/><path d="M-20 160 Q240 90 460 150 T820 120" stroke="#c07bff" strokeWidth="22" fill="none" opacity=".16" filter="url(#blur14)"/>
    <path d="M0 330 L0 290 L40 270 L70 290 L110 255 L150 285 L200 260 L260 290 L330 275 L420 295 L500 268 L560 288 L640 262 L700 288 L760 270 L800 285 V340Z" fill="#120b2e"/>
    {Array.from({length: 40}, (_, i) => <rect key={i} className="tw" style={{animationDelay: `${rnd(i) * 3}s`}} x={20 + rnd(i, 4) * 760} y={272 + rnd(i, 5) * 40} width="3" height="4" fill="#ffd88a" opacity=".7"/>)}
    <g transform="translate(400 190)"><Halo x={0} y={0} r={170} c="#5a7bff" o={.25}/>
      <path d="M-78 250L-8 0M78 250L8 0" stroke="#2b2150" strokeWidth="9" fill="none"/><path d="M-78 250L-8 0M78 250L8 0" stroke="#7fd8ff" strokeWidth="2" fill="none" filter="url(#glow)"/>
      <g className="wheel"><circle r="138" fill="none" stroke="#7fd8ff" strokeWidth="5" filter="url(#glowL)"/><circle r="104" fill="none" stroke="#ff8ad8" strokeWidth="2.5" filter="url(#glow)"/><circle r="64" fill="none" stroke="#7fd8ff" strokeWidth="1.5" opacity=".6"/>
        {Array.from({length: 16}, (_, i) => <line key={i} x2="0" y2="-138" stroke="#bfeaff" strokeWidth="1.4" transform={`rotate(${i * 22.5})`} opacity=".8"/>)}
        {Array.from({length: 16}, (_, i) => <circle key={i} cy="-138" r="2.6" fill="#fff" transform={`rotate(${i * 22.5 + 11})`} filter="url(#glow)"/>)}
        {Array.from({length: 12}, (_, i) => <g key={i} transform={`rotate(${i * 30}) translate(0 -138)`}><g className="gondola"><path d="M-14 4h28a5 5 0 015 5v14a5 5 0 01-5 5h-18l-6 6v-6h-4a5 5 0 01-5-5V9a5 5 0 015-5z" fill={COLS[i % 5]} filter="url(#glow)"/><rect x="-10" y="9" width="20" height="9" rx="2" fill="#0a0d24" opacity=".75"/><circle cx="-4" cy="14" r="1.6" fill="#7ee8b0"/><circle cx="2" cy="14" r="1.6" fill="#7ee8b0"/><circle cx="8" cy="14" r="1.6" fill="#7ee8b0"/></g></g>)}
      </g><circle r="14" fill="#1b1442" stroke="#7fd8ff" strokeWidth="3" filter="url(#glow)"/></g>
    {[{x: 40, w: 150, c: '#ff5f8a', t: 'HOT OIL'}, {x: 600, w: 160, c: '#5ff0c8', t: 'BYTE SNACKS'}].map((s, i) => <g key={i}><rect x={s.x} y="268" width={s.w} height="72" fill="#1a1238"/><polygon points={`${s.x - 10},268 ${s.x + s.w / 2},236 ${s.x + s.w + 10},268`} fill="#2a1c58"/><rect x={s.x + 12} y="284" width={s.w - 24} height="34" fill={s.c} opacity=".85" filter="url(#glow)"/><text x={s.x + s.w / 2} y="307" textAnchor="middle" fontFamily="DM Sans" fontWeight="800" fontSize="15" fill="#1a1238">{s.t}</text><Strand y={268} a={s.x - 10} b={s.x + s.w + 10} sag={5} n={9} seed={i}/></g>)}
    {[{x: 215, w: 90}, {x: 500, w: 90}].map((s, i) => <g key={i}><rect x={s.x} y="294" width={s.w} height="50" fill="#22174a"/><polygon points={`${s.x - 8},294 ${s.x + s.w / 2},270 ${s.x + s.w + 8},294`} fill="#3a2a78"/><rect x={s.x + 10} y="306" width={s.w - 20} height="20" fill="#ffd36b" opacity=".85" filter="url(#glow)"/></g>)}
    <Tree x={30} y={344} s={.8} seed={1}/><Tree x={770} y={344} s={.8} seed={2}/><Tree x={330} y={346} s={.55} seed={3}/><Tree x={470} y={346} s={.55} seed={4}/>
    <Floor y={338} a="#1d1440" b="#0a0716"/>
    {[[110, 80, '#ff5f8a'], [260, 60, '#ffd36b'], [400, 110, '#7fd8ff'], [540, 60, '#ffd36b'], [680, 90, '#5ff0c8']].map(([x, w, c], i) => <Reflect key={i} x={x as number} w={w as number} y={344} c={c as string} h={90} o={.28}/>)}
    {Array.from({length: 7}, (_, i) => <path key={i} d={`M${rnd(i) * 800} 350 q60 8 120 0`} stroke="#fff" strokeWidth=".8" opacity=".08" fill="none"/>)}
    <Lamp x={160} y={344} h={110} c="#ffb3d6"/><Lamp x={640} y={344} h={110} c="#9be3ff"/>
    <Snow/></svg>,
};

/* ---------- 2. The Mistletoe Arms ---------- */
const pub: Scene = {
  mode: 'cheer', tagline: 'Pub quiz night — all pints are served in tokens',
  slots: [[18, 80], [32, 87], [46, 80], [60, 88], [74, 80], [86, 87], [26, 92], [68, 93]],
  art: <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice"><Defs/>
    <defs><linearGradient id="p-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2d27"/><stop offset="1" stopColor="#0f1c18"/></linearGradient><linearGradient id="p-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a4a24"/><stop offset="1" stopColor="#3f2411"/></linearGradient><linearGradient id="p-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a2a15"/><stop offset="1" stopColor="#1c0f08"/></linearGradient></defs>
    <rect width="800" height="450" fill="url(#p-wall)"/>
    {Array.from({length: 6}, (_, i) => <rect key={i} x={i * 135 + 10} y="30" width="110" height="170" rx="4" fill="none" stroke="#0b1511" strokeWidth="3" opacity=".7"/>)}
    <rect y="196" width="800" height="12" fill="#6b3f1d"/><rect y="208" width="800" height="130" fill="#13241e"/>
    {Array.from({length: 14}, (_, i) => <rect key={i} x={i * 60 + 6} y="214" width="48" height="116" rx="3" fill="none" stroke="#0a1511" strokeWidth="3"/>)}
    <g><rect x="250" y="40" width="300" height="130" rx="6" fill="#0b0f12" stroke="#7a4a24" strokeWidth="6"/>
      {[0, 1, 2, 3].map(r => <g key={r}>{[0, 1, 2].map(c => <g key={c}><rect x={262 + c * 96} y={50 + r * 30} width="88" height="24" rx="2" fill="#1a2128" stroke="#2b3640"/>{[0, 1, 2, 3, 4, 5].map(k => <circle key={k} className="tw" style={{animationDelay: `${rnd(r * 9 + c * 3 + k) * 2}s`}} cx={270 + c * 96 + k * 8} cy={62 + r * 30} r="1.8" fill={rnd(r + c + k) > .6 ? '#ffb347' : '#46ff9a'}/>)}<rect x={314 + c * 96} y={57 + r * 30} width="30" height="10" fill="#0b0f12"/></g>)}</g>)}
      <rect x="250" y="40" width="300" height="130" fill="none" stroke="#ffb347" strokeWidth="1" opacity=".25" filter="url(#glow)"/></g>
    <g transform="translate(20 52)"><rect width="200" height="124" rx="8" fill="#050a12" stroke="#7fd8ff" strokeWidth="3" filter="url(#glow)"/><text x="100" y="30" textAnchor="middle" fontFamily="Instrument Serif,serif" fontStyle="italic" fontSize="26" fill="#fff">Pub Quiz</text><text x="100" y="52" textAnchor="middle" fontFamily="DM Sans" fontSize="10.5" fontWeight="700" letterSpacing="1" fill="#7fd8ff">ROUND 3 · PROMPT ENGINEERING</text><text x="100" y="78" textAnchor="middle" fontFamily="DM Sans" fontSize="12" fill="#ffd36b">Q7. Tokens in a mince pie?</text><rect x="20" y="92" width="72" height="18" rx="4" fill="#7ee8b022" stroke="#7ee8b0"/><text x="56" y="105" textAnchor="middle" fontFamily="DM Sans" fontSize="10" fontWeight="700" fill="#7ee8b0">BYTE 42</text><rect x="108" y="92" width="72" height="18" rx="4" fill="#ff7a8a22" stroke="#ff7a8a"/><text x="144" y="105" textAnchor="middle" fontFamily="DM Sans" fontSize="10" fontWeight="700" fill="#ff7a8a">LOOP 39</text></g>
    <g><rect x="580" y="52" width="180" height="140" rx="90" fill="#08101c" stroke="#6b3f1d" strokeWidth="8"/>{Array.from({length: 22}, (_, i) => <circle key={i} className="tw" style={{animationDelay: `${rnd(i) * 3}s`}} cx={620 + rnd(i, 2) * 100} cy={80 + rnd(i, 3) * 90} r={1 + rnd(i, 4)} fill="#fff"/>)}<path d="M580 122 Q670 98 760 122" stroke="#1a3a5a" strokeWidth="2" fill="none"/></g>
    <g transform="translate(560 230)"><path d="M0 0 Q30 28 60 0" stroke="#2f7d4a" strokeWidth="5" fill="none"/>{[8, 22, 36, 50].map((x, i) => <circle key={i} cx={x} cy={14 - Math.abs(x - 30) * .12} r="4" fill="#ff7a8a"/>)}</g>
    <Strand y={186} a={0} b={800} sag={10} n={30} seed={2}/>
    <g className="neon"><rect x="300" y="12" width="200" height="30" rx="15" fill="#0a0a0f" stroke="#ff8aa6" strokeWidth="2" filter="url(#glow)"/><text x="400" y="33" textAnchor="middle" fontFamily="Instrument Serif,serif" fontStyle="italic" fontSize="22" fill="#ffb3c6" filter="url(#glow)">The Mistletoe Arms</text></g>
    {[235, 565].map(x => <g key={x}><line x1={x} y1="0" x2={x} y2="170" stroke="#0a0a0f" strokeWidth="2"/><polygon points={`${x - 70},330 ${x - 16},176 ${x + 16},176 ${x + 70},330`} fill="url(#beam)" opacity=".5"/><path d={`M${x - 26} 188 L${x - 12} 168 H${x + 12} L${x + 26} 188Z`} fill="#c98a2a"/><Bulb x={x} y={190} c="#ffe2a8" r={6}/></g>)}
    <rect y="326" width="800" height="124" fill="url(#p-floor)"/>
    {Array.from({length: 9}, (_, i) => <line key={i} x1="0" y1={332 + i * 14 + i * i * .5} x2="800" y2={332 + i * 14 + i * i * .5} stroke="#1c0f08" strokeWidth="1.5" opacity=".7"/>)}
    <g><rect y="258" width="800" height="14" fill="#a8672f"/><rect y="272" width="800" height="58" fill="url(#p-wood)"/><rect y="258" width="800" height="3" fill="#e3a560" opacity=".7"/><rect y="318" width="800" height="5" fill="#caa24a"/>
      {[{x: 90, t: 'TOKEN ALE', c: '#ffb347'}, {x: 200, t: 'CONTEXT STOUT', c: '#6b3a1a'}, {x: 310, t: 'LATENCY LAGER', c: '#ffe27a'}, {x: 420, t: 'MULLED RAM', c: '#d9406a'}].map((t, i) => <g key={i}><rect x={t.x - 5} y="224" width="10" height="34" fill="#c9ced4"/><rect x={t.x - 9} y="220" width="18" height="8" rx="3" fill="#9aa1a8"/><rect x={t.x - 20} y="238" width="40" height="14" rx="3" fill="#0c1016" stroke={t.c} strokeWidth="1"/><text x={t.x} y="248" textAnchor="middle" fontFamily="DM Sans" fontSize="5.4" fontWeight="800" fill={t.c}>{t.t}</text></g>)}
      {[500, 540, 580, 620, 660, 700, 740].map((x, i) => <g key={x}><path d={`M${x - 9} 236 h18 l-3 22 h-12z`} fill={['#ffb347', '#6b3a1a', '#ffe27a'][i % 3]} opacity=".92"/><rect x={x - 9} y="236" width="18" height="5" fill="#fff" opacity=".8"/></g>)}</g>
    {[90, 200, 330, 460, 590, 710].map((x, i) => <g key={x}><rect x={x - 2.5} y="332" width="5" height="56" fill="#4b3a2c"/><ellipse cx={x} cy="330" rx="21" ry="8" fill="#8f2a2a"/><ellipse cx={x} cy="327" rx="21" ry="7" fill="#b13a3a"/><ellipse cx={x} cy="391" rx="19" ry="6" fill="#241209"/></g>)}
    {[[250, 396], [560, 404]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y + 20} rx="62" ry="10" fill="#000" opacity=".35"/><rect x={x - 3} y={y} width="6" height="22" fill="#2a1a0f"/><ellipse cx={x} cy={y} rx="56" ry="15" fill="#7a4a24"/><ellipse cx={x} cy={y - 3} rx="56" ry="14" fill="#a2672f"/><rect x={x - 3} y={y - 22} width="6" height="14" rx="1" fill="#f3ebdc"/><Bulb x={x} y={y - 26} c="#ffb347" r={3}/><g transform={`translate(${x + 24} ${y - 14})`}><rect width="22" height="10" rx="2" fill="#10161d" stroke="#7fd8ff"/><circle cx="6" cy="5" r="1.6" fill="#7ee8b0"/></g></g>)}
    <rect width="800" height="450" fill="url(#shade)" opacity=".5"/></svg>,
};

/* ---------- 3. Somerset House ---------- */
const somerset: Scene = {
  mode: 'skate', tagline: 'A holographic rink under the courtyard lights',
  slots: [[24, 82], [38, 76], [52, 86], [66, 78], [32, 92], [46, 94], [60, 92], [76, 86]],
  art: <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice"><Defs/>
    <defs><linearGradient id="s-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050b24"/><stop offset="1" stopColor="#233a6e"/></linearGradient><linearGradient id="s-stone" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#f3dca8"/><stop offset=".6" stopColor="#b79c6a"/><stop offset="1" stopColor="#5d5a68"/></linearGradient><radialGradient id="s-ice" cx=".5" cy=".35" r=".75"><stop offset="0" stopColor="#e6fbff"/><stop offset=".6" stopColor="#8fd2ee"/><stop offset="1" stopColor="#3b7ba6"/></radialGradient></defs>
    <rect width="800" height="450" fill="url(#s-sky)"/><Stars n={40}/>
    <rect x="30" y="84" width="740" height="196" fill="url(#s-stone)"/><rect x="30" y="70" width="740" height="16" fill="#e6cf9c"/><rect x="30" y="86" width="740" height="4" fill="#00000030"/>
    <polygon points="318,70 400,20 482,70" fill="#e6cf9c"/><polygon points="334,70 400,30 466,70" fill="#cdb682"/><circle cx="400" cy="56" r="10" fill="#fff6d0" stroke="#8a7a4a" strokeWidth="2"/><path d="M400 56v-6M400 56l4 2" stroke="#3a2a1a" strokeWidth="1.5"/>
    {Array.from({length: 12}, (_, i) => <g key={i}><path d={`M${52 + i * 61} 160 v-48 a14 14 0 0128 0 v48z`} fill={i % 3 === 1 ? '#2a3a66' : '#ffd88a'}/><path d={`M${52 + i * 61} 238 v-48 a14 14 0 0128 0 v48z`} fill={i % 4 === 2 ? '#2a3a66' : '#ffd88a'} opacity=".95"/>{i % 3 !== 1 && <rect x={58 + i * 61} y="124" width="16" height="22" fill="#7fd8ff" opacity=".25"/>}</g>)}
    {Array.from({length: 12}, (_, i) => <path key={i} d={`M${52 + i * 61} 160H${80 + i * 61}M${52 + i * 61} 238H${80 + i * 61}`} stroke="#6a5a3a" strokeWidth="2"/>)}
    {Array.from({length: 11}, (_, i) => <rect key={i} x={50 + i * 66} y="244" width="10" height="36" fill="#f1dfae"/>)}<rect x="30" y="276" width="740" height="10" fill="#c7b07c"/>
    <rect x="200" y="96" width="400" height="22" rx="4" fill="#0b1028" stroke="#7fd8ff" strokeWidth="1.5" filter="url(#glow)"/><text x="400" y="112" textAnchor="middle" fontFamily="DM Sans" fontSize="11.5" fontWeight="800" letterSpacing="3" fill="#bfefff">SOMERSET HOUSE ICE RINK · AGENTS SKATE FREE</text>
    <rect y="284" width="800" height="166" fill="#1c2848"/>
    <ellipse cx="400" cy="384" rx="350" ry="74" fill="#0a1a36"/><ellipse cx="400" cy="378" rx="338" ry="68" fill="url(#s-ice)"/>
    <g opacity=".6" stroke="#fff" fill="none" strokeWidth="1.2"><path d="M110 392 Q400 332 690 388"/><path d="M160 360 Q420 410 650 366"/><path d="M230 404 Q400 380 580 404"/></g>
    <g stroke="#7fd8ff" strokeWidth="1" fill="none" opacity=".45">{Array.from({length: 9}, (_, i) => <path key={i} d={`M${90 + i * 74} ${350 + (i % 2) * 40} h28 v-14 h22 M${110 + i * 74} 404 v-18 h18`}/>)}{Array.from({length: 10}, (_, i) => <circle key={i} cx={100 + i * 66} cy={360 + (i % 3) * 18} r="2.2" fill="#7fd8ff"/>)}</g>
    <ellipse cx="400" cy="378" rx="338" ry="68" fill="none" stroke="#cfeeff" strokeWidth="5" opacity=".7"/>
    <ellipse cx="400" cy="386" rx="352" ry="76" fill="none" stroke="#2b3a66" strokeWidth="8"/>
    {[130, 270, 530, 670].map((x, i) => <g key={x}><Lamp x={x} y={300 + (i % 2) * 6} h={96} c="#bfe6ff"/><Reflect x={x - 12} w={24} y={360} c="#bfe6ff" h={50} o={.4}/></g>)}
    <Tree x={62} y={330} s={.8} seed={5}/><Tree x={738} y={330} s={.8} seed={6}/>
    {[330, 470].map((x, i) => <g key={x}><rect x={x - 6} y="300" width="12" height="30" rx="3" fill="#10162c" stroke="#7ee8b0"/><circle className="tw" cx={x} cy="308" r="2.2" fill="#7ee8b0"/></g>)}
    <Strand y={288} a={30} b={770} sag={8} n={30} seed={4}/><Snow n={38}/></svg>,
};

/* ---------- 4. Leicester Square Market ---------- */
const GiftBot = ({x, y, c}: {x: number; y: number; c: string}) => <g transform={`translate(${x} ${y})`}><rect x="-8" y="-14" width="16" height="14" rx="4" fill={c}/><rect x="-5" y="-11" width="10" height="6" rx="2" fill="#0a1020"/><circle cx="-2.5" cy="-8" r="1.2" fill="#7ee8b0"/><circle cx="2.5" cy="-8" r="1.2" fill="#7ee8b0"/><line x1="0" y1="-14" x2="0" y2="-19" stroke={c}/><circle cx="0" cy="-20" r="1.6" fill="#ff7a8a"/></g>;
const Gift = ({x, y, c, s = 1}: {x: number; y: number; c: string; s?: number}) => <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-9" y="-14" width="18" height="14" fill={c}/><rect x="-9" y="-14" width="18" height="3" fill="#00000025"/><rect x="-1.5" y="-14" width="3" height="14" fill="#fff6dc"/><path d="M0-14q-7-8-9-3 2 4 9 3q7 1 9-3-2-5-9 3z" fill="#fff6dc"/></g>;
const leicester: Scene = {
  mode: 'sway', tagline: 'Gifts for every bot, under a thousand fairy lights',
  slots: [[12, 84], [26, 90], [40, 85], [54, 92], [68, 85], [82, 90], [32, 76], [62, 76]],
  art: <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice"><Defs/>
    <defs><linearGradient id="l-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a0e2a"/><stop offset="1" stopColor="#3a2c5e"/></linearGradient></defs>
    <rect width="800" height="450" fill="url(#l-sky)"/><Stars n={30}/>
    <g fill="#15183a">{[0, 130, 280, 440, 590, 700].map((x, i) => <rect key={x} x={x} y={70 + (i % 3) * 26} width={110 + (i % 2) * 40} height="270"/>)}</g>
    {[0, 130, 280, 440, 590, 700].map((x, i) => Array.from({length: 12}, (_, k) => <rect key={`${i}${k}`} className="tw" style={{animationDelay: `${rnd(i * 12 + k) * 4}s`}} x={x + 12 + (k % 4) * 26} y={96 + (i % 3) * 26 + Math.floor(k / 4) * 56} width="13" height="24" fill={rnd(i + k) > .4 ? '#ffd88a' : '#7fd8ff'} opacity=".75"/>))}
    <g className="neon"><rect x="250" y="122" width="300" height="38" rx="6" fill="#0a0a14" stroke="#ff7ad8" strokeWidth="2" filter="url(#glow)"/><text x="400" y="148" textAnchor="middle" fontFamily="DM Sans" fontWeight="800" fontSize="22" letterSpacing="4" fill="#ffb3ec" filter="url(#glow)">LEICESTER SQ</text></g>
    <Floor y={326} a="#3a3350" b="#13101e"/>
    {Array.from({length: 8}, (_, r) => Array.from({length: 22}, (_, c) => <ellipse key={`${r}-${c}`} cx={(c * 40 + (r % 2) * 20) * (1 + r * .02) - r * 6} cy={334 + r * 15} rx={12 + r * 1.3} ry={3 + r * .5} fill="#fff" opacity=".035"/>))}
    {[{x: 40, c: '#c0392b', t: 'BOT GIFTS'}, {x: 290, c: '#1f7a55', t: 'GPU & CHILL'}, {x: 540, c: '#c18a20', t: 'CABLE CRAFTS'}].map((s, i) => <g key={i}>
      <Halo x={s.x + 110} y={300} r={120} c="#ffb347" o={.22}/>
      <rect x={s.x} y="246" width="220" height="86" fill="#5a3418"/><rect x={s.x} y="246" width="220" height="86" fill="url(#shade)" opacity=".5"/>
      <rect x={s.x + 8} y="262" width="204" height="40" fill="#ffd88a" opacity=".16"/>
      {Array.from({length: 8}, (_, k) => <g key={k}><path d={`M${s.x - 8 + k * 29.5} 206 h29.5 v34 q-14.75 14 -29.5 0z`} fill={k % 2 ? '#f3ebdc' : s.c}/></g>)}<rect x={s.x - 8} y="200" width="236" height="8" fill="#3a2410"/>
      <rect x={s.x + 30} y="218" width="160" height="22" rx="4" fill="#0a0a14" stroke="#ffd36b" filter="url(#glow)"/><text x={s.x + 110} y="233" textAnchor="middle" fontFamily="DM Sans" fontSize="11" fontWeight="800" letterSpacing="2" fill="#ffd36b">{s.t}</text>
      <rect x={s.x} y="300" width="220" height="10" fill="#8a5a2b"/><rect x={s.x} y="310" width="220" height="22" fill="#3a2410"/>
      <Gift x={s.x + 24} y={300} c="#e04a5a"/><Gift x={s.x + 50} y={300} c="#3a9ad9" s={.9}/><GiftBot x={s.x + 84} y={300} c="#9bd0ff"/><GiftBot x={s.x + 112} y={300} c="#ffc07a"/><Gift x={s.x + 140} y={300} c="#59c28a"/><Gift x={s.x + 168} y={300} c="#c79bff" s={1.1}/><GiftBot x={s.x + 194} y={300} c="#ff9ab0"/>
      <Gift x={s.x + 40} y={278} c="#ffd36b" s={.8}/><rect x={s.x + 70} y="262" width="30" height="16" rx="2" fill="#10161d" stroke="#46ff9a"/><rect x={s.x + 120} y="262" width="30" height="16" rx="2" fill="#10161d" stroke="#7fd8ff"/><circle cx={s.x + 180} cy="272" r="9" fill="none" stroke="#2f9a5a" strokeWidth="3"/>
      <Strand y={200} a={s.x - 8} b={s.x + 228} sag={6} n={10} seed={i}/></g>)}
    <Strand y={52} a={0} b={800} sag={24} n={32} seed={1}/><Strand y={96} a={0} b={800} sag={18} n={26} seed={3}/>
    <Lamp x={26} y={338} h={150} c="#ffd88a"/><Lamp x={774} y={338} h={150} c="#ffd88a"/>
    <Snow n={34}/></svg>,
};

/* ---------- 5. Southbank ---------- */
const southbank: Scene = {
  mode: 'sway', tagline: 'Mulled oil by the Thames, London Eye glowing behind',
  slots: [[12, 86], [26, 92], [40, 87], [54, 93], [68, 87], [82, 92], [32, 80], [62, 80]],
  art: <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice"><Defs/>
    <defs><linearGradient id="b-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1030"/><stop offset=".5" stopColor="#4a2f78"/><stop offset=".85" stopColor="#e0795f"/><stop offset="1" stopColor="#ffb578"/></linearGradient><linearGradient id="b-river" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c8705f"/><stop offset=".25" stopColor="#4a3a80"/><stop offset="1" stopColor="#0d1432"/></linearGradient></defs>
    <rect width="800" height="450" fill="url(#b-sky)"/><Stars n={40} h={150}/>
    <path d="M0 214 L0 180 L40 176 L80 200 L150 196 L210 204 L300 196 L420 204 L520 198 L640 206 L800 200 V250H0Z" fill="#241c4a" opacity=".9"/>
    <g transform="translate(580 164)"><Halo x={0} y={0} r={150} c="#7fd8ff" o={.2}/><path d="M-30 150L0 0L30 150" stroke="#1d2650" strokeWidth="6" fill="none"/><g className="wheel slow"><circle r="104" fill="none" stroke="#e8f6ff" strokeWidth="3.5" filter="url(#glowL)"/><circle r="70" fill="none" stroke="#e8f6ff" strokeWidth="1.2" opacity=".6"/>{Array.from({length: 20}, (_, i) => <line key={i} y2="-104" stroke="#cfeaff" strokeWidth=".9" transform={`rotate(${i * 18})`} opacity=".8"/>)}{Array.from({length: 20}, (_, i) => <g key={i} transform={`rotate(${i * 18}) translate(0 -104)`}><g className="gondola"><ellipse rx="6" ry="8" cy="6" fill="#8fe3ff" filter="url(#glow)"/><rect x="-3" y="1" width="6" height="5" rx="1" fill="#0a1030" opacity=".7"/></g></g>)}</g></g>
    <g><rect x="60" y="188" width="330" height="62" fill="#2c2358"/><rect x="60" y="180" width="330" height="10" fill="#3b3070"/><rect x="190" y="150" width="14" height="38" fill="#3b3070"/><polygon points="190,150 197,128 204,150" fill="#4a3d88"/><circle cx="197" cy="162" r="4" fill="#9bffec" filter="url(#glow)"/>{Array.from({length: 26}, (_, i) => <rect key={i} className="tw" style={{animationDelay: `${rnd(i) * 3}s`}} x={70 + i * 12.4} y={200 + (i % 2) * 20} width="6" height="9" fill={['#ffd88a', '#ff9ad8', '#9bd0ff'][i % 3]} opacity=".85"/>)}</g>
    <rect y="250" width="800" height="110" fill="url(#b-river)"/>
    {Array.from({length: 26}, (_, i) => <rect key={i} className="tw" style={{animationDelay: `${rnd(i, 3) * 3}s`}} x={rnd(i) * 780} y={256 + rnd(i, 2) * 90} width={20 + rnd(i, 5) * 60} height="2.4" rx="1" fill={['#ffd88a', '#ff9ad8', '#8fe3ff'][i % 3]} opacity={.25 + rnd(i, 6) * .35}/>)}
    <rect x="80" y="252" width="300" height="60" fill="#c79bff" opacity=".12" filter="url(#blur6)"/><rect x="540" y="252" width="80" height="90" fill="#8fe3ff" opacity=".18" filter="url(#blur6)"/>
    <rect y="344" width="800" height="14" fill="#2d2850"/><rect y="344" width="800" height="3" fill="#6a5fa8"/>{Array.from({length: 40}, (_, i) => <rect key={i} x={i * 20 + 4} y="326" width="3" height="20" fill="#14102a"/>)}<rect y="326" width="800" height="3" fill="#14102a"/>
    <Floor y={358} a="#4a4268" b="#13102a"/>
    {Array.from({length: 7}, (_, i) => <line key={i} x1="0" y1={364 + i * 15 + i * i * .6} x2="800" y2={364 + i * 15 + i * i * .6} stroke="#fff" strokeWidth="1" opacity=".05"/>)}
    {[{x: 30, w: 200, c: '#7a2a3a', t: 'MULLED OIL'}, {x: 300, w: 200, c: '#235a45', t: 'HOT CIDER'}, {x: 570, w: 200, c: '#4a3a7a', t: 'CHARGING CHOCOLATE'}].map((s, i) => <g key={i}><Halo x={s.x + 100} y={318} r={110} c="#ffb347" o={.25}/><rect x={s.x} y="278" width={s.w} height="76" fill="#4a2a1c"/><polygon points={`${s.x - 10},278 ${s.x + s.w / 2},248 ${s.x + s.w + 10},278`} fill={s.c}/><rect x={s.x + 14} y="292" width={s.w - 28} height="26" fill="#ffcf8a" opacity=".92" filter="url(#glow)"/><text x={s.x + s.w / 2} y="310" textAnchor="middle" fontFamily="DM Sans" fontSize="11" fontWeight="800" letterSpacing="1.5" fill="#4a2a1c">{s.t}</text><rect x={s.x} y="330" width={s.w} height="8" fill="#8a5a2b"/>
      {[40, 80, 120, 160].map((m, k) => <g key={m}><rect x={s.x + m} y="318" width="12" height="14" rx="3" fill="#f3ebdc"/><path className="steam" style={{animationDelay: `${k * .6}s`}} d={`M${s.x + m + 3} 314q-4-6 0-12M${s.x + m + 9} 314q4-6 0-12`} stroke="#fff" strokeWidth="1.8" fill="none"/></g>)}<Strand y={278} a={s.x - 10} b={s.x + s.w + 10} sag={5} n={10} seed={i}/></g>)}
    <Lamp x={265} y={356} h={110} c="#ffc27a"/><Lamp x={535} y={356} h={110} c="#ffc27a"/><Snow n={36}/></svg>,
};

/* ---------- 6. Trafalgar Square ---------- */
const trafalgar: Scene = {
  mode: 'cheer', tagline: 'Carols beneath Nelson and a tree grown from fibre-optics',
  slots: [[14, 84], [28, 90], [42, 85], [56, 92], [70, 86], [84, 91], [24, 76], [64, 76]],
  art: <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice"><Defs/>
    <defs><linearGradient id="t-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a0f30"/><stop offset=".55" stopColor="#5a3a82"/><stop offset="1" stopColor="#f08a70"/></linearGradient><linearGradient id="t-stone" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#f0d6a0"/><stop offset="1" stopColor="#7c6a78"/></linearGradient></defs>
    <rect width="800" height="450" fill="url(#t-sky)"/><Stars n={40} h={140}/>
    <g><rect x="20" y="156" width="560" height="130" fill="url(#t-stone)"/><rect x="20" y="148" width="560" height="10" fill="#e8d3a0"/>
      <path d="M240 148 a60 60 0 0 1 120 0z" fill="#d9c28e"/><path d="M262 148 a38 38 0 0 1 76 0z" fill="#b5a279"/><rect x="296" y="86" width="8" height="24" fill="#d9c28e"/><circle cx="300" cy="82" r="5" fill="#d9c28e"/>
      {Array.from({length: 22}, (_, i) => <rect key={i} x={34 + i * 25} y="164" width="8" height="112" fill="#f6e4b4" opacity=".92"/>)}
      {Array.from({length: 10}, (_, i) => <rect key={i} className="tw" style={{animationDelay: `${rnd(i) * 3}s`}} x={52 + i * 54} y="194" width="22" height="50" rx="11" fill="#ffd88a" opacity=".7"/>)}<rect x="20" y="282" width="560" height="8" fill="#c7b07c"/></g>
    <g transform="translate(160 0)"><rect x="-13" y="90" width="26" height="206" fill="#bfb199"/><rect x="-13" y="90" width="26" height="206" fill="url(#shade)" opacity=".4"/><rect x="-20" y="284" width="40" height="14" fill="#a79d85"/><rect x="-18" y="78" width="36" height="14" fill="#a79d85"/><rect x="-9" y="62" width="18" height="18" fill="#8a8068"/><circle cx="0" cy="54" r="9" fill="#8a8068"/><Halo x={0} y={200} r={80} c="#ffd88a" o={.16}/>
      {[-1, 1].map(s => <g key={s} transform={`translate(${s * 44} 286)`}><rect x="-14" y="-8" width="28" height="10" rx="3" fill="#7a6e58"/><circle cx={s * 8} cy="-14" r="8" fill="#7a6e58"/></g>)}</g>
    <Floor y={296} a="#58486e" b="#17122e"/>
    {Array.from({length: 9}, (_, i) => <line key={i} x1="0" y1={304 + i * 14 + i * i * .5} x2="800" y2={304 + i * 14 + i * i * .5} stroke="#fff" strokeWidth="1" opacity=".05"/>)}
    <ellipse cx="300" cy="350" rx="150" ry="34" fill="#2f3f78"/><ellipse cx="300" cy="346" rx="140" ry="30" fill="#6fb0e0"/><ellipse cx="300" cy="346" rx="140" ry="30" fill="none" stroke="#bfe6ff" strokeWidth="3"/>
    <g><rect x="294" y="300" width="12" height="46" fill="#bfe6ff" opacity=".5"/><ellipse cx="300" cy="302" rx="34" ry="8" fill="#9bd0ff" opacity=".8"/>{[-1, 0, 1].map(k => <path key={k} className="steam" style={{animationDelay: `${k * .5 + .5}s`}} d={`M${300 + k * 14} 300q${k * 6} -50 ${k * 20} -70`} stroke="#e8f6ff" strokeWidth="3.5" strokeLinecap="round" fill="none"/>)}</g>
    <g transform="translate(610 300)"><Halo x={0} y={-80} r={150} c="#5ff0c8" o={.22}/><rect x="-7" y="-10" width="14" height="36" fill="#2a1b12"/>
      {[[-170, 60], [-130, 84], [-90, 108], [-48, 130], [-6, 150]].map(([t, w], i) => <polygon key={i} points={`0,${(t as number) - 30} ${-(w as number)},${(t as number) + 36} ${w},${(t as number) + 36}`} fill={['#0b3a2c', '#0e4a36', '#115a40', '#146a4a', '#177a54'][i]}/>)}
      {Array.from({length: 90}, (_, i) => { const yy = -185 + rnd(i, 21) * 220, w = 8 + (yy + 185) * .44; return <Bulb key={i} x={(rnd(i, 22) - .5) * w * 1.8} y={yy} c={['#7fffe0', '#fff', '#7fd8ff', '#c79bff'][i % 4]} r={1.7} d={rnd(i, 23) * 3}/>; })}
      <polygon points="0,-222 7,-204 26,-204 11,-192 17,-174 0,-185 -17,-174 -11,-192 -26,-204 -7,-204" fill="#fff6c0" filter="url(#glowL)"/></g>
    {[0, 1, 2, 3, 4].map(i => <text key={i} className="steam" style={{animationDelay: `${i * .7}s`}} x={150 + i * 70} y={270 - (i % 2) * 20} fontSize="22" fill="#ffe9a8" filter="url(#glow)">{['♪', '♫', '♪', '♬', '♫'][i]}</text>)}
    <Lamp x={30} y={340} h={120} c="#ffd0a0"/><Lamp x={470} y={344} h={110} c="#ffd0a0"/><Snow n={36}/></svg>,
};

/* ---------- 7. Christmas at Kew ---------- */
const kew: Scene = {
  mode: 'sway', tagline: 'A glowing light trail through the winter gardens',
  slots: [[22, 84], [36, 78], [50, 88], [64, 78], [78, 85], [30, 93], [58, 94], [44, 72]],
  art: <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice"><Defs/>
    <defs><linearGradient id="k-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#040616"/><stop offset="1" stopColor="#1a1450"/></linearGradient><radialGradient id="k-glass"><stop offset="0" stopColor="#9bfff0" stopOpacity=".65"/><stop offset="1" stopColor="#2aa9b8" stopOpacity=".08"/></radialGradient><linearGradient id="k-path" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b3050"/><stop offset="1" stopColor="#120d22"/></linearGradient></defs>
    <rect width="800" height="450" fill="url(#k-sky)"/><Stars n={70} h={210}/>
    <g transform="translate(400 150)"><Halo x={0} y={20} r={230} c="#46e8d0" o={.2}/><path d="M-210 130V60q0-18 24-24l40-10Q-110-30 0-48q110 18 146 74l40 10q24 6 24 24v70z" fill="url(#k-glass)" stroke="#9bfff0" strokeWidth="2" filter="url(#glow)"/>
      {Array.from({length: 15}, (_, i) => <line key={i} x1={-196 + i * 28} y1="-30" x2={-196 + i * 28} y2="130" stroke="#9bfff0" strokeWidth="1" opacity=".5"/>)}{[10, 50, 90].map(y => <line key={y} x1="-210" y1={y} x2="210" y2={y} stroke="#9bfff0" strokeWidth="1" opacity=".4"/>)}
      <path d="M-60 130 V70 q60-70 120 0 v60z" fill="#e8ffd0" opacity=".25"/>
      {[-130, -90, 90, 130].map((x, i) => <g key={x}><path d={`M${x} 130 q-6-40 6-60 M${x} 130 q10-30 22-40`} stroke="#4aff9a" strokeWidth="3" fill="none" opacity=".8"/><circle cx={x + 6} cy="68" r="4" fill="#ff7ad8" filter="url(#glow)"/></g>)}</g>
    {[[40, 280, '#ff6bd6'], [140, 300, '#7fd8ff'], [660, 296, '#ffd36b'], [760, 282, '#9bff9b']].map(([x, y, c], i) => <g key={i}><Halo x={x as number} y={(y as number) - 70} r={86} c={c as string} o={.32}/><path d={`M${x} ${y} V${(y as number) - 80} M${x} ${(y as number) - 50} q-26-18-36-4 M${x} ${(y as number) - 60} q26-20 38-6 M${x} ${(y as number) - 80} q-20-26-8-40 M${x} ${(y as number) - 80} q22-24 16-40`} stroke="#241a3a" strokeWidth="7" fill="none"/>{Array.from({length: 34}, (_, k) => <Bulb key={k} x={(x as number) + (rnd(k, i + 1) - .5) * 100} y={(y as number) - 80 + (rnd(k, i + 7) - .6) * 90} c={c as string} r={1.8} d={rnd(k, 3) * 2.5}/>)}</g>)}
    <polygon points="0,450 800,450 560,290 240,290" fill="url(#k-path)"/><polygon points="330,450 470,450 430,290 370,290" fill="#ffd88a" opacity=".1" filter="url(#blur6)"/>
    {[0, 1, 2, 3, 4, 5, 6].map(i => { const t = i / 6, w = 420 - i * 52, y = 440 - i * 24 - i * i * 1.2, h = 250 - i * 30, c = COLS[i % 5]; return <g key={i}><path d={`M${400 - w / 2} ${y} v${-h * .4} q0 ${-h * .6} ${w / 2} ${-h * .6} q${w / 2} 0 ${w / 2} ${h * .6} v${h * .4}`} fill="none" stroke={c} strokeWidth={5 - i * .5} filter="url(#glow)" opacity={.95 - t * .3} className="tw" style={{animationDelay: `${i * .25}s`}}/><path d={`M${400 - w / 2} ${y} v${-h * .4} q0 ${-h * .6} ${w / 2} ${-h * .6} q${w / 2} 0 ${w / 2} ${h * .6} v${h * .4}`} fill="none" stroke="#fff" strokeWidth="1" strokeDasharray="2 7" opacity=".8"/></g>; })}
    {Array.from({length: 22}, (_, i) => <g key={i} className="steam" style={{animationDelay: `${rnd(i, 4) * 3}s`}}><circle cx={rnd(i) * 800} cy={250 + rnd(i, 2) * 190} r="2.4" fill="#b8ffec" filter="url(#glow)"/></g>)}
    {[[70, 372], [180, 406], [630, 392], [736, 370]].map(([x, y], i) => <g key={i}><path d={`M${x} ${y} q-4-26 ${i % 2 ? 8 : -8}-44`} stroke="#4aff9a" strokeWidth="3" fill="none"/><circle className="tw" style={{animationDelay: `${i * .5}s`}} cx={(x as number) + (i % 2 ? 8 : -8)} cy={(y as number) - 46} r="7" fill={COLS[i % 5]} filter="url(#glowL)"/></g>)}</svg>,
};

export const SCENES: Record<string, Scene> = {'winter-wonderland': winter, 'soho-pub': pub, 'somerset-house': somerset, 'leicester-market': leicester, 'southbank-market': southbank, 'trafalgar-tree': trafalgar, 'christmas-at-kew': kew};
