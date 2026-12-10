import type {ReactNode} from 'react';

export type Scene = {art: ReactNode; slots: [number, number][]; mode: 'bob' | 'skate' | 'sway' | 'cheer'; tagline: string};

const stars = Array.from({length: 46}, (_, i) => ({x: (i * 173) % 800, y: (i * 61) % 190, r: 0.6 + (i % 3) * 0.5, d: (i % 7) * 0.4}));
const Stars = () => <g>{stars.map((s, i) => <circle key={i} className="tw" style={{animationDelay: `${s.d}s`}} cx={s.x} cy={s.y} r={s.r} fill="#fff6dc"/>)}</g>;
const Lights = ({y, from = 0, to = 800, sag = 18, n = 16}: {y: number; from?: number; to?: number; sag?: number; n?: number}) => {
  const cols = ['#ffcf6b', '#ff8a7a', '#9be3b0', '#8ec9ff'];
  const mid = (from + to) / 2;
  return <g><path d={`M${from} ${y} Q${mid} ${y + sag * 2} ${to} ${y}`} stroke="#2b2118" strokeWidth="1.5" fill="none"/>
    {Array.from({length: n}, (_, i) => {const t = (i + 0.5) / n, x = from + (to - from) * t, yy = y + sag * 2 * 2 * t * (1 - t) * 0.5 * 1;
      return <circle key={i} className="tw" style={{animationDelay: `${(i % 5) * 0.3}s`}} cx={x} cy={yy + 2} r="3.4" fill={cols[i % 4]}/>;})}</g>;
};
const Tree = ({x, y, s = 1, lit = true}: {x: number; y: number; s?: number; lit?: boolean}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-6" y="0" width="12" height="22" fill="#4a2f1c"/>
    <polygon points="0,-120 -46,-60 46,-60" fill="#14532f"/><polygon points="0,-90 -58,-20 58,-20" fill="#176b3a"/><polygon points="0,-60 -70,12 70,12" fill="#1a7b43"/>
    {lit && [[-20,-60],[14,-80],[-4,-30],[30,-20],[-40,-4],[10,0],[-24,-24],[44,-2]].map(([a, b], i) => <circle key={i} className="tw" style={{animationDelay: `${i * 0.25}s`}} cx={a} cy={b} r="3.2" fill={['#ffd36b', '#ff7a7a', '#8ec9ff', '#fff'][i % 4]}/>)}
    <polygon points="0,-134 4,-124 15,-124 6,-117 9,-106 0,-113 -9,-106 -6,-117 -15,-124 -4,-124" fill="#ffd36b"/></g>
);
const Snow = () => <g className="snowfall" pointerEvents="none">{Array.from({length: 48}, (_, i) => <circle key={i} className="flake" style={{animationDelay: `${-(i % 12) * 0.7}s`, animationDuration: `${6 + (i % 5)}s`}} cx={(i * 97) % 800} cy="0" r={1.2 + (i % 3) * 0.7} fill="#fff"/>)}</g>;
const Window = ({x, y, w = 40, h = 60, lit = true}: {x: number; y: number; w?: number; h?: number; lit?: boolean}) => (
  <g><rect x={x} y={y} width={w} height={h} rx={w / 2} fill={lit ? '#ffd88a' : '#27384d'}/><path d={`M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}`} stroke="#3a2a1c" strokeWidth="2"/></g>
);
const Person = ({x, y, c, s = 1}: {x: number; y: number; c: string; s?: number}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity=".9"><ellipse cx="0" cy="0" rx="9" ry="12" fill={c}/><circle cx="0" cy="-17" r="7" fill="#e8c4a0"/></g>
);

const winter: Scene = {
  mode: 'cheer', tagline: 'Hyde Park lit up like a fairground in the sky',
  slots: [[20, 78], [32, 84], [44, 78], [56, 86], [68, 79], [80, 84], [26, 68], [74, 68]],
  art: <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="ww" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1030"/><stop offset=".6" stopColor="#3a2a5a"/><stop offset="1" stopColor="#8a4a58"/></linearGradient></defs>
    <rect width="800" height="450" fill="url(#ww)"/><Stars/>
    <g fill="#12193a" opacity=".9"><path d="M0 300 Q120 250 240 290 T520 280 T800 295 V450 H0Z"/></g>
    {Array.from({length: 9}, (_, i) => <Tree key={i} x={40 + i * 95} y={300 + (i % 2) * 8} s={0.55 + (i % 3) * 0.1}/>)}
    <g transform="translate(400 190)"><g className="wheel">
      <circle r="130" fill="none" stroke="#f6d58a" strokeWidth="5"/><circle r="92" fill="none" stroke="#f6d58a" strokeWidth="2.5" opacity=".7"/>
      {Array.from({length: 12}, (_, i) => <line key={i} x1="0" y1="0" x2="0" y2="-130" stroke="#f6d58a" strokeWidth="2" transform={`rotate(${i * 30})`}/>)}
      {Array.from({length: 12}, (_, i) => <g key={i} transform={`rotate(${i * 30}) translate(0 -130)`}><g className="gondola"><rect x="-11" y="2" width="22" height="18" rx="4" fill={['#ff6b6b', '#ffd36b', '#6bd6ff', '#9be3b0'][i % 4]}/><rect x="-7" y="6" width="14" height="7" fill="#fff9e8"/></g></g>)}
    </g><circle r="12" fill="#f6d58a"/><path d="M-70 232 L0 0 L70 232" stroke="#d9b56a" strokeWidth="6" fill="none"/></g>
    <rect y="330" width="800" height="120" fill="#e9eef6"/><rect y="330" width="800" height="10" fill="#fff"/>
    {[70, 200, 600, 730].map((x, i) => <g key={x}><rect x={x - 45} y="300" width="90" height="46" fill={['#b9382f', '#2f6e49', '#c1892b', '#32578a'][i]}/><polygon points={`${x - 54},300 ${x},268 ${x + 54},300`} fill="#f3ebdc"/><Lights y={302} from={x - 45} to={x + 45} sag={4} n={7}/></g>)}
    <Snow/></svg>,
};

const pub: Scene = {
  mode: 'cheer', tagline: 'Quiz night, warm lights and a very competitive pint',
  slots: [[22, 74], [36, 80], [50, 74], [64, 80], [78, 74], [30, 60], [70, 60], [50, 88]],
  art: <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="pw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a2417"/><stop offset="1" stopColor="#2a130c"/></linearGradient><radialGradient id="pl"><stop offset="0" stopColor="#ffd88a" stopOpacity=".85"/><stop offset="1" stopColor="#ffd88a" stopOpacity="0"/></radialGradient></defs>
    <rect width="800" height="450" fill="url(#pw)"/>
    {Array.from({length: 9}, (_, r) => Array.from({length: 14}, (_, c) => <rect key={`${r}-${c}`} x={c * 60 - (r % 2) * 30} y={r * 24} width="56" height="20" fill="#6b3524" opacity={0.35 + ((r * 7 + c * 3) % 5) * 0.06}/>))}
    <rect y="300" width="800" height="150" fill="#3a2013"/>{Array.from({length: 10}, (_, i) => <line key={i} x1={i * 90} y1="300" x2={i * 90 - 70 + i * 6} y2="450" stroke="#26150c" strokeWidth="2"/>)}
    <g><rect x="30" y="70" width="170" height="150" rx="6" fill="#16231f" stroke="#8a5a2b" strokeWidth="8"/><text x="115" y="108" textAnchor="middle" fill="#f3ebdc" fontFamily="Instrument Serif,serif" fontSize="25" fontStyle="italic">Pub Quiz</text><text x="115" y="140" textAnchor="middle" fill="#ffd36b" fontFamily="DM Sans" fontSize="14">Round 3: Christmas</text><text x="115" y="166" textAnchor="middle" fill="#f3ebdc" fontFamily="DM Sans" fontSize="13">Q7. How many reindeer?</text><text x="115" y="198" textAnchor="middle" fill="#9be3b0" fontFamily="DM Sans" fontSize="13">Mistletoe 42 · Holly 39</text></g>
    <g><rect x="260" y="60" width="280" height="54" rx="8" fill="#14100e" stroke="#c9a15a" strokeWidth="3"/><text className="neon" x="400" y="97" textAnchor="middle" fontFamily="Instrument Serif,serif" fontSize="34" fill="#ff9aa2" fontStyle="italic">The Mistletoe Arms</text></g>
    <g><rect x="600" y="70" width="140" height="150" rx="70" fill="#0d1b2c" stroke="#8a5a2b" strokeWidth="8"/>{[640,670,700,655,690].map((x,i)=><circle key={i} className="tw" style={{animationDelay:`${i*.4}s`}} cx={x} cy={110+i*14} r="2.4" fill="#fff"/>)}</g>
    <circle cx="400" cy="200" r="190" fill="url(#pl)"/>
    {[150, 400, 650].map(x => <g key={x}><line x1={x} y1="0" x2={x} y2="150" stroke="#14100e" strokeWidth="2"/><path d={`M${x - 24} 168 L${x - 10} 148 H${x + 10} L${x + 24} 168Z`} fill="#c9922f"/><circle className="tw" cx={x} cy="170" r="7" fill="#fff1c2"/></g>)}
    <Lights y={128} from={0} to={800} sag={10} n={24}/>
    <g><rect x="0" y="262" width="800" height="26" fill="#6b3b1b"/><rect x="0" y="288" width="800" height="70" fill="#4a2813"/><rect x="0" y="288" width="800" height="6" fill="#8a5a2b"/>
      {[120, 180, 240].map(x => <g key={x}><rect x={x - 4} y="228" width="8" height="34" fill="#c0c4c8"/><rect x={x - 10} y="226" width="20" height="6" rx="3" fill="#8a8e92"/></g>)}
      {Array.from({length: 14}, (_, i) => <rect key={i} x={330 + i * 32} y={236 + (i % 3) * 2} width="12" height={26 - (i % 3) * 2} rx="2" fill={['#7b3a1b', '#2f6e49', '#9b2f2a', '#c1892b'][i % 4]}/>)}</g>
    {[220, 560].map(x => <g key={x}><ellipse cx={x} cy="380" rx="70" ry="22" fill="#6b3b1b"/><rect x={x - 6} y="380" width="12" height="45" fill="#4a2813"/><rect x={x - 22} y="355" width="12" height="16" rx="3" fill="#ffd36b" opacity=".9"/><rect x={x + 8} y="357" width="12" height="14" rx="3" fill="#fff9e8" opacity=".9"/></g>)}
    <Person x={90} y={252} c="#2f4f7f"/><Person x={290} y={254} c="#7f2f4f" s={.9}/>
  </svg>,
};

const somerset: Scene = {
  mode: 'skate', tagline: 'Skating under the Georgian courtyard lights',
  slots: [[26, 72], [40, 80], [54, 70], [68, 78], [34, 60], [62, 62], [48, 88], [78, 66]],
  art: <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="sw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1a33"/><stop offset="1" stopColor="#2c4268"/></linearGradient><radialGradient id="ice" cx=".5" cy=".4"><stop offset="0" stopColor="#e6f6ff"/><stop offset="1" stopColor="#8cb8d6"/></radialGradient></defs>
    <rect width="800" height="450" fill="url(#sw)"/><Stars/>
    <g><rect x="40" y="70" width="720" height="210" fill="#d9c8a6"/><rect x="40" y="60" width="720" height="14" fill="#efe3c7"/><polygon points="330,60 400,14 470,60" fill="#efe3c7"/>
      {Array.from({length: 14}, (_, i) => <Window key={i} x={62 + i * 51} y={92} w={28} h={50} lit={i % 3 !== 1}/>)}
      {Array.from({length: 14}, (_, i) => <Window key={i} x={62 + i * 51} y={172} w={28} h={50} lit={i % 4 !== 2}/>)}
      {Array.from({length: 8}, (_, i) => <rect key={i} x={250 + i * 42} y="232" width="12" height="48" fill="#efe3c7"/>)}<rect x="40" y="276" width="720" height="10" fill="#b8a684"/></g>
    <rect y="284" width="800" height="166" fill="#cfd8e3"/>
    <ellipse cx="400" cy="372" rx="320" ry="68" fill="#506a86"/><ellipse cx="400" cy="366" rx="308" ry="62" fill="url(#ice)"/>
    <path d="M150 380 Q400 330 640 372 M200 350 Q420 395 620 356" stroke="#fff" strokeWidth="2" fill="none" opacity=".7"/>
    <Tree x={92} y={330} s={.9}/><Tree x={708} y={330} s={.9}/>
    <Lights y={288} from={40} to={760} sag={9} n={26}/><Snow/>
  </svg>,
};

const leicester: Scene = {
  mode: 'sway', tagline: 'Stalls, string lights and last-minute gifts',
  slots: [[18, 78], [32, 86], [46, 78], [60, 86], [74, 78], [86, 86], [28, 66], [66, 66]],
  art: <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="lw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#101a36"/><stop offset="1" stopColor="#3b2f55"/></linearGradient></defs>
    <rect width="800" height="450" fill="url(#lw)"/><Stars/>
    <g fill="#1b2442">{[0, 120, 260, 420, 560, 690].map((x, i) => <rect key={x} x={x} y={80 + (i % 3) * 30} width={100 + (i % 2) * 30} height="260" />)}</g>
    {[10, 130, 270, 430, 570, 700].map((x, i) => Array.from({length: 6}, (_, k) => <rect key={`${i}-${k}`} className="tw" style={{animationDelay: `${(i + k) % 4 * .5}s`}} x={x + 14 + (k % 3) * 28} y={110 + (i % 3) * 30 + Math.floor(k / 3) * 50} width="14" height="22" fill="#ffd88a" opacity=".8"/>))}
    <rect y="330" width="800" height="120" fill="#38334a"/><rect y="330" width="800" height="6" fill="#51496a"/>
    {[{x: 40, c: '#b9382f', g: '🎁'}, {x: 290, c: '#2f6e49', g: '🧸'}, {x: 540, c: '#c1892b', g: '🧣'}].map(s => <g key={s.x}>
      <rect x={s.x} y="230" width="220" height="100" fill="#6b4224"/><rect x={s.x} y="300" width="220" height="30" fill="#4a2c16"/>
      {Array.from({length: 8}, (_, i) => <rect key={i} x={s.x - 6 + i * 29} y="190" width="29" height="46" fill={i % 2 ? '#f3ebdc' : s.c}/>)}
      {Array.from({length: 8}, (_, i) => <path key={i} d={`M${s.x - 6 + i * 29} 236 q14.5 14 29 0`} fill={i % 2 ? '#f3ebdc' : s.c}/>)}
      {Array.from({length: 5}, (_, i) => <text key={i} x={s.x + 22 + i * 40} y="290" fontSize="26">{s.g}</text>)}
      <Lights y={192} from={s.x - 6} to={s.x + 226} sag={6} n={9}/></g>)}
    <Lights y={60} from={0} to={800} sag={22} n={30}/><Snow/>
  </svg>,
};

const southbank: Scene = {
  mode: 'sway', tagline: 'Mulled wine by the Thames, London Eye glowing behind',
  slots: [[18, 80], [32, 86], [46, 80], [60, 86], [74, 80], [86, 86], [26, 70], [70, 70]],
  art: <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="sb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1a38"/><stop offset=".55" stopColor="#4b3a6a"/><stop offset="1" stopColor="#d58a6a"/></linearGradient><linearGradient id="rv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6a5a8a"/><stop offset="1" stopColor="#0f2038"/></linearGradient></defs>
    <rect width="800" height="450" fill="url(#sb)"/><Stars/>
    <rect y="250" width="800" height="90" fill="url(#rv)"/>
    {Array.from({length: 10}, (_, i) => <rect key={i} className="tw" style={{animationDelay: `${i * .2}s`}} x={60 + i * 74} y={262 + (i % 4) * 16} width="34" height="2.5" fill="#ffd88a" opacity=".5"/>)}
    <g transform="translate(560 160)"><g className="wheel slow"><circle r="105" fill="none" stroke="#e6f0ff" strokeWidth="4"/><circle r="70" fill="none" stroke="#e6f0ff" strokeWidth="1.5" opacity=".6"/>{Array.from({length: 16}, (_, i) => <line key={i} x2="0" y2="-105" stroke="#e6f0ff" strokeWidth="1.2" transform={`rotate(${i * 22.5})`}/>)}{Array.from({length: 16}, (_, i) => <circle key={i} cx="0" cy="-105" r="5" fill="#9be3ff" transform={`rotate(${i * 22.5})`}/>)}</g><path d="M-40 172L0 0L40 172" stroke="#e6f0ff" strokeWidth="4" fill="none"/></g>
    <g fill="#1d1830"><rect x="40" y="170" width="26" height="90"/><rect x="70" y="150" width="20" height="110"/><polygon points="46,170 53,150 60,170"/><rect x="110" y="196" width="40" height="64"/></g>
    <rect y="330" width="800" height="120" fill="#4a4558"/><rect y="330" width="800" height="8" fill="#6a6580"/>
    {[40, 280, 520].map((x, i) => <g key={x}><rect x={x} y="238" width="220" height="92" fill="#5a2f2a"/><polygon points={`${x - 10},238 ${x + 110},206 ${x + 230},238`} fill="#2f6e49"/><rect x={x + 20} y="262" width="180" height="22" fill="#ffd88a" opacity=".9" className="tw"/><text x={x + 110} y="278" textAnchor="middle" fontFamily="DM Sans" fontSize="12" fontWeight="700" fill="#5a2f2a">{['MULLED WINE', 'HOT CIDER', 'CHOCOLATE'][i]}</text>
      {[60, 110, 160].map(m => <g key={m}><rect x={x + m} y="296" width="14" height="16" rx="3" fill="#f3ebdc"/><path className="steam" d={`M${x + m + 4} 292q-5-8 0-14M${x + m + 10} 292q5-8 0-14`} stroke="#fff" strokeWidth="2" fill="none" opacity=".7"/></g>)}<Lights y={238} from={x - 10} to={x + 230} sag={5} n={10}/></g>)}
    <Snow/>
  </svg>,
};

const trafalgar: Scene = {
  mode: 'cheer', tagline: 'Carols beneath Nelson and the great Norwegian spruce',
  slots: [[18, 80], [32, 88], [44, 82], [58, 88], [72, 82], [84, 88], [26, 70], [70, 70]],
  art: <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="tf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1331"/><stop offset="1" stopColor="#40375e"/></linearGradient></defs>
    <rect width="800" height="450" fill="url(#tf)"/><Stars/>
    <g><rect x="40" y="170" width="720" height="140" fill="#cdbf9f"/><rect x="40" y="160" width="720" height="12" fill="#e5d9ba"/>
      {Array.from({length: 12}, (_, i) => <rect key={i} x={70 + i * 56} y="184" width="14" height="110" fill="#e5d9ba"/>)}
      {Array.from({length: 11}, (_, i) => <Window key={i} x={90 + i * 56 - 3} y={205} w={24} h={56} lit={i % 3 !== 0}/>)}
      <path d="M340 160 Q400 90 460 160Z" fill="#9bb09a"/><rect x="396" y="70" width="8" height="30" fill="#9bb09a"/></g>
    <g transform="translate(140 0)"><rect x="-12" y="90" width="24" height="230" fill="#b9ad90"/><rect x="-22" y="300" width="44" height="22" fill="#a79c80"/><rect x="-18" y="78" width="36" height="14" fill="#a79c80"/><circle cx="0" cy="62" r="10" fill="#8a8068"/><rect x="-4" y="70" width="8" height="12" fill="#8a8068"/></g>
    <rect y="310" width="800" height="140" fill="#5a5870"/>{Array.from({length: 6}, (_, i) => <line key={i} x1="0" y1={316 + i * 24} x2="800" y2={316 + i * 24} stroke="#6c6a84" strokeWidth="2"/>)}
    <ellipse cx="600" cy="392" rx="130" ry="30" fill="#6fa2c8"/><ellipse cx="600" cy="388" rx="110" ry="24" fill="#a7d6f0"/><path className="steam" d="M600 380v-60M586 382v-40M614 382v-44" stroke="#e8f6ff" strokeWidth="4" strokeLinecap="round" opacity=".8"/>
    <g transform="translate(400 0)"><Tree x={0} y={330} s={2.2}/></g>
    <Lights y={310} from={0} to={800} sag={4} n={32}/><Snow/>
  </svg>,
};

const kew: Scene = {
  mode: 'sway', tagline: 'A glowing light trail through the winter gardens',
  slots: [[24, 82], [38, 76], [50, 84], [62, 76], [76, 82], [32, 68], [68, 68], [50, 92]],
  art: <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="kw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050a22"/><stop offset="1" stopColor="#1a1245"/></linearGradient><radialGradient id="kg"><stop offset="0" stopColor="#7af0d0" stopOpacity=".7"/><stop offset="1" stopColor="#7af0d0" stopOpacity="0"/></radialGradient></defs>
    <rect width="800" height="450" fill="url(#kw)"/><Stars/>
    <g opacity=".95"><path d="M250 270 V200 Q250 160 300 150 L340 110 Q400 60 460 110 L500 150 Q550 160 550 200 V270Z" fill="#1d6a7a" opacity=".5" stroke="#8be8ff" strokeWidth="2"/>
      {Array.from({length: 9}, (_, i) => <line key={i} x1={270 + i * 32} y1="140" x2={270 + i * 32} y2="270" stroke="#8be8ff" strokeWidth="1" opacity=".6"/>)}<ellipse cx="400" cy="200" rx="150" ry="90" fill="url(#kg)"/></g>
    <rect y="300" width="800" height="150" fill="#0d1a26"/>
    {[0, 1, 2, 3, 4, 5].map(i => {const w = 520 - i * 70, y = 330 - i * 8, c = ['#ff6bd6', '#ffd36b', '#6be3ff', '#9bff9b', '#c19bff', '#ff9a6b'][i];
      return <path key={i} className="tw" style={{animationDelay: `${i * .35}s`}} d={`M${400 - w / 2} ${y} Q${400 - w / 2} ${y - 130 + i * 10} 400 ${y - 140 + i * 12} Q${400 + w / 2} ${y - 130 + i * 10} ${400 + w / 2} ${y}`} fill="none" stroke={c} strokeWidth="5" opacity=".9"/>;})}
    {[60, 150, 650, 740].map((x, i) => <g key={x}><rect x={x - 5} y="250" width="10" height="70" fill="#251a2c"/><circle className="tw" style={{animationDelay: `${i * .4}s`}} cx={x} cy="240" r="54" fill={['#ff6bd6', '#6be3ff', '#ffd36b', '#9bff9b'][i]} opacity=".35"/>{Array.from({length: 10}, (_, k) => <circle key={k} cx={x + Math.cos(k) * 40} cy={240 + Math.sin(k * 2) * 40} r="2.5" fill="#fff"/>)}</g>)}
    <path d="M400 450 L330 330 H470Z" fill="#ffd88a" opacity=".12"/>
    {Array.from({length: 18}, (_, i) => <circle key={i} className="tw" style={{animationDelay: `${i * .17}s`}} cx={(i * 113) % 800} cy={300 + (i * 41) % 140} r="2.2" fill="#9bffec"/>)}
  </svg>,
};

export const SCENES: Record<string, Scene> = {'winter-wonderland': winter, 'soho-pub': pub, 'somerset-house': somerset, 'leicester-market': leicester, 'southbank-market': southbank, 'trafalgar-tree': trafalgar, 'christmas-at-kew': kew};
