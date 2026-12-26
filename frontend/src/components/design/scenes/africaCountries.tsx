/** Country scenes for African and Middle Eastern airports whose city has no landmark scene. */

import { Acacia, Columns, Ground, Hills, Palm, Peaks, Shore, Trees, Water, type Scene } from "./sceneParts";

/** Side-on elephant; the anchor is the ground between its feet. */
function Elephant({ x, y, s, fill, shade }: { x: number; y: number; s: number; fill: string; shade: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-40 0V-40Q-42 -72 -8 -74H14Q30 -84 44 -72Q58 -62 56 -36Q58 -14 66 -10L60 -4Q46 -10 46 -34L40 -40V0H24V-24H-22V0Z" fill={fill} />
      <path d="M14 -72Q-2 -56 10 -38Q26 -34 30 -52Q30 -70 14 -72Z" fill={shade} />
      <path d="M46 -34Q58 -28 66 -34L64 -28Q54 -22 45 -28Z" fill="#fff6e4" /><circle cx={42} cy={-58} r={2} fill="#2a2430" />
      <path d="M-40 -56Q-50 -44 -46 -28" stroke={shade} strokeWidth={3} fill="none" />
    </g>
  );
}

/** Rolling dunes with a shaded side. */
function Dunes({ light, mid, dark }: { light: string; mid: string; dark: string }) {
  return (
    <g>
      <path d="M-900 310Q-500 230 -220 296Q-20 190 110 206Q240 270 460 280T1200 270V420H-900Z" fill={light} />
      <path d="M110 206Q240 270 460 280T1200 270V420H170Q80 320 110 206Z" fill={dark} />
      <path d="M-900 370Q-260 290 60 334T440 340T1200 326V420H-900Z" fill={mid} />
    </g>
  );
}

export const AFRICA_COUNTRIES: Record<string, Scene> = {
  "egypt-nile": {
    sky: ["#ffc994", "#fff0cc"], sun: { x: 60, y: 160, r: 32, fill: "#fffaf0" },
    art: (<>
      <Hills y={300} height={50} width={380} fill="#e0ae72" /><path d="M150 304V214H166V204H262V214H278V304Z" fill="#e6bd80" /><path d="M214 304V204H262V214H278V304Z" fill="#c4944f" /><Columns x={164} y={222} w={15} h={82} count={6} step={18} fill="#f3d6a5" /><path d="M146 214H282V204H146Z" fill="#b5813f" /><path d="M170 210h7M190 210h7M210 210h7M230 210h7M250 210h7" stroke="#3f8f94" strokeWidth={5} /><Trees y={308} step={56} r={12} fill="#6f9a52" trunk="#6b4630" /><Water y={304} fill="#3f94a5" ripple="#b5dfdc" /><path d="M56 350Q104 366 156 348L144 362H68Z" fill="#fffaf0" /><path d="M96 350L92 332L176 236Q168 306 132 346Z" fill="#fffaf0" stroke="#8a5a38" strokeWidth={2} /><Palm x={22} y={330} h={104} trunk="#7a4a2a" leaf="#3f7a4a" /><Shore y={384} fill="#7fa552" />
    </>),
  },
  "egypt-red-sea": {
    sky: ["#9adcf0", "#ffe6c4"], sun: { x: 60, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Peaks y={286} heights={[90, 124, 70]} width={150} fill="#c98a68" /><Ground y={282} fill="#1fb0c0" /><Ground y={322} fill="#1688a5" /><path d="M-900 282H1200v5H-900Z" fill="#c9f3f0" /><path d="M100 278H236L222 294H112Z" fill="#fff" /><path d="M126 278V264H204V278Z" fill="#26466a" />{[[60, 330, "#f2b84a"], [140, 346, "#ee7f6a"], [230, 332, "#f2d04e"], [-40, 344, "#ee7f6a"]].map(([x, y, c]) => <path key={+x} d={`M${x} ${y}q14 -14 30 0l12 -9v18l-12 -9q-16 14 -30 0Z`} fill={String(c)} />)}{Array.from({ length: 30 }, (_, i) => { const x = -890 + i * 72; return i % 2 ? <path key={i} d={`M${x} 420v-36M${x} 400l-14 -18M${x} 396l14 -20`} stroke="#e0708a" strokeWidth={8} strokeLinecap="round" /> : <path key={i} d={`M${x - 28} 420Q${x - 26} 384 ${x} 384Q${x + 26} 384 ${x + 28} 420Z`} fill="#d99a5c" />; })}
    </>),
  },
  "morocco-dunes": {
    sky: ["#ff9f7a", "#ffe6b5"], sun: { x: 226, y: 160, r: 36, fill: "#fff3cf" },
    art: (<>
      <Dunes light="#e8934c" mid="#d97f3c" dark="#b5602c" /><path d="M40 322L76 286L112 322ZM100 330L142 288L184 330Z" fill="#4a3440" /><path d="M76 286L112 322H84ZM142 288L184 330H152Z" fill="#33232f" /><path d="M66 322L76 304L86 322ZM130 330L142 308L154 330Z" fill="#f2b84a" /><Palm x={214} y={352} h={104} trunk="#5f3a24" leaf="#3f6f45" /><Palm x={248} y={358} h={76} trunk="#5f3a24" leaf="#3f6f45" />
    </>),
  },
  "morocco-blue-town": {
    sky: ["#a5d0f0", "#ffe9d0"], sun: { x: 236, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Peaks y={296} heights={[130, 160, 100]} width={170} fill="#8fa58c" />{[[84, 226, 4], [48, 258, 6], [14, 290, 8], [-900, 322, 58]].map(([x, y, n]) => <g key={y}>{Array.from({ length: n }, (_, i) => { const w = 36; const h = 34 + (i % 3) * 8; return <g key={i}><rect x={x + i * w} y={y - h + 30} width={w} height={h + 80} fill={["#6fa5d9", "#a5cbee", "#4f86c4", "#dcebf7"][i % 4]} /><path d={`M${x + i * w + 12} ${y + 14}v-10a6 6 0 0 1 12 0v10Z`} fill="#2f5f9c" /></g>; })}</g>)}<path d="M136 226V168H164V226ZM142 168V152H158V168Z" fill="#fff3df" /><path d="M150 226V168H164V226ZM150 168V152H158V168Z" fill="#d9c6a8" /><path d="M140 152L150 138L160 152Z" fill="#3f8f78" /><path d="M118 420Q140 372 150 336L166 336Q176 372 196 420Z" fill="#dcebf7" />{[70, 90, 214, 236].map((x) => <g key={x}><path d={`M${x} 396h14l-3 -14h-8Z`} fill="#c8603a" /><circle cx={x + 7} cy={376} r={8} fill="#4f9a55" /><circle cx={x + 7} cy={373} r={3} fill="#e0486a" /></g>)}
    </>),
  },
  "kenya-savanna": {
    sky: ["#ffb37a", "#ffeab5"], sun: { x: 150, y: 216, r: 48, fill: "#fff3c9" },
    art: (<>
      <path d="M-200 306Q20 262 90 220L118 214L146 218Q240 266 480 306Z" fill="#c98f94" /><path d="M90 220L118 214L146 218L156 228L132 226L118 234L102 226L82 228Z" fill="#fff3e4" /><Ground y={302} fill="#d3a044" /><Acacia x={226} y={334} h={122} trunk="#5a3624" leaf="#6b7a34" /><Elephant x={104} y={352} s={0.95} fill="#8a7a80" shade="#6b5c64" /><Elephant x={178} y={356} s={0.55} fill="#988890" shade="#74656c" /><Shore y={352} fill="#b5842f" /><Acacia x={-60} y={330} h={84} trunk="#5a3624" leaf="#6b7a34" />
    </>),
  },
  "kenya-coast": {
    sky: ["#8fdcee", "#fff0d2"], sun: { x: 236, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Water y={286} fill="#14a8b5" ripple="#baf0ea" /><path d="M130 330Q176 344 226 328L214 342H142Z" fill="#7a4526" /><path d="M174 330V232Q230 270 236 322Q206 314 174 324Z" fill="#fffaf0" /><Shore y={350} fill="#fdf0d3" /><path d="M36 366V330H114V366Z" fill="#fff6e6" /><path d="M20 334Q50 296 64 282H88Q102 296 130 334Z" fill="#a5844f" /><path d="M64 366v-22a9 9 0 0 1 18 0v22Z" fill="#7a5238" /><Palm x={22} y={384} h={160} trunk="#7a4a2a" leaf="#2f7a52" /><Palm x={268} y={388} h={190} trunk="#7a4a2a" leaf="#2f7a52" />
    </>),
  },
  "south-africa-safari": {
    sky: ["#ffc48f", "#fff0c4"], sun: { x: 60, y: 170, r: 34, fill: "#fff8dc" },
    art: (<>
      <path d="M-300 306L-60 240L60 232L100 252L190 206L300 200L340 236L700 306Z" fill="#b58a94" /><Ground y={302} fill="#cfa04a" /><Acacia x={64} y={330} h={96} trunk="#5a3624" leaf="#7a8a3a" /><g transform="translate(196 364)"><path d="M-48 0V-34Q-50 -54 -26 -56H18Q34 -60 44 -52L60 -40L64 -58L68 -38Q72 -26 58 -22L42 -22Q36 -14 36 0H22V-18H-28V0Z" fill="#8a8084" /><path d="M18 -56Q34 -60 44 -52L60 -40L64 -58L68 -38Q72 -26 58 -22L42 -22Q28 -34 18 -56Z" fill="#74696e" /><circle cx={50} cy={-38} r={2} fill="#2a2430" /></g><Shore y={362} fill="#b0842f" />{[20, 90, 280].map((x) => <path key={x} d={`M${x} 396q-6 -16 -12 -20M${x} 396v-26M${x} 396q6 -16 12 -20`} stroke="#8a6420" strokeWidth={3} fill="none" />)}
    </>),
  },
  "south-africa-coast": {
    sky: ["#a5d5f0", "#ffe6d3"], sun: { x: 236, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      <Peaks y={294} heights={[120, 150, 96]} width={200} fill="#8a9cb5" /><Hills y={302} height={34} width={300} fill="#6f9a62" /><Water y={298} fill="#1f8fb0" ripple="#a9dce6" /><path d="M-900 350Q-300 330 80 350T1200 340V420H-900Z" fill="#f3e0b5" /><path d="M-900 346Q-300 326 80 346T1200 336" stroke="#fff" strokeWidth={6} fill="none" />{[[84, 380, 1], [130, 386, 0.85], [220, 380, 1.05]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-13 0Q-18 -40 0 -46Q18 -40 13 0Z" fill="#26262e" /><path d="M-8 -2Q-12 -32 0 -34Q12 -32 8 -2Z" fill="#fff" /><circle cx={0} cy={-48} r={9} fill="#26262e" /><path d="M7 -50l12 3l-11 4Z" fill="#e0a03f" /><circle cx={3} cy={-50} r={1.8} fill="#fff" /><path d="M-10 0h8v3h-8ZM2 0h8v3h-8Z" fill="#e0a03f" /></g>)}{[20, 278].map((x) => <g key={x}><path d={`M${x} 410V370`} stroke="#4f7a45" strokeWidth={4} /><path d={`M${x - 14} 368Q${x - 12} 344 ${x} 338Q${x + 12} 344 ${x + 14} 368Q${x} 378 ${x - 14} 368Z`} fill="#ee8a9a" /></g>)}
    </>),
  },
  "cameroon-volcano": {
    sky: ["#a9d8de", "#ffe9c4"], sun: { x: 60, y: 130, r: 28, fill: "#fffaf0" },
    art: (<>
      <path d="M-220 306Q30 250 130 150H178Q270 250 520 306Z" fill="#6f8f8a" /><path d="M178 150Q270 250 520 306H220Q220 220 156 150Z" fill="#577672" /><path d="M-900 240Q-300 228 100 240T1200 232V252Q400 260 60 254T-900 260Z" fill="#fff" opacity={0.6} /><Trees y={326} step={38} r={28} fill="#4f8f52" trunk="#5a4030" /><Ground y={320} fill="#4a8048" />{[[86, 356, 1.1], [168, 348, 0.9], [232, 360, 1]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-22 0V-30H22V0Z" fill="#c4703f" /><path d="M-32 -26L0 -70L32 -26Z" fill="#a58248" /><path d="M0 -70L32 -26H0Z" fill="#83642f" /><path d="M-6 0v-20h12v20Z" fill="#5a3020" /></g>)}<Shore y={362} fill="#c4844a" /><Palm x={30} y={380} h={130} trunk="#6b4630" leaf="#2f7048" /><Palm x={274} y={384} h={110} trunk="#6b4630" leaf="#2f7048" />
    </>),
  },
  "botswana-delta": {
    sky: ["#ffbf94", "#fff0c9"], sun: { x: 226, y: 170, r: 36, fill: "#fff8dc" },
    art: (<>
      <Trees y={304} step={60} r={20} fill="#8f9a5c" trunk="#6b4a34" /><Ground y={298} fill="#a5a552" /><Elephant x={176} y={330} s={1.15} fill="#8a7f88" shade="#6b6069" /><Water y={322} fill="#5f94a8" ripple="#f3d9b8" /><path d="M40 366Q100 380 164 362L150 374H54Z" fill="#5a3a28" /><path d="M96 364V334L88 330L92 316H106L110 330L106 364Z" fill="#c8603a" /><circle cx={99} cy={310} r={6} fill="#5a3828" /><path d="M118 280L104 376" stroke="#6b4630" strokeWidth={3} />{Array.from({ length: 44 }, (_, i) => <path key={i} d={`M${-890 + i * 48} 420q-4 -40 -12 -56M${-884 + i * 48} 420V${370 - (i % 3) * 8}M${-878 + i * 48} 420q4 -36 14 -50`} stroke="#6f8a3f" strokeWidth={3} fill="none" />)}
    </>),
  },
  "madagascar-baobabs": {
    sky: ["#ff9f80", "#ffe3a8"], sun: { x: 150, y: 226, r: 46, fill: "#fff0c4" },
    art: (<>
      <Ground y={312} fill="#c4683c" /><path d="M136 312H168L240 420H50Z" fill="#e09a5c" />{[[48, 344, 210], [252, 344, 226], [104, 320, 124], [206, 320, 116], [-60, 340, 190], [360, 340, 200]].map(([x, y, h]) => <g key={x}><path d={`M${x - h * 0.09} ${y}Q${x - h * 0.06} ${y - h * 0.5} ${x - h * 0.07} ${y - h * 0.84}L${x - h * 0.2} ${y - h * 0.94}L${x - h * 0.04} ${y - h * 0.88}L${x} ${y - h}L${x + h * 0.04} ${y - h * 0.88}L${x + h * 0.2} ${y - h * 0.94}L${x + h * 0.07} ${y - h * 0.84}Q${x + h * 0.06} ${y - h * 0.5} ${x + h * 0.09} ${y}Z`} fill="#6b3a34" /><path d={`M${x} ${y}V${y - h * 0.88}L${x + h * 0.04} ${y - h * 0.88}L${x + h * 0.2} ${y - h * 0.94}L${x + h * 0.07} ${y - h * 0.84}Q${x + h * 0.06} ${y - h * 0.5} ${x + h * 0.09} ${y}Z`} fill="#4f2828" />{[-0.2, 0, 0.2].map((k) => <ellipse key={k} cx={x + h * k} cy={y - h * (k ? 0.95 : 1.02)} rx={h * 0.12} ry={h * 0.045} fill="#5f7038" />)}</g>)}
    </>),
  },
  "seychelles-beach": {
    sky: ["#8fe0f0", "#fff0d8"], sun: { x: 60, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <path d="M100 292Q170 216 230 222Q330 232 420 292Z" fill="#5f9f74" /><Water y={288} fill="#12b5bd" ripple="#c4f7f0" /><Shore y={344} fill="#fff3d9" /><path d="M150 356Q146 296 172 272Q196 262 206 292Q216 324 214 356Z" fill="#b5a29a" /><path d="M184 268Q202 268 206 292Q216 324 214 356H190Q200 310 184 268Z" fill="#94817c" /><path d="M200 362Q198 316 226 304Q262 300 276 362Z" fill="#a5928c" /><path d="M236 303Q264 306 276 362H246Q256 326 236 303Z" fill="#857470" /><path d="M120 364Q122 336 142 332Q160 336 164 364Z" fill="#b5a29a" /><path d="M-60 420Q-10 330 40 262L52 246L58 254L48 268Q10 340 -10 420Z" fill="#7a4a2a" /><g transform="translate(56 246)" fill="#2f8a5c"><path d="M0 0Q-26 -26 -54 0Q-24 -10 0 4ZM0 0Q30 -30 66 -4Q26 -10 0 4ZM0 0Q-30 4 -40 36Q-18 10 0 4ZM0 0Q40 0 52 40Q24 12 0 4ZM0 2Q-10 -34 10 -44Q12 -20 0 2Z" /></g>
    </>),
  },
  "south-sudan-nile": {
    sky: ["#ffc68f", "#fff0c4"], sun: { x: 236, y: 160, r: 34, fill: "#fff8dc" },
    art: (<>
      <Ground y={296} fill="#a8a84c" /><Acacia x={240} y={318} h={84} trunk="#5a3a28" leaf="#6f8538" />{[[60, 322, 1.05], [128, 314, 0.8], [-40, 318, 0.9]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-24 0V-32H24V0Z" fill="#b5774a" /><path d="M-38 -26Q-14 -46 0 -78Q14 -46 38 -26Z" fill="#c9a55a" /><path d="M0 -78Q14 -46 38 -26H8Z" fill="#a5833c" /><path d="M-7 0v-22h14v22Z" fill="#5a3424" /></g>)}{[[176, 342], [226, 350]].map(([x, y]) => <g key={x}><path d={`M${x - 22} ${y}v-20q0 -8 8 -8h28l10 -6l6 8l-8 6v20h-5v-14h-30v14Z`} fill="#f3e6d3" /><path d={`M${x + 24} ${y - 34}Q${x + 16} ${y - 56} ${x + 26} ${y - 62}M${x + 28} ${y - 34}Q${x + 40} ${y - 50} ${x + 34} ${y - 62}`} stroke="#8a7a68" strokeWidth={3} fill="none" /></g>)}<Shore y={344} fill="#8f9440" /><Water y={364} fill="#4f94a5" ripple="#cfe2d3" />
    </>),
  },
  "jordan-petra": {
    sky: ["#f5b9a0", "#ffeacb"], sun: { x: 150, y: 90, r: 26, fill: "#fff8e6" },
    art: (<>
      <path d="M-900 420V60L-40 40L36 90L60 420ZM1200 420V50L340 44L262 96L240 420Z" fill="#b5553c" /><path d="M-40 40L36 90L60 420H10L-10 200ZM340 44L262 96L240 420H290L300 220Z" fill="#8f3c2c" /><path d="M36 130Q150 104 264 130L250 420H50Z" fill="#d9805a" /><path d="M72 336V250H228V336ZM78 240L150 214L222 240V250H78Z" fill="#edaa80" /><path d="M150 336V250H228V336ZM150 214L222 240V250H150Z" fill="#cf8259" /><path d="M84 212V168H112V212ZM188 212V168H216V212ZM132 212V168H168V212Z" fill="#edaa80" /><path d="M80 168L98 154H112V168ZM220 168L202 154H188V168ZM128 168L150 142L172 168Z" fill="#cf8259" /><circle cx={150} cy={138} r={6} fill="#edaa80" /><Columns x={80} y={256} w={10} h={80} count={6} step={26} fill="#f7c49c" /><path d="M138 336V280H162V336Z" fill="#5f2a22" /><path d="M72 336H228V344H72Z" fill="#b5653f" /><Ground y={344} fill="#e6a878" /><path d="M176 392V368Q174 358 184 356Q192 344 200 356Q214 354 214 366V392H209V374H182V392ZM212 364Q224 362 221 344L230 341L234 345L228 349Q229 370 214 371Z" fill="#6b3f2a" />
    </>),
  },
  "saudi-desert": {
    sky: ["#ffb58f", "#fff0cc"], sun: { x: 60, y: 150, r: 32, fill: "#fff8e2" },
    art: (<>
      <path d="M-900 320L-260 300V250L-200 220L-120 230L-90 310L40 316ZM230 316L250 220L300 196L420 210L450 300L1200 310V330H230Z" fill="#cf8a5c" /><Ground y={312} fill="#e6ab6c" /><path d="M88 336Q84 220 118 180Q158 156 192 186Q222 226 214 336Z" fill="#d6905c" /><path d="M150 166Q180 170 192 186Q222 226 214 336H174Q190 240 150 166Z" fill="#b56f42" /><path d="M126 336V262H174V336Z" fill="#edb888" /><path d="M120 262L126 250H174L180 262ZM134 250V240H142V250ZM158 250V240H166V250Z" fill="#edb888" /><path d="M140 336V292H160V336Z" fill="#6b3a28" /><path d="M126 268H174V274H126Z" fill="#b56f42" /><Shore y={348} fill="#d9985a" /><Palm x={42} y={362} h={100} trunk="#6b4630" leaf="#4f7a48" /><Palm x={258} y={366} h={78} trunk="#6b4630" leaf="#4f7a48" />
    </>),
  },
  "uae-dunes": {
    sky: ["#ffbd9c", "#fff0d2"], sun: { x: 230, y: 150, r: 34, fill: "#fff8e6" },
    art: (<>
      <Dunes light="#efb070" mid="#e09a58" dark="#c47c40" /><path d="M36 344V286H74V262H112V286H140V344Z" fill="#e6c090" /><path d="M92 344V262H112V286H140V344Z" fill="#c49a64" /><Columns x={74} y={254} w={6} h={9} count={4} step={11} fill="#e6c090" /><Columns x={36} y={278} w={6} h={9} count={4} step={11} fill="#e6c090" /><path d="M78 344V316a10 10 0 0 1 20 0V344Z" fill="#6b4630" /><path d="M190 380Q196 366 214 366L222 354H256L266 366H282Q288 372 286 380Z" fill="#fffaf0" /><path d="M224 366L230 358H254L260 366Z" fill="#4a6a80" /><circle cx={212} cy={382} r={9} fill="#2a2a34" /><circle cx={266} cy={382} r={9} fill="#2a2a34" /><Palm x={164} y={352} h={110} trunk="#7a4a2a" leaf="#3f7a4c" /><Palm x={18} y={356} h={86} trunk="#7a4a2a" leaf="#3f7a4c" />
    </>),
  },
};
