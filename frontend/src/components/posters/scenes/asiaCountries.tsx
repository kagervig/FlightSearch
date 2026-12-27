/** Country scenes for Asian airports whose city has no landmark scene. */

import { Arches, Blocks, Boat, Cypress, Dome, Ground, Hills, Houses, LEFT, Pagoda, Palm, Peaks, Pines, Shore, Tower, Trees, Water, type Scene } from "./sceneParts";

/** Steep, round-topped limestone peaks. */
function Karst({ y, heights, width, fill, shade }: { y: number; heights: number[]; width: number; fill: string; shade: string }) {
  return (
    <g>
      {Array.from({ length: Math.ceil(2100 / width) }, (_, i) => {
        const x = LEFT + i * width;
        const h = heights[i % heights.length];
        const w = width * 1.25;
        return (
          <g key={i}>
            <path d={`M${x} ${y}C${x + w * 0.12} ${y - h * 0.7} ${x + w * 0.24} ${y - h} ${x + w * 0.46} ${y - h}C${x + w * 0.72} ${y - h} ${x + w * 0.84} ${y - h * 0.6} ${x + w} ${y}Z`} fill={fill} />
            <path d={`M${x + w * 0.46} ${y - h}C${x + w * 0.72} ${y - h} ${x + w * 0.84} ${y - h * 0.6} ${x + w} ${y}H${x + w * 0.62}C${x + w * 0.66} ${y - h * 0.5} ${x + w * 0.6} ${y - h * 0.85} ${x + w * 0.46} ${y - h}Z`} fill={shade} />
          </g>
        );
      })}
    </g>
  );
}

/** Stepped paddies climbing a slope. */
function Terraces({ y, colors, edge }: { y: number; colors: string[]; edge: string }) {
  return (
    <g>
      {Array.from({ length: 8 }, (_, i) => {
        const top = y + i * 18;
        const lean = (i % 2 ? 1 : -1) * 16;
        return <path key={i} d={`M${LEFT} ${top}Q-420 ${top + lean} -60 ${top - 4}T420 ${top + 2}T1200 ${top}V420H${LEFT}Z`} fill={colors[i % colors.length]} stroke={edge} strokeWidth={3} />;
      })}
    </g>
  );
}

export const ASIA_COUNTRIES: Record<string, Scene> = {
  "china-karst": {
    sky: ["#c4dfe6", "#ffe9d0"], sun: { x: 236, y: 130, r: 28, fill: "#fff8e6" },
    art: (<>
      <Karst y={306} heights={[120, 170, 96]} width={110} fill="#a5c4bf" shade="#93b5b0" /><Karst y={312} heights={[100, 64, 140, 84]} width={90} fill="#6fa08a" shade="#588874" /><Water y={308} fill="#6fb0ae" ripple="#cdebe2" /><path d="M56 356Q150 370 244 352L230 364H72Z" fill="#8a6240" /><path d="M176 354V318L168 316L170 304H188L190 316L186 354Z" fill="#3a4a5c" /><circle cx={179} cy={298} r={6} fill="#e6b890" /><path d="M160 298L179 284L198 298Z" fill="#d9b56a" /><path d="M200 270L186 366" stroke="#6b4a30" strokeWidth={3} /><path d="M92 354Q92 338 104 338Q112 342 110 354Z" fill="#2a2a34" /><path d="M106 340l10 -2l-8 6Z" fill="#e0a03f" />
    </>),
  },
  "china-great-wall": {
    sky: ["#ffc9a0", "#fff0cf"], sun: { x: 60, y: 150, r: 30, fill: "#fffaf0" },
    art: (<>
      <Peaks y={300} heights={[110, 150, 84]} width={170} fill="#a5a088" /><path d="M-900 330L-200 250L20 290L150 222L262 178L420 240L1200 260V420H-900Z" fill="#7f9462" /><path d="M-200 262L20 300L150 232L262 188L420 250L1200 270V290L420 272L262 212L150 256L20 324L-200 284L-900 350V328Z" fill="#dcbf8f" /><path d="M20 312L150 244L262 200V212L150 256L20 324Z" fill="#b5966a" />{[[12, 272, 40], [136, 206, 34], [252, 164, 28]].map(([x, y, w]) => <g key={x}><rect x={x} y={y} width={w} height={w * 1.3} fill="#e6cc9e" /><rect x={x + w / 2} y={y} width={w / 2} height={w * 1.3} fill="#b5966a" /><path d={[0, 1, 2, 3].map((i) => `M${x - 2 + i * (w + 4) / 4} ${y}v-7h${w / 7}v7Z`).join("")} fill="#e6cc9e" /><path d={`M${x + w * 0.38} ${y + w * 0.4}h${w * 0.24}v${w * 0.34}h${-w * 0.24}Z`} fill="#6b5440" /></g>)}<path d="M-900 420V376Q0 330 120 350T1200 330V420Z" fill="#5f7a4c" /><Trees y={400} step={44} r={18} fill="#d9803f" trunk="#5a4030" />
    </>),
  },
  "china-dunes": {
    sky: ["#f8b98a", "#fff0cc"], sun: { x: 226, y: 140, r: 34, fill: "#fff6dc" },
    art: (<>
      <path d="M-900 320Q-400 220 -100 290Q80 180 190 200Q300 260 500 270T1200 260V420H-900Z" fill="#edbb72" /><path d="M190 200Q300 260 500 270T1200 260V420H240Q160 320 190 200Z" fill="#cf9448" /><path d="M-900 372Q-200 290 40 330T420 340T1200 320V420H-900Z" fill="#dfa75c" /><path d="M40 330Q200 350 420 340L300 420H60Q160 370 40 330Z" fill="#c4863c" />{[60, 124, 188].map((x, i) => <g key={x} transform={`translate(${x} ${302 - i * 4}) scale(0.9)`}><path d="M0 34V14Q-2 2 8 2Q12 -10 18 2Q22 6 26 2Q30 -10 36 2Q46 4 44 16V34H40V20H10V34ZM44 12Q54 10 52 -8L60 -12L64 -8L58 -4Q60 18 44 18Z" fill="#7a4a2c" /><path d="M18 -2h9v8h-9Z" fill="#c8402f" /></g>)}
    </>),
  },
  "china-water-town": {
    sky: ["#c9d9de", "#fff0dc"], sun: { x: 150, y: 140, r: 26, fill: "#fffaf0" },
    art: (<>
      {Array.from({ length: 30 }, (_, i) => { const x = -900 + i * 72; const t = 232 + (i % 3) * 14; return <g key={i}><rect x={x} y={t} width={68} height={330 - t} fill="#fbf8f0" /><path d={`M${x - 6} ${t + 2}Q${x + 6} ${t - 6} ${x + 14} ${t - 26}H${x + 54}Q${x + 62} ${t - 6} ${x + 74} ${t + 2}Z`} fill="#4a5260" /><path d={`M${x + 12} ${t + 14}h16v18h-16ZM${x + 40} ${t + 14}h16v18h-16Z`} fill="#7a4a34" /><path d={`M${x + 8} 330v-34h52v34Z`} fill="#8a5a40" /><circle cx={x + 34} cy={t + 50} r={6} fill="#d9402f" /></g>; })}<Water y={326} fill="#5f948c" ripple="#c4e0d3" /><path d="M20 346H60Q150 262 240 346H280V332H252Q150 230 48 332H20Z" fill="#d6cdbd" /><path d="M96 372Q150 388 206 370L196 384H106Z" fill="#6b4632" /><path d="M118 372Q148 346 180 370Z" fill="#a5805c" />
    </>),
  },
  "china-terraces": {
    sky: ["#b5d9de", "#ffe6c4"], sun: { x: 60, y: 130, r: 28, fill: "#fffaf0" },
    art: (<>
      <Hills y={290} height={110} width={420} fill="#8fb5a0" /><Terraces y={262} colors={["#8fbf5f", "#a5cf72", "#7ab0a0", "#6fa84c"]} edge="#4f8a3c" />{[[176, 268], [208, 262], [236, 272]].map(([x, y]) => <g key={x}><path d={`M${x} ${y}v-20h26v20Z`} fill="#8a5a3c" /><path d={`M${x - 6} ${y - 18}L${x + 4} ${y - 32}H${x + 22}L${x + 32} ${y - 18}Z`} fill="#4a4048" /></g>)}<path d="M-900 218Q-300 200 80 214T1200 206V222Q400 232 60 228T-900 232Z" fill="#fff" opacity={0.6} />
    </>),
  },
  "china-beach": {
    sky: ["#93dcec", "#ffecd0"], sun: { x: 236, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Hills y={296} height={56} width={400} fill="#7fb090" /><Water y={292} fill="#1aa8b8" ripple="#b5efec" /><path d="M152 330Q148 262 176 232Q206 226 214 262Q222 296 220 330Z" fill="#b5a08a" /><path d="M186 230Q206 226 214 262Q222 296 220 330H194Q204 270 186 230Z" fill="#94806c" /><path d="M214 336Q214 300 236 292Q258 298 262 336Z" fill="#a5907a" /><path d="M176 262h14M183 256v26M174 272h18" stroke="#c8402f" strokeWidth={4} /><Shore y={342} fill="#fbe6b8" /><path d="M-900 338Q-300 322 60 344T640 336T1200 342" stroke="#fff" strokeWidth={5} fill="none" /><Palm x={46} y={382} h={170} trunk="#7a4a2a" leaf="#2f7a52" /><Palm x={92} y={386} h={118} trunk="#7a4a2a" leaf="#3b8a5e" />
    </>),
  },
  "china-grassland": {
    sky: ["#7fc0f0", "#f7f0dc"], sun: { x: 236, y: 120, r: 26, fill: "#fffce9" },
    art: (<>
      <Hills y={302} height={44} width={440} fill="#a5c47a" /><Ground y={300} fill="#8fb55f" />{[[84, 330, 50], [212, 316, 34]].map(([x, y, r]) => <g key={x}><path d={`M${x - r} ${y}V${y - r * 0.6}H${x + r}V${y}Z`} fill="#fffdf6" /><path d={`M${x} ${y}V${y - r * 0.6}H${x + r}V${y}Z`} fill="#dcd8cc" /><path d={`M${x - r * 1.1} ${y - r * 0.6}Q${x - r * 0.5} ${y - r * 1.25} ${x} ${y - r * 1.3}Q${x + r * 0.5} ${y - r * 1.25} ${x + r * 1.1} ${y - r * 0.6}Z`} fill="#fffdf6" /><path d={`M${x - r} ${y - r * 0.6}h${2 * r}v${r * 0.12}h${-2 * r}Z`} fill="#3f7fb8" /><path d={`M${x - r * 0.18} ${y}v${-r * 0.46}h${r * 0.36}v${r * 0.46}Z`} fill="#c8503a" /><path d={`M${x - r * 0.2} ${y - r * 1.26}h${r * 0.4}v${-r * 0.12}h${-r * 0.4}Z`} fill="#3f7fb8" /></g>)}<Shore y={344} fill="#7aa54c" />{[[150, 374], [216, 366], [-60, 372], [340, 380]].map(([x, y]) => <path key={x} d={`M${x} ${y}v-18q-2 -10 8 -10h22q8 -12 14 -14l6 6l-6 6q0 10 -8 14v16h-4v-12h-26v12Z`} fill="#7a4a2c" />)}
    </>),
  },
  "china-harbor": {
    sky: ["#ffc0a8", "#fff0d2"], sun: { x: 150, y: 206, r: 40, fill: "#fff6de" },
    art: (<>
      <Hills y={300} height={50} width={360} fill="#c49aa0" /><Blocks heights={[50, 80, 36, 64]} width={38} base={300} fill="#a87f90" /><Water y={298} fill="#4f8ca0" ripple="#f3cdb5" />{[[50, 330, 0.8], [150, 348, 1.15], [250, 326, 0.7]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-46 0H46L34 18H-34Z" fill="#6b3a26" /><path d="M-2 -2V-86Q26 -74 40 -8Q20 -14 -2 -4ZM-8 -4V-66Q-28 -50 -38 -8Z" fill="#c8503a" /><path d="M-2 -24Q18 -30 37 -26M-2 -46Q16 -52 30 -46M-2 -66Q12 -70 20 -64" stroke="#94342a" strokeWidth={2.5} fill="none" /></g>)}<path d="M-900 420V388Q0 372 90 392L110 420Z" fill="#6b5a5c" /><Tower x={20} w={18} top={338} base={390} fill="#fffaf0" shade="#d6cec4" cap="dome" capHeight={12} capFill="#c8503a" />
    </>),
  },
  "japan-fuji": {
    sky: ["#a9c9ee", "#ffdde0"], sun: { x: 60, y: 130, r: 28, fill: "#f0705c" },
    art: (<>
      <path d="M-240 316Q30 250 132 140H176Q280 250 540 316Z" fill="#7f93c4" /><path d="M176 140Q280 250 540 316H230Q220 220 160 140Z" fill="#6a7eb0" /><path d="M132 140H176L212 186L192 178L176 200L156 180L138 200L120 180L96 188Z" fill="#fff" /><Pines y={318} step={30} heights={[30, 42, 24]} fill="#4f7a6c" /><Pagoda x={236} base={336} tiers={5} w={66} tier={26} wall="#fff3e2" roof="#c8402f" spire={34} /><Ground y={326} fill="#6f9a5c" /><Trees y={362} step={42} r={22} fill="#f5a9bd" trunk="#6b4640" /><Trees y={396} from={-880} step={50} r={19} fill="#f9c4d0" trunk="#6b4640" />
    </>),
  },
  "japan-torii": {
    sky: ["#ffc4b5", "#fff0d8"], sun: { x: 150, y: 210, r: 42, fill: "#fff6e2" },
    art: (<>
      <Hills y={292} height={96} width={440} fill="#8fa5a8" /><Hills y={298} height={44} width={300} fill="#5f8a78" /><Water y={294} fill="#4f94ae" ripple="#f3d3c9" /><path d="M36 182Q150 204 264 182L258 164Q150 186 42 164Z" fill="#2f2a34" /><path d="M46 188Q150 208 254 188L252 202Q150 220 48 202Z" fill="#d9442f" /><path d="M66 232H234V246H66Z" fill="#d9442f" /><path d="M88 200L82 360H100L104 200ZM212 200L218 360H200L196 200Z" fill="#d9442f" /><path d="M96 200L92 360H100L104 200ZM212 200L218 360H209L204 200Z" fill="#ac3020" /><path d="M140 206H160V234H140Z" fill="#2f2a34" /><path d="M78 352H104V364H78ZM196 352H222V364H196Z" fill="#2f2a34" /><path d="M64 372H122M178 374H240" stroke="#a5cfda" strokeWidth={5} />
    </>),
  },
  "japan-village": {
    sky: ["#a5bfe8", "#f3e9f0"], sun: { x: 236, y: 130, r: 24, fill: "#fff" },
    art: (<>
      <Peaks y={300} heights={[140, 100, 164]} width={160} fill="#8fa3cc" snow="#fff" /><Pines y={316} step={26} heights={[52, 70, 42]} fill="#4f7080" />{[[86, 340, 1.1], [214, 330, 0.85], [-60, 334, 0.9], [350, 338, 1]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-44 0V-34H44V0Z" fill="#a5784f" /><path d="M-56 -26L0 -116L56 -26L44 -22L0 -90L-44 -22Z" fill="#7a5a40" /><path d="M-44 -26L0 -94L44 -26Z" fill="#fff3e0" /><path d="M-60 -26L-6 -116H6L-46 -26Z" fill="#fff" /><path d="M-10 -44h20v14h-20ZM-30 -22h16v18h-16ZM14 -22h16v18h-16Z" fill="#ffd98a" /></g>)}<path d="M-900 336Q-300 326 60 340T1200 334V420H-900Z" fill="#f3f6fc" /><Shore y={370} fill="#dce5f3" />
    </>),
  },
  "japan-okinawa": {
    sky: ["#8fdff0", "#fff0d8"], sun: { x: 236, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <path d="M120 292Q170 262 260 266Q330 268 380 292Z" fill="#6fae8a" /><Water y={288} fill="#12b0bd" ripple="#c4f5f0" /><path d="M-900 330Q-300 312 60 334T640 326T1200 330V350H-900Z" fill="#5fd6cc" /><Shore y={346} fill="#fdf0d0" /><path d="M96 360V316H196V360Z" fill="#e9dcc4" /><path d="M84 318Q104 308 116 286H176Q188 308 208 318Z" fill="#d06a48" /><path d="M116 286H176L180 294H112ZM104 302H188L194 310H98Z" fill="#fff3e2" /><path d="M108 330h22v30h-22ZM150 330h30v18h-30Z" fill="#7a5a48" /><path d="M-900 420V372H70V420ZM1200 420V372H230V420Z" fill="#b5ada0" /><circle cx={44} cy={362} r={14} fill="#e0486a" /><circle cx={62} cy={358} r={11} fill="#f07a94" /><circle cx={262} cy={362} r={14} fill="#e0486a" /><Palm x={250} y={374} h={140} trunk="#7a4a2a" leaf="#2f8a5c" />
    </>),
  },
  "japan-volcano": {
    sky: ["#f5bfae", "#fff0d4"], sun: { x: 236, y: 140, r: 28, fill: "#fffaf0" },
    art: (<>
      <path d="M-120 310Q50 260 110 176L128 184L150 172L170 180Q230 260 420 310Z" fill="#8a7a94" /><path d="M150 172L170 180Q230 260 420 310H190Q190 230 150 172Z" fill="#6b5c78" /><path d="M134 172Q110 140 134 122Q124 90 156 82Q190 66 206 92Q236 98 222 124Q200 138 176 130Q160 146 154 172Z" fill="#fff" opacity={0.85} /><Water y={306} fill="#3f86a5" ripple="#b5d9e2" /><Houses width={38} heights={[26, 34]} base={366} colors={["#fbf3e2", "#e6d3b5"]} roof="#4a5260" /><Ground y={364} fill="#7a9f58" /><path d="M214 380Q214 366 224 366H266Q276 366 276 380V390H214Z" fill="#8a7a70" /><path d="M220 376H270V386H220Z" fill="#7fc4c4" /><path d="M230 364q-6 -10 0 -16q6 -8 0 -16M248 364q-6 -10 0 -16q6 -8 0 -16" stroke="#fff" strokeWidth={4} fill="none" opacity={0.8} /><Boat x={76} y={334} hull="#c8402f" sail="#fff" />
    </>),
  },
  "korea-temple": {
    sky: ["#a9d0e6", "#ffe6cf"], sun: { x: 60, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      <Peaks y={306} heights={[140, 104, 160, 120]} width={150} fill="#8fae9f" /><Hills y={316} height={60} width={340} fill="#6f9a72" /><path d="M66 330V318H236V330Z" fill="#cdc4b5" /><path d="M80 318V272H222V318Z" fill="#c8503a" /><path d="M96 276h30v42h-30ZM136 276h30v42h-30ZM176 276h30v42h-30Z" fill="#fbe9c4" /><path d="M111 276v42M151 276v42M191 276v42M96 296h30M136 296h30M176 296h30" stroke="#8a4a34" strokeWidth={2} /><path d="M76 262H226V274H76Z" fill="#3f8f80" /><path d="M42 266Q74 256 92 224H210Q228 256 260 266Q150 252 42 266Z" fill="#3f4f5c" /><path d="M88 226H214V220H88Z" fill="#2f3c48" /><Ground fill="#a5a868" /><Trees y={352} step={46} r={20} fill="#d9653a" trunk="#5a4030" /><Trees y={386} from={-876} step={58} r={18} fill="#eaa53f" trunk="#5a4030" />
    </>),
  },
  "korea-jeju": {
    sky: ["#9ad8ee", "#fff0d4"], sun: { x: 60, y: 130, r: 26, fill: "#fffce9" },
    art: (<>
      <path d="M-300 300Q20 256 130 184H176Q300 256 600 300Z" fill="#7f9fb0" /><path d="M130 184H176L190 196L166 200L150 194L134 204L118 194Z" fill="#fff" /><Hills y={306} height={24} width={260} fill="#7fae6a" /><Ground y={304} fill="#f2c93a" /><path d="M-900 330Q-200 316 80 332T1200 326" stroke="#5a5054" strokeWidth={14} strokeDasharray="18 3" fill="none" /><Ground y={338} fill="#7fae5a" />{[[88, 390, 1], [216, 386, 0.85]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-26 0Q-32 -50 -24 -78Q-26 -112 0 -114Q26 -112 24 -78Q32 -50 26 0Z" fill="#6b6266" /><path d="M0 -114Q26 -112 24 -78Q32 -50 26 0H6Q14 -60 0 -114Z" fill="#544c50" /><path d="M-32 -100Q0 -112 32 -100Q28 -132 0 -134Q-28 -132 -32 -100Z" fill="#6b6266" /><circle cx={-10} cy={-84} r={6} fill="#3a3438" /><circle cx={10} cy={-84} r={6} fill="#3a3438" /><path d="M-5 -82h10v18h-10ZM-22 -44h26v9h-26ZM0 -30h24v9h-24Z" fill="#857a7c" /></g>)}
    </>),
  },
  "india-taj": {
    sky: ["#f8b9b0", "#ffefd4"], sun: { x: 236, y: 160, r: 32, fill: "#fffaf0" },
    art: (<>
      {[26, 262].map((x) => <Tower key={x} x={x} w={12} top={186} base={316} fill="#fffaf4" shade="#dcd0d3" cap="dome" capHeight={12} />)}<path d="M66 316V236H234V316Z" fill="#fffaf4" /><path d="M150 316V236H234V316Z" fill="#e3d6d8" /><path d="M120 316V222H180V316Z" fill="#fffdf8" /><path d="M128 316V262Q128 240 150 232Q172 240 172 262V316Z" fill="#c4a9b0" />{[78, 196].map((x) => <g key={x}><path d={`M${x} 272V258q13 -14 26 0V272ZM${x} 312V294q13 -14 26 0V312Z`} fill="#c4a9b0" /></g>)}<path d="M118 224C96 190 128 172 150 140C172 172 204 190 182 224Z" fill="#fffdf8" /><path d="M150 140C172 172 204 190 182 224H160Q174 184 150 140Z" fill="#dccfd2" /><path d="M149 142V122H151V142Z" fill="#d9a531" /><Dome x={92} y={236} r={15} h={24} fill="#fffdf8" shade="#dccfd2" finial={8} /><Dome x={208} y={236} r={15} h={24} fill="#f3eaea" shade="#dccfd2" finial={8} /><path d="M16 316H284V328H16Z" fill="#f0dfd3" /><Ground y={328} fill="#6f9f5f" /><path d="M128 328H172L196 420H104Z" fill="#7fc4d0" /><path d="M140 328H160L168 420H132Z" fill="#fffaf4" opacity={0.45} />{[104, 86, 66].map((x, i) => <g key={x}><Cypress x={x} y={344 + i * 24} h={40 + i * 10} fill="#3f7048" /><Cypress x={300 - x} y={344 + i * 24} h={40 + i * 10} fill="#3f7048" /></g>)}
    </>),
  },
  "india-kashmir": {
    sky: ["#a5c9ee", "#ffe3d6"], sun: { x: 60, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      <Peaks y={290} heights={[150, 200, 124]} width={160} fill="#93a5cc" snow="#fff" /><Hills y={300} height={50} width={360} fill="#7f9f84" /><Trees y={306} step={36} r={14} fill="#c98a4a" trunk="#5a4030" /><Water y={302} fill="#5f9ab0" ripple="#c4e0e6" /><path d="M100 326H270L260 340H110Z" fill="#7a4a30" /><path d="M118 326V290H256V326Z" fill="#c98f5a" /><path d="M110 292L122 278H252L264 292Z" fill="#8a5a38" /><path d="M126 298h16v18h-16ZM150 298h16v18h-16ZM174 298h16v18h-16ZM198 298h16v18h-16ZM222 298h16v18h-16Z" fill="#ffe3a6" /><path d="M24 366Q86 384 160 362L146 376H44Z" fill="#8a5a38" /><path d="M60 364V338H118V362M56 340L89 326L122 340Z" fill="#e0a03f" /><g fill="#6faa6a"><ellipse cx={220} cy={380} rx={20} ry={6} /><ellipse cx={258} cy={390} rx={16} ry={5} /></g><path d="M212 378Q214 362 222 360Q230 366 230 378Z" fill="#f08ab0" />
    </>),
  },
  "india-goa": {
    sky: ["#ffb79a", "#ffefc9"], sun: { x: 150, y: 220, r: 44, fill: "#fff6d8" },
    art: (<>
      <Water y={284} fill="#3f94a8" ripple="#ffe0bd" /><path d="M200 292Q250 250 330 240L1200 220V300Z" fill="#6f8a68" /><path d="M230 262V214H288V262Z" fill="#fffaf0" /><path d="M260 262V214H288V262Z" fill="#dcd3c9" /><path d="M224 216L259 190L294 216Z" fill="#dcd3c9" /><Tower x={222} w={14} top={196} base={262} fill="#fffaf0" shade="#dcd3c9" cap="dome" capHeight={12} capFill="#c8693f" /><Tower x={282} w={14} top={196} base={262} fill="#fffaf0" shade="#dcd3c9" cap="dome" capHeight={12} capFill="#c8693f" /><path d="M252 262v-22a7 7 0 0 1 14 0v22Z" fill="#7a6a72" /><Shore y={334} fill="#f3d39c" /><path d="M150 362Q196 380 246 358L232 376H164Z" fill="#2f7f94" /><path d="M150 362L246 358L244 363L154 367Z" fill="#f2c14e" /><Palm x={40} y={380} h={190} trunk="#5f3a28" leaf="#2f6b48" /><Palm x={82} y={384} h={136} trunk="#5f3a28" leaf="#2f6b48" /><Palm x={280} y={390} h={110} trunk="#5f3a28" leaf="#2f6b48" />
    </>),
  },
  "india-fort": {
    sky: ["#ffc98f", "#fff0cf"], sun: { x: 60, y: 150, r: 32, fill: "#fffaf0" },
    art: (<>
      <Hills y={310} height={60} width={380} fill="#d9a878" /><path d="M-60 334Q40 246 100 240H250Q330 254 420 334Z" fill="#b5804f" /><path d="M56 260V206H244V260Z" fill="#e6b06a" /><path d="M150 260V206H244V260Z" fill="#c4893f" />{[48, 96, 184, 228].map((x) => <Tower key={x} x={x} w={26} top={186} base={264} fill="#edbd7c" shade="#c4893f" cap="dome" capHeight={18} capFill="#a8683a" />)}<path d="M126 206V170H176V206Z" fill="#f3cf9a" /><Dome x={151} y={170} r={24} h={24} fill="#fffaf0" shade="#dcd0bd" /><Arches x={134} y={200} w={8} h={20} count={3} gap={5} fill="#7a4a30" /><Arches x={138} y={262} w={24} h={36} count={1} gap={0} fill="#7a4a30" /><Houses width={30} heights={[22, 30, 26]} base={338} colors={["#7fa8cf", "#a5c4e0", "#5f8ab8", "#dce6f0"]} roof="#6f94bf" window="#fffaf0" /><Ground y={336} fill="#d9a55f" /><path d="M176 392V362Q174 350 186 348Q196 334 206 348Q222 346 222 360V392H216V370H184V392ZM220 358Q234 356 230 334L240 330L246 334L238 340Q240 366 222 366Z" fill="#8a5a34" /><path d="M190 346h22v10h-22Z" fill="#c8402f" />
    </>),
  },
  "india-tea-hills": {
    sky: ["#b5d9e0", "#ffeccb"], sun: { x: 236, y: 130, r: 28, fill: "#fffaf0" },
    art: (<>
      <Peaks y={290} heights={[120, 90, 140]} width={180} fill="#93b0b5" /><Hills y={300} height={80} width={380} fill="#6fa568" />{Array.from({ length: 7 }, (_, r) => <path key={r} d={`M-900 ${300 + r * 19}Q-500 ${270 + r * 19} -100 ${298 + r * 19}T500 ${294 + r * 19}T1200 ${300 + r * 19}`} stroke={r % 2 ? "#4f8f45" : "#3f7a3c"} strokeWidth={15} strokeDasharray="26 5" strokeLinecap="round" fill="none" />)}<Trees y={312} from={-860} step={170} r={24} fill="#4a7f52" trunk="#5a4030" /><path d="M146 366V336Q146 322 158 322Q170 322 170 336V366Z" fill="#c8405a" /><circle cx={158} cy={314} r={8} fill="#a5704c" /><path d="M148 314Q158 296 168 314Z" fill="#f2c14e" /><path d="M170 330H190V356H170Z" fill="#c49858" />
    </>),
  },
  "vietnam-bay": {
    sky: ["#b9dfe0", "#ffeccf"], sun: { x: 60, y: 130, r: 28, fill: "#fffaf0" },
    art: (<>
      <Karst y={300} heights={[90, 130, 70]} width={150} fill="#a5c9c0" shade="#93b8b0" /><Water y={296} fill="#3fa094" ripple="#bfe9d9" />{[[-20, 326, 110, 170], [196, 318, 130, 210], [-220, 322, 120, 150], [420, 324, 130, 180]].map(([x, y, w, h]) => <g key={x}><path d={`M${x} ${y}Q${x + w * 0.04} ${y - h * 0.7} ${x + w * 0.3} ${y - h * 0.86}Q${x + w * 0.5} ${y - h} ${x + w * 0.7} ${y - h * 0.76}Q${x + w} ${y - h * 0.5} ${x + w} ${y}Z`} fill="#5f9468" /><path d={`M${x + w * 0.5} ${y - h * 0.92}Q${x + w} ${y - h * 0.6} ${x + w} ${y}H${x + w * 0.56}Q${x + w * 0.66} ${y - h * 0.5} ${x + w * 0.5} ${y - h * 0.92}Z`} fill="#457552" /></g>)}<path d="M92 348H212L198 366H106Z" fill="#7a4526" /><path d="M116 348V336H190V348Z" fill="#fbe3bd" /><path d="M150 336V252Q184 270 188 330Q168 324 150 332ZM144 334V268Q116 284 108 330Q126 326 144 334Z" fill="#c8603a" />
    </>),
  },
  "vietnam-citadel": {
    sky: ["#f8c4b0", "#fff0d4"], sun: { x: 236, y: 140, r: 30, fill: "#fffaf0" },
    art: (<>
      <Hills y={312} height={60} width={380} fill="#a5ae8a" /><path d="M46 332V270H254V332Z" fill="#c4704a" /><path d="M150 332V270H254V332Z" fill="#9f5638" /><Arches x={134} y={332} w={32} h={50} count={1} gap={0} fill="#4a2a24" /><Arches x={78} y={332} w={22} h={42} count={1} gap={0} fill="#4a2a24" /><Arches x={200} y={332} w={22} h={42} count={1} gap={0} fill="#4a2a24" /><path d="M40 270H260V262H40Z" fill="#fbe3bd" /><path d="M76 262V238H224V262ZM106 224V202H194V224Z" fill="#c8402f" /><path d="M56 242Q74 236 86 220H214Q226 236 244 242Q150 230 56 242ZM86 206Q104 198 112 180H188Q196 198 214 206Q150 194 86 206Z" fill="#eab33c" /><path d="M106 180Q100 170 92 172M194 180Q200 170 208 172" stroke="#3f8f7c" strokeWidth={5} fill="none" /><Water y={330} fill="#5f9a8c" ripple="#c4e2d0" />{[40, 90, 214, 262].map((x, i) => <g key={x}><ellipse cx={x} cy={376 + (i % 2) * 12} rx={20} ry={6} fill="#4f8a5a" /><path d={`M${x - 9} ${374 + (i % 2) * 12}q3 -18 9 -20q8 4 9 20Z`} fill="#f08ab0" /></g>)}<path d="M132 332H168L178 420H122Z" fill="#d6bd98" />
    </>),
  },
  "vietnam-beach": {
    sky: ["#93e0ec", "#ffeccb"], sun: { x: 60, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <path d="M140 296Q200 236 270 230Q340 238 420 296Z" fill="#5f9a72" /><Water y={292} fill="#16aab5" ripple="#baf0ea" /><Shore y={348} fill="#fce9c0" />{[[96, 330, 1], [210, 322, 0.75]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-34 0Q-30 26 0 28Q30 26 34 0Z" fill="#a5764a" /><ellipse cx={0} cy={0} rx={34} ry={9} fill="#7a5230" /><path d="M-8 0V-24Q0 -34 8 -24V0Z" fill="#3f6f94" /><circle cx={0} cy={-36} r={6} fill="#e0b088" /><path d="M-18 -36L0 -52L18 -36Z" fill="#f0d08c" /><path d="M10 -40L30 24" stroke="#6b4a30" strokeWidth={3} /></g>)}<Palm x={40} y={390} h={156} trunk="#7a4a2a" leaf="#2f7a52" /><Palm x={266} y={392} h={180} trunk="#7a4a2a" leaf="#2f7a52" />
    </>),
  },
  "cambodia-stilts": {
    sky: ["#ffc9a0", "#fff0cf"], sun: { x: 150, y: 190, r: 40, fill: "#fff8e0" },
    art: (<>
      <Trees y={300} step={46} r={24} fill="#8fa46c" trunk="#6b4a34" /><Water y={296} fill="#a88a68" ripple="#f3d9b0" />{[[16, 1, "#4f9aa5"], [110, 1.15, "#d9a04a"], [214, 1, "#c8603f"], [-90, 1.1, "#7faa6a"], [320, 1.05, "#4f9aa5"]].map(([x, s, c]) => <g key={+x} transform={`translate(${x} 336) scale(${s})`}><path d="M6 24V-36M26 24V-36M46 24V-36M64 24V-36" stroke="#6b4630" strokeWidth={4} /><path d="M0 -36V-72H70V-36Z" fill={String(c)} /><path d="M-8 -70L14 -98H56L78 -70Z" fill="#8a5a3c" /><path d="M12 -62h14v16h-14ZM42 -64h14v28h-14Z" fill="#4a3428" /><path d="M-4 -36H74V-32H-4Z" fill="#6b4630" /></g>)}<path d="M110 380Q160 396 220 376L208 390H122Z" fill="#5a3826" /><Palm x={284} y={330} h={120} trunk="#6b4630" leaf="#4f8050" />
    </>),
  },
  "malaysia-rainforest": {
    sky: ["#b5dfd6", "#ffeccb"], sun: { x: 60, y: 130, r: 28, fill: "#fffaf0" },
    art: (<>
      <path d="M-100 310L60 220L92 170L108 186L124 158L142 180L160 164L178 196L230 226L420 310Z" fill="#7f94a0" /><path d="M160 164L178 196L230 226L420 310H200Q190 220 160 164Z" fill="#667c8a" /><path d="M-900 262Q-300 250 100 262T1200 254V272Q400 280 60 274T-900 280Z" fill="#fff" opacity={0.6} /><Trees y={330} step={34} r={30} fill="#4f8f60" trunk="#4a3a30" /><Trees y={358} from={-880} step={48} r={32} fill="#3f7a50" trunk="#4a3a30" /><Ground y={350} fill="#2f6a44" /><path d="M150 388Q138 360 160 350Q186 340 196 360Q216 358 212 388Z" fill="#c4683a" /><circle cx={158} cy={352} r={15} fill="#c4683a" /><ellipse cx={156} cy={356} rx={9} ry={8} fill="#e6b088" /><circle cx={152} cy={350} r={2} fill="#2a2028" /><circle cx={161} cy={350} r={2} fill="#2a2028" /><Palm x={36} y={400} h={96} trunk="#5a4030" leaf="#5fae62" /><Palm x={270} y={402} h={110} trunk="#5a4030" leaf="#5fae62" />
    </>),
  },
  "malaysia-island": {
    sky: ["#8fdcec", "#ffeed4"], sun: { x: 236, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <path d="M-300 300Q-120 180 0 190Q120 190 240 300Z" fill="#5f9a6c" /><path d="M0 190Q120 190 240 300H80Q60 230 0 190Z" fill="#4a8058" /><Water y={294} fill="#1aa8b0" ripple="#b5efe6" />{[[150, 0], [214, 8], [278, 0]].map(([x, d]) => <g key={x}><path d={`M${x + 8} ${342 + d}v26M${x + 40} ${342 + d}v26`} stroke="#6b4630" strokeWidth={4} /><path d={`M${x} ${342 + d}v-26h48v26Z`} fill="#c4935c" /><path d={`M${x - 8} ${318 + d}L${x + 24} ${288 + d}L${x + 56} ${318 + d}Z`} fill="#8a6240" /><path d={`M${x + 18} ${342 + d}v-18h12v18Z`} fill="#4a3428" /></g>)}<path d="M100 352H1200V358H100Z" fill="#a5784f" /><Shore y={378} fill="#fbe6b8" /><Palm x={46} y={394} h={176} trunk="#7a4a2a" leaf="#2f7a52" /><Palm x={92} y={398} h={110} trunk="#7a4a2a" leaf="#3b8a5e" />
    </>),
  },
  "indonesia-borobudur": {
    sky: ["#ffb8a0", "#ffeec9"], sun: { x: 226, y: 170, r: 34, fill: "#fff6de" },
    art: (<>
      <path d="M-80 310Q50 260 96 170H124Q170 260 300 310Z" fill="#a58fb0" /><path d="M94 172Q86 150 104 140Q100 122 122 118" stroke="#fff" strokeWidth={8} opacity={0.7} fill="none" strokeLinecap="round" /><Trees y={318} step={38} r={22} fill="#6f8f58" trunk="#5a4030" /><path d="M14 334V316H286V334ZM36 316V300H264V316ZM58 300V284H242V300ZM80 284V270H220V284Z" fill="#8a7a78" /><path d="M150 334V270H220V284H242V300H264V316H286V334Z" fill="#6b5c5e" />{[[22, 316], [50, 300], [72, 284], [256, 300], [278, 316], [228, 284]].map(([x, y]) => <Dome key={x} x={x} y={y} r={9} h={14} fill="#8a7a78" shade="#5a4c50" finial={8} />)}{[96, 124, 176, 204].map((x) => <Dome key={x} x={x} y={270} r={12} h={20} fill="#a09088" shade="#6b5c5e" finial={10} />)}<Dome x={150} y={270} r={24} h={42} fill="#a09088" shade="#6b5c5e" finial={24} /><Ground y={332} fill="#5f8a4c" /><Palm x={36} y={360} h={70} trunk="#5a4030" leaf="#3f7a48" /><Palm x={262} y={362} h={82} trunk="#5a4030" leaf="#3f7a48" />
    </>),
  },
  "indonesia-volcano": {
    sky: ["#b9d3ea", "#ffe0c4"], sun: { x: 60, y: 130, r: 28, fill: "#fffaf0" },
    art: (<>
      <path d="M-140 300Q80 240 150 130H182Q250 240 470 300Z" fill="#7f8fae" /><path d="M182 130Q250 240 470 300H220Q220 210 166 130Z" fill="#65769a" /><path d="M156 128Q148 106 166 96Q160 76 184 70" stroke="#fff" strokeWidth={9} opacity={0.75} fill="none" strokeLinecap="round" /><Terraces y={292} colors={["#8fbf5a", "#79b04c", "#a5cf70", "#68a045"]} edge="#4a8038" /><path d="M40 330V306H104V330Z" fill="#a5703f" /><path d="M24 308Q34 282 20 262Q50 284 72 286Q94 284 124 262Q110 282 120 308Q72 292 24 308Z" fill="#5a3a30" /><Palm x={246} y={360} h={120} trunk="#6b4630" leaf="#2f7048" /><Palm x={276} y={368} h={86} trunk="#6b4630" leaf="#2f7048" />
    </>),
  },
  "indonesia-reef": {
    sky: ["#8fdcf0", "#fff0d6"], sun: { x: 236, y: 120, r: 26, fill: "#fffce9" },
    art: (<>
      <Karst y={262} heights={[70, 100, 50]} width={190} fill="#5f9a6c" shade="#488058" /><Ground y={256} fill="#1fb0bc" /><Ground y={290} fill="#178fa8" /><Ground y={336} fill="#12748f" /><path d="M-900 256H1200v5H-900Z" fill="#c9f5f0" /><path d="M80 252H190L178 266H92Z" fill="#fff" /><path d="M134 252V206L164 246Z" fill="#f2c14e" />{[[60, 306, "#f2a03f"], [130, 322, "#f2d04e"], [214, 302, "#ee6f80"], [250, 340, "#f2a03f"], [-40, 320, "#f2d04e"], [340, 312, "#ee6f80"]].map(([x, y, c]) => <path key={+x} d={`M${x} ${y}q14 -14 30 0l12 -9v18l-12 -9q-16 14 -30 0Z`} fill={String(c)} />)}{Array.from({ length: 30 }, (_, i) => { const x = -890 + i * 70; return i % 3 === 0 ? <path key={i} d={`M${x} 420v-34M${x} 400l-14 -20M${x} 396l14 -22M${x - 8} 390l-2 -18M${x + 8} 386l4 -20`} stroke="#ee6f80" strokeWidth={7} strokeLinecap="round" /> : i % 3 === 1 ? <path key={i} d={`M${x - 26} 420Q${x - 26} 380 ${x} 380Q${x + 26} 380 ${x + 26} 420Z`} fill="#e0a55f" /> : <path key={i} d={`M${x - 12} 420q-10 -24 0 -44q8 20 2 44ZM${x + 4} 420q-8 -30 4 -54q8 26 4 54Z`} fill="#8f6fc4" />; })}<path d="M156 356q22 -22 46 0q-22 16 -46 0Z" fill="#5f9a62" /><circle cx={208} cy={354} r={6} fill="#86b56a" /><path d="M166 362l-14 12l18 -6ZM192 362l10 14l-2 -16Z" fill="#86b56a" />
    </>),
  },
  "philippines-lagoon": {
    sky: ["#93e0ec", "#ffefd4"], sun: { x: 60, y: 130, r: 26, fill: "#fffce9" },
    art: (<>
      <path d="M-900 330V150L-200 130L-40 100L0 150L40 128L92 220L104 330Z" fill="#6f8a72" /><path d="M-40 100L0 150L40 128L92 220L104 330H40L20 200Z" fill="#55705c" /><path d="M1200 330V140L340 120L280 84L250 140L216 150L196 240L190 330Z" fill="#7f9a7c" /><path d="M280 84L300 200L280 330H190L196 240L216 150L250 140Z" fill="#617c64" /><path d="M-20 200V260M30 190V270M250 190V290M300 150V230" stroke="#a5b59a" strokeWidth={5} /><Trees y={176} from={-200} count={6} step={44} r={16} fill="#4a7f4c" trunk="#4a3a30" /><Water y={322} fill="#14b0b0" ripple="#c4f5ec" /><path d="M104 324Q150 314 190 324Z" fill="#fce9c0" /><path d="M104 354Q152 366 204 354L194 364H114Z" fill="#fff" /><path d="M96 372H214M124 356V372M184 356V372" stroke="#7a4a2a" strokeWidth={4} /><path d="M152 354V300L186 350Z" fill="#e0503f" /><path d="M148 354V312L122 350Z" fill="#3f8fc4" />
    </>),
  },
  "philippines-hills": {
    sky: ["#a5d9ec", "#ffecc9"], sun: { x: 236, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      {[[288, 100, 74, "#c9a57a"], [312, 130, 92, "#b58a5a"], [346, 160, 96, "#a07446"]].map(([y, w, h, f], r) => <g key={r}>{Array.from({ length: 24 }, (_, i) => { const x = -960 + i * (+w * 0.92) + r * 34; const k = +h * (i % 2 ? 0.82 : 1); return <g key={i}><path d={`M${x} ${y}Q${x + +w * 0.24} ${+y - k * 0.3} ${x + +w * 0.36} ${+y - k * 0.82}Q${x + +w * 0.5} ${+y - k * 1.1} ${x + +w * 0.64} ${+y - k * 0.82}Q${x + +w * 0.76} ${+y - k * 0.3} ${x + +w} ${y}Z`} fill={String(f)} /></g>; })}<rect x={-900} y={+y - 4} width={2100} height={200} fill={["#8fb56a", "#74a452", "#5f9444"][r]} /></g>)}<Palm x={40} y={392} h={96} trunk="#6b4630" leaf="#3f8048" /><Palm x={262} y={396} h={112} trunk="#6b4630" leaf="#3f8048" />
    </>),
  },
  "philippines-terraces": {
    sky: ["#b9dbe0", "#ffe9c9"], sun: { x: 60, y: 130, r: 28, fill: "#fffaf0" },
    art: (<>
      <Peaks y={296} heights={[130, 160, 104]} width={170} fill="#86a89a" /><Terraces y={256} colors={["#7fb552", "#a5cc6a", "#8fc4b0", "#6ba346"]} edge="#8a6f4a" />{[[60, 300], [212, 288], [250, 306]].map(([x, y]) => <g key={x}><path d={`M${x + 6} ${y}v-14M${x + 30} ${y}v-14`} stroke="#5a4030" strokeWidth={4} /><path d={`M${x - 6} ${y - 12}L${x + 18} ${y - 48}L${x + 42} ${y - 12}Z`} fill="#a5844f" /><path d={`M${x + 18} ${y - 48}L${x + 42} ${y - 12}H${x + 18}Z`} fill="#86683a" /></g>)}
    </>),
  },
};
