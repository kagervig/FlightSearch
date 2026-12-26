/** Country scenes for European airports whose city has no landmark scene. */

import { ArchBridge, Arches, Boat, Columns, Cypress, Dome, Ground, Hills, Houses, Lighthouse, Palm, Peaks, Pines, Shore, Tower, Trees, Water, Windmill, type Scene } from "./sceneParts";

/** Parallel planted rows running to the horizon: lavender, tulips or vines. */
function Rows({ y, colors, vanish = 150 }: { y: number; colors: string[]; vanish?: number }) {
  return (
    <g>
      {Array.from({ length: 44 }, (_, i) => {
        const x = -1000 + i * 52;
        const at = vanish + (x - vanish) * 0.3;
        return <path key={i} d={`M${at} ${y}L${x} 420H${x + 34}L${at + 9} ${y}Z`} fill={colors[i % colors.length]} />;
      })}
    </g>
  );
}

export const EUROPE_COUNTRIES: Record<string, Scene> = {
  "uk-countryside": {
    sky: ["#b5d8ea", "#fff0d8"], sun: { x: 236, y: 130, r: 26, fill: "#fffce9" },
    art: (<>
      <Hills y={300} height={50} width={360} fill="#9fc08a" /><Hills y={322} height={34} width={260} fill="#7fab6a" /><Tower x={196} w={26} top={196} base={306} fill="#c9bda8" shade="#a3967f" cap="spire" capHeight={46} capFill="#6f6a78" /><path d="M150 306V262L176 244L200 262V306Z" fill="#b8ab94" /><path d="M54 336V286H132V336Z" fill="#fbeed5" /><path d="M44 290Q60 252 78 248H110Q128 252 142 290Z" fill="#b58f4a" /><path d="M62 300h14v14h-14ZM110 300h14v14h-14ZM86 306h14v30h-14Z" fill="#6b5a4c" /><path d="M112 250V232H122V252Z" fill="#a35f48" /><Ground y={334} fill="#5f9350" /><path d="M-900 350Q-300 336 60 352T1200 346" stroke="#c9bda8" strokeWidth={7} strokeDasharray="14 4" fill="none" />{[180, 222, 262, 24].map((x, i) => <g key={x}><ellipse cx={x} cy={380 - (i % 2) * 8} rx={13} ry={9} fill="#fffaf0" /><circle cx={x + 13} cy={376 - (i % 2) * 8} r={5} fill="#3f3a40" /></g>)}<Trees y={338} from={250} count={18} step={46} r={18} fill="#4f7f45" trunk="#5a4030" />
    </>),
  },
  "uk-coast": {
    sky: ["#9fd4ec", "#ffecd2"], sun: { x: 60, y: 130, r: 26, fill: "#fffce9" },
    art: (<>
      <Ground y={284} fill="#3a90b0" /><path d="M-240 298h90M30 302h70M20 322h46" stroke="#a9d8e4" strokeWidth={4} /><path d="M130 350L142 226Q200 206 1200 200V360Z" fill="#fbf6ea" /><path d="M190 350L196 214L240 210L248 350ZM320 350L324 206L400 204L410 350Z" fill="#dcd8cc" /><path d="M136 230Q200 204 1200 196V214Q240 218 140 238Z" fill="#6f9f55" /><Lighthouse x={216} y={210} h={92} fill="#fffaf0" band="#c8402f" /><Shore y={344} fill="#f3dfb0" />{[18, 58, 98, 138].map((x, i) => <g key={x}><rect x={x} y={344} width={32} height={34} fill={["#e0705a", "#4f9ab5", "#f2c14e", "#6fae7a"][i]} /><path d={`M${x - 4} 344L${x + 16} 326L${x + 36} 344Z`} fill="#fffaf0" /><path d={`M${x + 11} 378v-22h10v22Z`} fill="#fffaf0" /></g>)}<path d="M-900 378H1200V420H-900Z" fill="#e6cd96" />
    </>),
  },
  "uk-highlands": {
    sky: ["#b0c0e0", "#fbe0d0"], sun: { x: 232, y: 140, r: 24, fill: "#fff8ee" },
    art: (<>
      <Peaks y={300} heights={[130, 96, 150]} width={190} fill="#7a86a8" /><Hills y={308} height={50} width={360} fill="#8a6f94" /><Water y={306} fill="#4f7f9f" ripple="#b5cfdc" /><path d="M66 332Q100 304 150 306Q210 304 236 332Z" fill="#6f8a58" /><path d="M108 314V262H190V314Z" fill="#a5988c" /><path d="M150 314V262H190V314Z" fill="#83776e" /><Tower x={98} w={30} top={230} base={314} fill="#b5a89a" shade="#8f8378" /><Tower x={168} w={32} top={214} base={314} fill="#b5a89a" shade="#8f8378" cap="spire" capHeight={22} capFill="#5a5566" /><Columns x={96} y={222} w={6} h={9} count={4} step={9.4} fill="#b5a89a" /><path d="M196 318H300V328H196Z" fill="#a5988c" /><Shore y={362} fill="#7f5f8f" /><Shore y={384} fill="#66803f" />
    </>),
  },
  "ireland-cliffs": {
    sky: ["#a5d3e2", "#fdeed2"], sun: { x: 62, y: 130, r: 26, fill: "#fffce9" },
    art: (<>
      <Ground y={300} fill="#2f7f98" /><path d="M-240 314h90M20 318h70M10 340h60" stroke="#b5dce0" strokeWidth={4} /><path d="M36 312L44 226Q90 214 150 218L170 320Z" fill="#a59f8c" /><path d="M42 230Q90 212 152 216L154 230Q90 226 41 242Z" fill="#9cc078" /><path d="M86 326L98 196Q150 180 220 184L240 340Z" fill="#857f6e" /><path d="M95 202Q150 178 222 182L224 200Q150 196 94 218Z" fill="#7fae5c" /><path d="M150 372L166 160Q240 138 1200 120V420H140Z" fill="#6b6557" /><path d="M156 240H300M154 280H300M152 320H300M158 204H300" stroke="#5a5548" strokeWidth={4} /><path d="M162 168Q240 134 1200 112V146Q260 158 162 186Z" fill="#5f9a45" /><Tower x={214} w={24} top={108} base={160} fill="#b5ab98" shade="#8f8674" /><path d="M-80 380Q-20 360 40 380T150 376" stroke="#fff" strokeWidth={4} fill="none" />
    </>),
  },
  "france-lavender": {
    sky: ["#a9cff0", "#ffe6cc"], sun: { x: 60, y: 140, r: 28, fill: "#fffaf0" },
    art: (<>
      <Peaks y={294} heights={[70, 100]} width={260} fill="#a5a5cc" /><Hills y={306} height={28} width={260} fill="#8fa878" /><Rows y={304} colors={["#8f6fc0", "#a98ad6"]} /><path d="M176 310V262H262V310Z" fill="#f3d9ae" /><path d="M222 310V262H262V310Z" fill="#d3b584" /><path d="M168 264L186 240H250L270 264Z" fill="#c4714c" /><path d="M188 274h12v14h-12ZM230 274h12v14h-12ZM208 282h12v28h-12Z" fill="#7a94b0" /><Cypress x={156} y={314} h={96} fill="#4f7a50" /><Cypress x={278} y={314} h={78} fill="#4f7a50" />
    </>),
  },
  "france-chateau": {
    sky: ["#b9d3f0", "#ffeadb"], sun: { x: 236, y: 120, r: 24, fill: "#fffaf0" },
    art: (<>
      <Trees y={318} step={42} r={24} fill="#8fae80" trunk="#5a4a3a" /><path d="M66 320V232H234V320Z" fill="#fbf2e2" /><path d="M150 320V232H234V320Z" fill="#dcd0bd" /><path d="M62 232L78 200H222L238 232Z" fill="#6b7894" />{[52, 104, 172, 224].map((x) => <Tower key={x} x={x} w={26} top={214} base={320} fill="#fffaf0" shade="#d6cab6" cap="spire" capHeight={58} capFill="#56627e" />)}<Arches x={136} y={320} w={28} h={48} count={1} gap={0} fill="#7a6a62" /><Arches x={84} y={268} w={8} h={20} count={2} gap={4} fill="#7a6a62" /><Arches x={204} y={268} w={8} h={20} count={2} gap={4} fill="#7a6a62" /><Water y={318} fill="#5f9ab5" ripple="#c4dfe8" /><path d="M66 320H234V352H66Z" fill="#fbf2e2" opacity={0.3} /><Shore y={376} fill="#6f9f55" />
    </>),
  },
  "france-mountains": {
    sky: ["#9fcdf0", "#ffecd8"], sun: { x: 60, y: 116, r: 24, fill: "#fffce9" },
    art: (<>
      <Peaks y={306} heights={[170, 120, 200, 140]} width={150} fill="#8fa5cc" snow="#fff" /><Hills y={318} height={56} width={340} fill="#7fa86a" /><Hills y={342} height={36} width={420} fill="#5f924f" /><Tower x={148} w={22} top={236} base={320} fill="#fbeed8" shade="#d3c2a5" cap="spire" capHeight={48} capFill="#6f7890" /><Houses from={64} count={5} width={34} heights={[30, 38]} base={330} colors={["#f7dfb8", "#e6b894"]} roof="#8a5a48" /><Pines y={350} from={-880} count={27} step={34} heights={[46, 60, 38]} fill="#3f6b4a" /><Pines y={352} from={244} count={28} step={34} heights={[56, 42, 64]} fill="#3f6b4a" /><Ground y={348} fill="#4f8442" />
    </>),
  },
  "france-cove": {
    sky: ["#8fd3f0", "#ffe9cc"], sun: { x: 236, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Peaks y={290} heights={[110, 80]} width={220} fill="#a9a0c0" /><Water y={286} fill="#1c93ae" ripple="#a5e2e2" /><path d="M-900 380V236Q-100 220 40 252Q96 276 90 320Q80 352 130 380Z" fill="#d98a5c" /><path d="M40 252Q96 276 90 320Q80 352 130 380H70Q40 310 40 252Z" fill="#b56a42" /><path d="M-900 244V226Q-100 206 40 246Q20 258 -20 254Q-300 230 -900 244Z" fill="#5f8a50" /><Trees y={250} from={-120} count={4} step={42} r={18} fill="#3f6f45" trunk="#6b4a34" /><path d="M300 340Q230 300 218 276Q240 250 320 246L1200 230V400Z" fill="#d98a5c" /><Shore y={372} fill="#f7e3b4" /><Boat x={170} y={328} hull="#fff" sail="#c8402f" />
    </>),
  },
  "spain-white-village": {
    sky: ["#93cdf0", "#ffecc9"], sun: { x: 236, y: 130, r: 30, fill: "#fffce9" },
    art: (<>
      <Peaks y={306} heights={[96, 130, 80]} width={200} fill="#b5a5a0" /><path d="M-200 336Q20 210 150 206Q280 210 520 336Z" fill="#a5a860" />{[[104, 214, 4], [74, 244, 6], [44, 274, 8], [18, 304, 9]].map(([x, y, n]) => <Houses key={y} from={x} count={n} width={30} heights={[26, 32, 22]} base={y + 26} colors={["#ffffff", "#fbf6ec", "#f0f3f7"]} roof="#c8693f" window="#5f7f9c" />)}<Tower x={142} w={18} top={164} base={220} fill="#fff" shade="#d9dfe6" cap="dome" capHeight={14} capFill="#c8693f" /><Ground y={330} fill="#c4a858" />{Array.from({ length: 3 }, (_, r) => <Trees key={r} y={350 + r * 24} from={-890 + r * 20} step={44} r={10} fill="#6f8a4a" trunk="#6b4a34" />)}
    </>),
  },
  "spain-north-coast": {
    sky: ["#a5d0e6", "#ffeed9"], sun: { x: 60, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      <Hills y={300} height={90} width={420} fill="#7fa878" /><Hills y={312} height={46} width={300} fill="#5f9460" /><path d="M150 304Q176 236 214 230Q250 236 268 304Z" fill="#4f8452" /><Tower x={204} w={18} top={206} base={234} fill="#d9c9ac" shade="#b5a486" /><Houses from={-880} count={27} width={36} heights={[40, 52]} base={318} colors={["#fbe6c4", "#f3cfa0", "#fffaf0"]} roof="#b55a40" /><Water y={300} fill="#2f8aa8" ripple="#b5dfe6" /><path d="M-900 336V314H20Q90 326 130 352T300 372T1200 366V420H-900Z" fill="#f3dfae" /><path d="M24 326Q100 332 142 360T320 380" stroke="#fff" strokeWidth={5} fill="none" /><Boat x={196} y={330} hull="#c8402f" sail="#fff" />
    </>),
  },
  "spain-canaries": {
    sky: ["#93d3f0", "#ffe3bd"], sun: { x: 236, y: 130, r: 30, fill: "#fffce9" },
    art: (<>
      <path d="M-200 320Q60 260 130 164L150 172L172 162Q240 260 500 320Z" fill="#a5605a" /><path d="M172 162Q240 260 500 320H210Q200 240 150 172Z" fill="#7f4648" /><path d="M130 164L150 172L172 162L188 186L168 182L152 194L136 182L116 188Z" fill="#fff3e2" /><Hills y={326} height={20} width={220} fill="#4a3a42" /><Shore y={326} fill="#5a464c" /><g fill="#fffaf0"><path d="M40 336V310H80V336ZM76 336V318H108V336ZM190 340V312H236V340Z" /></g><path d="M52 336v-14h9v14ZM206 340v-15h10v15Z" fill="#4f8f6a" /><Water y={350} fill="#1c8aa8" ripple="#a5e0e4" /><Palm x={134} y={350} h={86} trunk="#7a4a2a" leaf="#3f8a52" /><Palm x={264} y={352} h={66} trunk="#7a4a2a" leaf="#3f8a52" />{[20, 158, 244].map((x) => <path key={x} d={`M${x} 352l-12 -14l9 8l-4 -16l6 14l1 -18l1 18l6 -14l-4 16l9 -8Z`} fill="#6fae6a" />)}
    </>),
  },
  "spain-windmills": {
    sky: ["#a5cff0", "#ffe6b8"], sun: { x: 60, y: 140, r: 30, fill: "#fffaf0" },
    art: (<>
      <Hills y={318} height={40} width={420} fill="#d9b06a" /><path d="M-300 336Q0 262 170 268Q320 262 600 336Z" fill="#c4904c" /><Windmill x={84} y={292} h={104} body="#fffaf0" cap="#4a5a78" sail="#7a5a44" /><Windmill x={178} y={280} h={82} body="#fffaf0" cap="#4a5a78" sail="#7a5a44" /><Windmill x={250} y={290} h={62} body="#fffaf0" cap="#4a5a78" sail="#7a5a44" /><Ground y={332} fill="#b5903f" /><Rows y={334} colors={["#8f9f48", "#a8752f"]} />
    </>),
  },
  "spain-cove": {
    sky: ["#8fdaf0", "#fff0d2"], sun: { x: 60, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Ground y={270} fill="#1fa3bc" /><path d="M-900 380V230Q-100 214 50 240Q100 258 96 300Q90 340 140 380Z" fill="#ecd3a5" /><path d="M50 240Q100 258 96 300Q90 340 140 380H76Q50 300 50 240Z" fill="#cfae78" /><path d="M1200 380V214Q340 210 240 232Q196 252 206 300Q214 344 176 380Z" fill="#ecd3a5" /><path d="M240 232Q196 252 206 300Q214 344 176 380H236Q250 300 240 232Z" fill="#cfae78" /><Trees y={236} from={-240} count={7} step={42} r={22} fill="#4f8a58" trunk="#7a5a3a" /><Trees y={230} from={250} count={18} step={44} r={24} fill="#4f8a58" trunk="#7a5a3a" /><path d="M-900 420V366Q60 340 150 344Q240 340 1200 366V420Z" fill="#fbeac0" /><path d="M104 344Q150 332 200 344" stroke="#d3f3f0" strokeWidth={6} fill="none" /><Boat x={150} y={296} hull="#fff" sail="#fff" /><path d="M118 384L118 360" stroke="#8a5a3a" strokeWidth={3} /><path d="M94 364Q118 334 142 364Z" fill="#e0604a" />
    </>),
  },
  "italy-hills": {
    sky: ["#ffc99a", "#fff0cf"], sun: { x: 60, y: 160, r: 32, fill: "#fffaf0" },
    art: (<>
      <Hills y={300} height={44} width={380} fill="#b5b98a" /><Hills y={318} height={56} width={460} fill="#9aae5f" /><path d="M150 330Q216 236 290 246Q400 262 520 330Z" fill="#84a04c" /><path d="M214 256V216H270V256Z" fill="#f0cd98" /><path d="M244 256V216H270V256Z" fill="#cfa66c" /><path d="M208 218L222 202H262L276 218Z" fill="#b5593a" /><Tower x={222} w={16} top={184} base={220} fill="#f0cd98" shade="#cfa66c" cap="spire" capHeight={10} capFill="#b5593a" /><path d="M224 230h8v11h-8ZM250 230h8v11h-8Z" fill="#7a5a44" />{[[196, 262, 56], [288, 262, 62], [166, 280, 58], [138, 300, 62], [106, 322, 70]].map(([x, y, h]) => <Cypress key={x} x={x} y={y} h={h} fill="#3f6b45" />)}<path d="M236 256Q180 280 150 306T60 420H130Q150 340 178 306T250 256Z" fill="#f3dfb5" /><path d="M-900 420V346Q-300 320 60 366L40 420Z" fill="#6f8f3f" /><path d="M1200 420V340Q500 320 170 352L130 420Z" fill="#7a983f" />
    </>),
  },
  "italy-south-coast": {
    sky: ["#93d5f0", "#ffe6c4"], sun: { x: 60, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Water y={300} fill="#1a8fb5" ripple="#a5dfe8" /><path d="M96 380Q130 210 210 160Q260 140 1200 100V400Z" fill="#b59a7c" /><path d="M130 260Q160 190 210 160Q260 140 1200 100V140Q280 170 220 200Q170 230 150 280Z" fill="#6f9a55" />{[[196, 216, 8], [168, 252, 9], [142, 288, 10], [118, 324, 11]].map(([x, y, n]) => <Houses key={y} from={x} count={n} width={34} heights={[36, 44, 30]} base={y + 24} colors={["#f3a87c", "#fbe0a5", "#ee8a7c", "#fff3e0", "#f7c96f"]} roof="#b5593a" window="#5f7f94" />)}<Dome x={236} y={196} r={18} h={24} fill="#4fa38f" shade="#37806f" /><Shore y={380} fill="#e6cfa0" /><Boat x={56} y={334} hull="#c8402f" sail="#fff" /><g fill="#f2c93e"><circle cx={26} cy={26} r={9} /><circle cx={58} cy={40} r={9} /><circle cx={96} cy={22} r={9} /></g><path d="M-900 0H130Q90 26 40 10Q0 30 -900 20Z" fill="#4f8a4a" />
    </>),
  },
  "italy-lakes": {
    sky: ["#a5cbee", "#ffe8d3"], sun: { x: 236, y: 120, r: 24, fill: "#fffaf0" },
    art: (<>
      <Peaks y={300} heights={[150, 190, 120]} width={170} fill="#8fa3c9" snow="#fff" /><Hills y={308} height={80} width={420} fill="#6f9a78" /><Houses from={-880} count={27} width={36} heights={[36, 48, 30]} base={316} colors={["#f7cf8c", "#ee9f7c", "#fbe9c4"]} roof="#b5593a" /><Tower x={150} w={20} top={222} base={316} fill="#fbe9c4" shade="#d6bd8c" cap="spire" capHeight={28} capFill="#b5593a" /><Houses from={172} count={3} width={36} heights={[40, 30]} base={316} colors={["#ee9f7c", "#f7cf8c"]} roof="#b5593a" /><Water y={314} fill="#2f7fa8" ripple="#a5d0e2" /><path d="M96 352Q150 368 216 350L204 366H110Z" fill="#7a4526" /><path d="M140 354V338H182V352Z" fill="#fff3da" /><Cypress x={66} y={322} h={84} fill="#3f6b4a" /><Cypress x={84} y={322} h={62} fill="#3f6b4a" />
    </>),
  },
  "germany-castle": {
    sky: ["#a9ccec", "#ffe9d6"], sun: { x: 60, y: 126, r: 24, fill: "#fffaf0" },
    art: (<>
      <Peaks y={306} heights={[150, 110, 176]} width={160} fill="#8fa5c4" snow="#fff" /><path d="M20 336Q80 250 130 238H206Q240 256 290 336Z" fill="#5f8a55" /><path d="M116 246V186H196V246Z" fill="#fffdf6" /><path d="M156 246V186H196V246Z" fill="#d6dae2" /><path d="M112 186L126 160H188L200 186Z" fill="#5a6f94" /><Tower x={102} w={18} top={164} base={246} fill="#fffdf6" shade="#d6dae2" cap="spire" capHeight={44} capFill="#5a6f94" /><Tower x={184} w={22} top={136} base={246} fill="#fffdf6" shade="#d6dae2" cap="spire" capHeight={52} capFill="#465a7e" /><Tower x={144} w={14} top={150} base={190} fill="#fffdf6" shade="#d6dae2" cap="spire" capHeight={34} capFill="#5a6f94" /><Arches x={128} y={218} w={8} h={18} count={4} gap={5} fill="#6f7a90" /><Pines y={332} step={28} heights={[52, 70, 44]} fill="#3f6b4c" /><Ground y={330} fill="#4f8248" />
    </>),
  },
  "germany-village": {
    sky: ["#b5d5ea", "#ffecd0"], sun: { x: 236, y: 130, r: 26, fill: "#fffce9" },
    art: (<>
      <Hills y={308} height={70} width={420} fill="#8fae74" /><Rows y={300} colors={["#7f9f5a", "#8fae64"]} />{Array.from({ length: 26 }, (_, i) => { const x = -890 + i * 80; const t = 226 + (i % 3) * 14; return <g key={i}><rect x={x} y={t} width={76} height={340 - t} fill={["#fff6e4", "#fbe6bd", "#f3f0e6"][i % 3]} /><path d={`M${x - 6} ${t}L${x + 38} ${t - 50}L${x + 82} ${t}Z`} fill={["#b5553c", "#a04a38", "#8f4a40"][i % 3]} /><path d={`M${x} ${t}h76M${x} ${t + 38}h76M${x} ${t + 76}h76M${x + 3} ${t}V340M${x + 73} ${t}V340M${x + 38} ${t}V${t + 38}M${x + 3} ${t}l18 38M${x + 73} ${t}l-18 38`} stroke="#6b4030" strokeWidth={5} /><path d={`M${x + 10} ${t + 48}h14v18h-14ZM${x + 50} ${t + 48}h14v18h-14Z`} fill="#7f9cb0" /><path d={`M${x + 8} ${t + 66}h18v5h-18ZM${x + 48} ${t + 66}h18v5h-18Z`} fill="#e0605a" /></g>; })}<Ground y={338} fill="#b5a895" /><path d="M-900 366H1200v4H-900Z" fill="#9f9280" />
    </>),
  },
  "germany-coast": {
    sky: ["#a9d3ea", "#fff0dc"], sun: { x: 60, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      <Water y={284} fill="#4f94ae" ripple="#c4e0e6" /><path d="M-900 420V330Q-300 296 60 318T340 306T1200 320V420Z" fill="#e9d7a8" /><Lighthouse x={196} y={316} h={170} fill="#fffaf0" band="#c8402f" /><path d="M60 330L60 296Q62 276 84 276H108V330Z" fill="#fffaf0" /><path d="M60 330V296Q62 276 84 276V330Z" fill="#4f8ab5" /><path d="M66 284V330M73 279V330M80 276V330" stroke="#fff" strokeWidth={3} />{[-40, -8, 24, 130, 158, 236, 262, 288].map((x) => <path key={x} d={`M${x} 350q-10 -24 -16 -30M${x} 350q-2 -28 0 -38M${x} 350q8 -24 14 -30`} stroke="#8a9f55" strokeWidth={3} fill="none" />)}<Shore y={376} fill="#dcc58c" />
    </>),
  },
  "greece-islands": {
    sky: ["#86d0f0", "#fff0d6"], sun: { x: 236, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <path d="M160 286Q220 240 290 246Q380 256 460 286Z" fill="#b5a5b5" /><Water y={284} fill="#1a86b8" ripple="#a5dcea" /><path d="M-900 420V290Q-100 270 60 288Q170 300 210 420Z" fill="#c9ab84" /><Windmill x={60} y={300} h={96} body="#ffffff" cap="#8a6248" sail="#f0e6d6" /><Windmill x={138} y={316} h={74} body="#ffffff" cap="#8a6248" sail="#f0e6d6" /><Houses from={-880} count={22} width={40} heights={[30, 24]} base={344} colors={["#ffffff"]} roof="#ffffff" window="#2f78b8" /><path d="M20 372V338H70V372ZM66 384V350H120V384Z" fill="#fff" /><path d="M56 372V338H70V372ZM104 384V350H120V384Z" fill="#d3e0ea" /><path d="M34 372v-20h10v20ZM80 384v-20h10v20Z" fill="#2f78b8" /><Boat x={238} y={332} hull="#2f78b8" sail="#fff" /><circle cx={130} cy={380} r={12} fill="#e0488a" /><circle cx={144} cy={390} r={11} fill="#c93a78" />
    </>),
  },
  "greece-olives": {
    sky: ["#a5d5f0", "#ffeccb"], sun: { x: 60, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Peaks y={300} heights={[120, 84, 140]} width={180} fill="#a9b0c4" /><Hills y={316} height={40} width={340} fill="#b5b57a" /><path d="M160 306V300H262V306ZM168 224V216H254V224ZM164 216L211 192L258 216Z" fill="#fff3da" /><Columns x={172} y={224} w={9} h={76} count={5} step={17.4} fill="#fff3da" /><Columns x={178} y={224} w={3} h={76} count={5} step={17.4} fill="#d3bf98" /><path d="M150 312H272V306H150Z" fill="#e0cda5" /><Ground y={318} fill="#a8a05a" />{[0, 1].map((r) => <Trees key={r} y={346 + r * 38} from={-890 + r * 30} step={64} r={20} fill={r ? "#7f9460" : "#93a572"} trunk="#6b5240" />)}<Water y={400} fill="#1a86b8" ripple="#a5dcea" />
    </>),
  },
  "poland-tatras": {
    sky: ["#a5caec", "#ffe9d0"], sun: { x: 236, y: 120, r: 24, fill: "#fffaf0" },
    art: (<>
      <Peaks y={300} heights={[150, 186, 130, 170]} width={120} fill="#8a9cc0" snow="#fff" /><Pines y={312} step={24} heights={[44, 58, 36]} fill="#4f7a64" /><Hills y={326} height={30} width={360} fill="#86b064" /><path d="M86 338V290H206V338Z" fill="#9c6a40" /><path d="M66 292L118 214H174L226 292Z" fill="#6b4a38" /><path d="M118 292L146 236L174 292Z" fill="#b5804f" /><path d="M86 302H206M86 314H206M86 326H206" stroke="#7a4f30" strokeWidth={2} /><path d="M100 304h18v16h-18ZM174 304h18v16h-18ZM138 262h16v16h-16Z" fill="#ffe3a6" /><path d="M138 338v-30h18v30Z" fill="#5a3826" /><Ground y={336} fill="#6f9f4c" />{[20, 52, 236, 268, 100, 190].map((x, i) => <circle key={x} cx={x} cy={360 + (i % 3) * 12} r={4} fill={["#fff", "#e0605a", "#f2c14e"][i % 3]} />)}
    </>),
  },
  "norway-fjord": {
    sky: ["#a9cdea", "#f7ead9"], sun: { x: 150, y: 176, r: 24, fill: "#fffaf0" },
    art: (<>
      <path d="M-900 330V130L-60 110L30 170L96 330Z" fill="#6f8a9c" /><path d="M-60 110L30 170L96 330H40Z" fill="#55707f" /><path d="M1200 330V110L330 96L250 170L196 330Z" fill="#7f9aaa" /><path d="M330 96L250 170L196 330H250Z" fill="#5f7a8a" /><path d="M-900 130L-60 110L0 150L-60 140L-300 150L-900 160ZM1200 110L330 96L280 142L350 126L600 140L1200 136Z" fill="#fff" /><path d="M96 330L136 256L160 236L196 330Z" fill="#a5bccb" /><path d="M60 330L24 244V190L30 244L74 330Z" fill="#e6f2f6" /><Water y={326} fill="#2f6f8c" ripple="#a5cbd8" />{[212, 246, 280].map((x, i) => <g key={x}><rect x={x} y={318} width={26} height={22} fill={["#c8402f", "#e0a03f", "#c8402f"][i]} /><path d={`M${x - 3} 318l16 -14l16 14Z`} fill="#4a4450" /><path d={`M${x + 9} 326h8v8h-8Z`} fill="#fff" /></g>)}<path d="M60 360H164L152 376H72Z" fill="#fff" /><path d="M80 360V346H146V360Z" fill="#26466a" />
    </>),
  },
  "norway-arctic": {
    sky: ["#1f2a5c", "#5f8fa8"], sun: { x: 236, y: 96, r: 16, fill: "#f3f0dc" },
    art: (<>
      <path d="M-900 170Q-500 60 -200 150T160 110T520 130T1200 90V130Q800 210 520 200T160 190T-200 220T-900 230Z" fill="#5fe0a5" opacity={0.55} /><path d="M-900 130Q-400 70 -100 110T260 70T700 100T1200 60V84Q800 150 480 130T100 140T-900 170Z" fill="#8fecc9" opacity={0.45} /><Peaks y={310} heights={[120, 160, 96]} width={170} fill="#4a5f8c" snow="#e6eef8" /><Water y={308} fill="#26406b" ripple="#6fc4b5" />{[60, 108, 156, 204].map((x, i) => <g key={x}><rect x={x} y={312} width={38} height={26} fill={["#c8402f", "#d9a03a", "#c8402f", "#4f7fae"][i]} /><path d={`M${x - 4} 312l23 -18l23 18Z`} fill="#eef3fa" /><path d={`M${x + 8} 320h8v10h-8ZM${x + 22} 320h8v10h-8Z`} fill="#ffe08a" /></g>)}<path d="M-900 338H1200V420H-900Z" fill="#e6eef8" /><Shore y={368} fill="#c9d6ea" />
    </>),
  },
  "sweden-lake": {
    sky: ["#a5d0ee", "#ffeed4"], sun: { x: 60, y: 130, r: 26, fill: "#fffce9" },
    art: (<>
      <Pines y={306} step={22} heights={[62, 84, 50, 72]} fill="#4f7f66" /><Hills y={314} height={14} width={300} fill="#7fae62" /><path d="M110 322V262H210V322Z" fill="#b5402f" /><path d="M170 322V262H210V322Z" fill="#8f3024" /><path d="M102 264L160 222L218 264Z" fill="#4a4450" /><path d="M110 262V322M210 262V322" stroke="#fff" strokeWidth={5} /><path d="M122 276h20v18h-20ZM178 276h20v18h-20ZM150 280h18v42h-18Z" fill="#fff" /><path d="M125 279h14v12h-14ZM181 279h14v12h-14Z" fill="#5f7f94" /><path d="M58 330V214" stroke="#fff" strokeWidth={4} /><path d="M60 216h34v20h-34Z" fill="#2f6fb0" /><path d="M70 216h5v20h-5ZM60 224h34v5h-34Z" fill="#f2c14e" /><Water y={320} fill="#3f86a8" ripple="#b5d8e4" /><path d="M150 320H170V368H150Z" fill="#a5805c" /><path d="M196 356Q226 368 262 352L250 368H208Z" fill="#6b4030" />
    </>),
  },
  "finland-forest": {
    sky: ["#b0c5ec", "#ffdccb"], sun: { x: 236, y: 190, r: 28, fill: "#fff6ea" },
    art: (<>
      <Pines y={300} step={26} heights={[80, 110, 66, 94]} fill="#5f7f94" /><Pines y={312} step={34} heights={[70, 54, 88]} fill="#3f6470" /><Water y={308} fill="#5f86b0" ripple="#e6d3dc" /><path d="M70 326V282H156V326Z" fill="#8a5a3a" /><path d="M60 284L112 250L166 284Z" fill="#4a5a50" /><path d="M70 294H156M70 306H156M70 318H156" stroke="#6b4228" strokeWidth={2} /><path d="M82 292h16v14h-16Z" fill="#ffd98a" /><path d="M116 326v-32h18v32Z" fill="#4f3220" /><path d="M136 262V240H146V268Z" fill="#6f6a70" /><path d="M141 236Q128 222 142 210Q152 198 140 184" stroke="#fff" strokeWidth={6} fill="none" opacity={0.7} strokeLinecap="round" /><path d="M40 326H200V336H40Z" fill="#a5805c" /><path d="M186 336H198V372H186Z" fill="#a5805c" />{[14, 246, 276].map((x) => <g key={x}><path d={`M${x} 420V120h10V420Z`} fill="#f3f0ea" /><path d={`M${x} 160h6v4h-6ZM${x + 4} 210h6v4h-6ZM${x} 262h7v4h-7ZM${x + 3} 316h7v4h-7Z`} fill="#4a4450" /><path d={`M${x - 26} 120Q${x + 5} 40 ${x + 36} 120Q${x + 5} 150 ${x - 26} 120Z`} fill="#a5b86a" /></g>)}
    </>),
  },
  "denmark-coast": {
    sky: ["#a5d5ee", "#fff0d8"], sun: { x: 236, y: 130, r: 26, fill: "#fffce9" },
    art: (<>
      <Water y={280} fill="#3f8fb0" ripple="#b5dce6" />{[34, 92, 214, 266].map((x, i) => { const t = 166 + (i % 2) * 24; return <g key={x}><path d={`M${x - 2} 292L${x - 1} ${t}h2L${x + 2} 292Z`} fill="#fff" />{[10, 130, 250].map((a) => <path key={a} d={`M${x - 1.5} ${t}L${x} ${t - 40}L${x + 3} ${t}Z`} fill="#fff" transform={`rotate(${a + i * 30} ${x} ${t})`} />)}</g>; })}<path d="M-900 420V322Q-200 300 60 314T1200 306V420Z" fill="#7faa5a" /><path d="M98 340V300H214V340Z" fill="#fffaf0" /><path d="M86 304Q100 262 118 256H194Q214 262 226 304Z" fill="#a8844f" /><path d="M98 300H214M126 300V340M156 300V340M186 300V340" stroke="#8f3a30" strokeWidth={4} /><path d="M106 312h12v12h-12ZM194 312h12v12h-12Z" fill="#5f86a0" /><path d="M136 340v-30h14v30Z" fill="#2f7a70" /><Shore y={352} fill="#93b85f" /><path d="M250 366V312" stroke="#fff" strokeWidth={4} /><path d="M252 314h34v22h-34Z" fill="#c8303a" /><path d="M262 314h5v22h-5ZM252 322h34v5h-34Z" fill="#fff" />
    </>),
  },
  "netherlands-windmill": {
    sky: ["#a9d5ee", "#fff0d4"], sun: { x: 60, y: 130, r: 26, fill: "#fffce9" },
    art: (<>
      <Trees y={306} step={50} r={14} fill="#8fb07a" trunk="#6b5240" /><Ground y={302} fill="#86b05a" /><Windmill x={186} y={314} h={150} body="#8a5a42" cap="#4a3a38" sail="#fffaf0" /><path d="M144 268H228V275H144Z" fill="#fffaf0" /><path d="M178 314v-24h16v24Z" fill="#2f6f58" /><Houses from={52} count={2} width={40} heights={[26, 30]} base={312} colors={["#4f8a6a", "#c8503f"]} roof="#5a3a38" /><path d="M-900 312H1200V330H-900Z" fill="#5f9ab8" /><Rows y={328} colors={["#e0485a", "#f2c14e", "#e88ab0", "#fff3da", "#8f5fb0", "#f0803f"]} />
    </>),
  },
  "belgium-canal": {
    sky: ["#b9d3e8", "#ffe6cf"], sun: { x: 60, y: 126, r: 24, fill: "#fffaf0" },
    art: (<>
      <Tower x={168} w={46} top={178} base={310} fill="#c98f5f" shade="#a56f44" /><Tower x={174} w={34} top={130} base={178} fill="#c98f5f" shade="#a56f44" /><Tower x={180} w={22} top={92} base={130} fill="#d9a878" shade="#b5804f" /><Columns x={166} y={170} w={7} h={9} count={4} step={14} fill="#a56f44" /><circle cx={191} cy={154} r={9} fill="#fff3da" /><Arches x={184} y={122} w={6} h={22} count={2} gap={3} fill="#5f3f30" /><Arches x={178} y={236} w={10} h={34} count={2} gap={6} fill="#5f3f30" />{Array.from({ length: 44 }, (_, i) => { const x = -896 + i * 48; if (x > 150 && x < 200) return null; const t = 232 + (i % 3) * 12; return <g key={i}><path d={`M${x} 322V${t}h7v-12h7v-12h7v-12h6v-8h6v8h6v12h7v12h0v12h0V322Z`} fill={["#b5503c", "#f0d8ae", "#8f4a40", "#d99a6c"][i % 4]} /><path d={`M${x + 8} ${t + 14}h10v16h-10ZM${x + 26} ${t + 14}h10v16h-10ZM${x + 8} ${t + 44}h10v16h-10ZM${x + 26} ${t + 44}h10v16h-10Z`} fill={i % 4 === 1 ? "#6f5a50" : "#fff3da"} /></g>; })}<Water y={318} fill="#4f7f7c" ripple="#a9cfc4" /><ArchBridge top={334} base={362} arch={84} pier={26} rise={22} fill="#a5968a" /><ellipse cx={92} cy={384} rx={18} ry={9} fill="#fff" /><path d="M106 380Q118 372 112 358Q120 354 124 362Q122 380 108 388Z" fill="#fff" />
    </>),
  },
  "austria-alps": {
    sky: ["#93c9f0", "#ffeed8"], sun: { x: 236, y: 120, r: 26, fill: "#fffce9" },
    art: (<>
      <Peaks y={296} heights={[180, 130, 160, 206]} width={140} fill="#93a9cf" snow="#fff" /><Hills y={310} height={60} width={380} fill="#7fb062" /><path d="M126 300V240H150V300Z" fill="#fffaf0" /><path d="M138 300V240H150V300Z" fill="#d6d3cc" /><path d="M122 240Q124 222 132 218L138 178L144 218Q152 222 154 240Z" fill="#b5503c" /><path d="M150 300V270L176 252L204 270V300Z" fill="#fffaf0" /><path d="M144 272L176 248L210 272Z" fill="#7a5040" />{[[30, 316], [216, 318]].map(([x, y]) => <g key={x}><rect x={x} y={y - 30} width={62} height={34} fill="#fff6e4" /><rect x={x} y={y - 36} width={62} height={16} fill="#a5703f" /><path d={`M${x - 12} ${y - 34}L${x + 31} ${y - 62}L${x + 74} ${y - 34}Z`} fill="#6b4632" /><path d={`M${x + 8} ${y - 14}h10v10h-10ZM${x + 42} ${y - 14}h10v10h-10Z`} fill="#6f8aa0" /><path d={`M${x + 4} ${y - 22}h54v4h-54Z`} fill="#e0505a" /></g>)}<Ground y={318} fill="#6fa352" /><Shore y={354} fill="#5a9044" /><ellipse cx={128} cy={362} rx={20} ry={11} fill="#8a5a3c" /><path d="M146 354l12 -8l4 8l-8 8ZM114 370v12h4v-12ZM138 370v12h4v-12Z" fill="#8a5a3c" /><path d="M120 354q10 -4 14 6q-10 6 -14 -6Z" fill="#fff" />
    </>),
  },
  "switzerland-matterhorn": {
    sky: ["#7fbdf0", "#ffe9da"], sun: { x: 60, y: 120, r: 24, fill: "#fffce9" },
    art: (<>
      <Peaks y={306} heights={[70, 96, 60]} width={150} fill="#a5b5d6" snow="#fff" /><path d="M20 312Q100 250 128 170L146 110L172 92L180 130L214 200Q240 262 310 312Z" fill="#eef3fa" /><path d="M172 92L180 130L214 200Q240 262 310 312H190Q196 230 160 170Z" fill="#8396ba" /><path d="M146 110L160 170L140 200L128 170ZM120 214L150 226L130 262L92 270Z" fill="#a9b9d6" /><Hills y={320} height={44} width={320} fill="#6fa060" /><Pines y={334} step={30} heights={[36, 50, 30]} fill="#3f6b52" /><Ground y={332} fill="#5f9450" /><path d="M-900 366H1200" stroke="#6b5a50" strokeWidth={5} /><path d="M66 362V338H214V362Z" fill="#c8303a" /><path d="M74 343h18v11h-18ZM98 343h18v11h-18ZM122 343h18v11h-18ZM146 343h18v11h-18ZM170 343h18v11h-18Z" fill="#fff3da" /><path d="M66 357H214V360H66Z" fill="#fff" />
    </>),
  },
  "czech-castle": {
    sky: ["#c4d0ee", "#ffe6cc"], sun: { x: 236, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      <Hills y={312} height={86} width={420} fill="#8fa87a" /><path d="M40 320Q90 254 150 250Q220 254 270 320Z" fill="#6f9258" /><path d="M92 262V214H214V262Z" fill="#f7e2bc" /><path d="M160 262V214H214V262Z" fill="#d6bb8c" /><path d="M86 216L100 196H206L220 216Z" fill="#b5553c" /><Tower x={132} w={30} top={150} base={262} fill="#f3a88c" shade="#cf8066" /><path d="M128 150V142H166V150ZM132 142L147 96L162 142Z" fill="#5f8f80" /><Arches x={138} y={186} w={7} h={20} count={2} gap={4} fill="#6b4a48" /><path d="M106 226h8v14h-8ZM174 226h8v14h-8ZM194 226h8v14h-8Z" fill="#6b4a48" /><Houses width={34} heights={[36, 48, 42]} base={336} colors={["#f7d58c", "#ee9f84", "#cfdcb5", "#fff3da"]} roof="#b5503c" /><Water y={334} fill="#4f84a0" ripple="#b5d3dc" /><Shore y={384} fill="#6f9258" />
    </>),
  },
  "romania-castle": {
    sky: ["#b5a9dc", "#ffcfb8"], sun: { x: 236, y: 150, r: 28, fill: "#fff3e2" },
    art: (<>
      <Peaks y={310} heights={[130, 96, 150]} width={170} fill="#7f7aa8" /><path d="M60 336L96 262L130 244H196L224 266L254 336Z" fill="#7a6f78" /><path d="M104 256V200H206V256Z" fill="#f0e2cc" /><path d="M156 256V200H206V256Z" fill="#c9b79e" /><path d="M98 202L118 176H196L212 202Z" fill="#a5483a" /><Tower x={96} w={28} top={168} base={256} fill="#f0e2cc" shade="#c9b79e" cap="spire" capHeight={52} capFill="#a5483a" /><Tower x={178} w={34} top={150} base={256} fill="#f0e2cc" shade="#c9b79e" cap="spire" capHeight={44} capFill="#8a3a30" /><Tower x={144} w={18} top={164} base={200} fill="#f0e2cc" shade="#c9b79e" cap="spire" capHeight={36} capFill="#a5483a" /><Arches x={132} y={236} w={8} h={18} count={4} gap={5} fill="#5a4658" /><Pines y={338} step={26} heights={[64, 84, 52]} fill="#3f5a55" /><Ground y={334} fill="#4a6650" />
    </>),
  },
  "bulgaria-roses": {
    sky: ["#ffc4c9", "#fff0d8"], sun: { x: 60, y: 140, r: 28, fill: "#fffaf0" },
    art: (<>
      <Peaks y={296} heights={[110, 80, 126]} width={190} fill="#b09ac0" /><Hills y={308} height={30} width={280} fill="#8fa878" /><path d="M160 312V262H250V312Z" fill="#fff6e6" /><path d="M160 278H250V284H160ZM160 296H250V302H160Z" fill="#b5503c" /><path d="M152 264L168 244H242L258 264Z" fill="#a5503c" /><Dome x={206} y={246} r={16} h={22} fill="#7f94a5" shade="#5f7488" /><Rows y={308} colors={["#e0709a", "#5f9250", "#ee94b5", "#5f9250"]} />
    </>),
  },
  "croatia-falls": {
    sky: ["#a5dcea", "#fff0d6"], sun: { x: 236, y: 120, r: 26, fill: "#fffce9" },
    art: (<>
      <Trees y={250} step={40} r={30} fill="#7fae78" trunk="#5a4a3a" /><path d="M-900 236H1200V420H-900Z" fill="#5f9456" /><path d="M-900 262H1200V300H-900Z" fill="#a59a84" />{Array.from({ length: 28 }, (_, i) => <path key={i} d={`M${-880 + i * 76} 258h${26 + (i % 3) * 10}v46h${-(26 + (i % 3) * 10)}Z`} fill="#f3fbfc" />)}<path d="M-900 300H1200V330H-900Z" fill="#3fb5b0" /><path d="M-900 330H1200V360H-900Z" fill="#a59a84" />{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${-850 + i * 82} 326h${34 + (i % 2) * 16}v40h${-(34 + (i % 2) * 16)}Z`} fill="#e6f6f8" />)}<Water y={362} fill="#1f9aa5" ripple="#a5ece4" /><Trees y={330} from={-890} step={104} r={16} fill="#4a8046" trunk="#5a4a3a" /><path d="M150 356H1200V364H150Z" fill="#8a6244" />
    </>),
  },
  "slovakia-castle": {
    sky: ["#a9cdf0", "#ffe9cf"], sun: { x: 60, y: 126, r: 26, fill: "#fffaf0" },
    art: (<>
      <Peaks y={300} heights={[110, 146, 90]} width={150} fill="#93a5c9" snow="#fff" /><path d="M-60 334Q80 240 150 236Q230 240 360 334Z" fill="#93b066" /><path d="M66 262V226L96 220V196H128V178H176V204H210V222L238 230V264Q150 244 66 262Z" fill="#f0e6d3" /><path d="M150 248V178H176V204H210V222L238 230V264Q196 252 150 248Z" fill="#cdbfa6" /><Columns x={128} y={170} w={7} h={9} count={5} step={10.4} fill="#f0e6d3" /><path d="M140 200h9v13h-9ZM158 200h9v13h-9ZM104 212h8v12h-8ZM190 216h8v12h-8Z" fill="#6f6270" /><Hills y={336} height={20} width={260} fill="#c9b85c" /><Ground y={334} fill="#7a9f4c" /><Trees y={356} step={56} r={17} fill="#4f7f45" trunk="#5a4030" />
    </>),
  },
  "slovenia-lake": {
    sky: ["#9fd0f0", "#ffecd8"], sun: { x: 236, y: 120, r: 24, fill: "#fffce9" },
    art: (<>
      <Peaks y={296} heights={[140, 100, 164]} width={160} fill="#93aacc" snow="#fff" /><path d="M-200 312Q-60 200 24 196Q70 210 110 312Z" fill="#6f9270" /><path d="M4 200V172H52V200Z" fill="#f3e6d0" /><path d="M0 172L10 158H46L56 172Z" fill="#b5553c" /><Pines y={308} step={24} heights={[34, 46, 28]} fill="#4f7f5f" /><Water y={304} fill="#3a9ab0" ripple="#b5e6e6" /><path d="M96 338Q120 318 170 318Q226 318 246 338Z" fill="#5f9250" /><Trees y={326} from={112} count={4} step={38} r={15} fill="#4a7f48" trunk="#5a4030" /><Tower x={156} w={18} top={250} base={324} fill="#fffaf0" shade="#d3cec4" cap="spire" capHeight={48} capFill="#8a4a3c" /><path d="M172 324V292L190 280L208 292V324Z" fill="#fffaf0" /><path d="M168 294L190 276L214 294Z" fill="#b5553c" /><path d="M40 366Q78 378 122 364L112 378H52Z" fill="#7a4a30" /><path d="M56 364Q80 346 106 364Z" fill="#e0a03f" />
    </>),
  },
  "serbia-monastery": {
    sky: ["#b9d3ea", "#ffe3c9"], sun: { x: 60, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      <Hills y={306} height={96} width={400} fill="#7f9f78" /><Hills y={318} height={50} width={300} fill="#5f8a58" /><path d="M90 332V268H216V332Z" fill="#fffaf0" /><path d="M156 332V268H216V332Z" fill="#dcd6cc" /><path d="M82 270L98 250H208L224 270Z" fill="#a5503c" /><Tower x={136} w={34} top={208} base={252} fill="#fffaf0" shade="#dcd6cc" /><Dome x={153} y={208} r={20} h={24} fill="#8f4a3c" shade="#6f362c" finial={18} /><Arches x={142} y={246} w={7} h={24} count={2} gap={6} fill="#6f6270" /><Arches x={104} y={332} w={14} h={36} count={2} gap={12} fill="#8a7a74" /><Arches x={164} y={332} w={14} h={36} count={2} gap={12} fill="#8a7a74" /><Ground y={330} fill="#6f9f52" />{[0, 1, 2].map((r) => <g key={r}>{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={-880 + i * 52 + r * 18} cy={354 + r * 18} r={5} fill="#c8305a" />)}</g>)}
    </>),
  },
  "kosovo-library": {
    sky: ["#a9cdec", "#ffe4c8"], sun: { x: 238, y: 110, r: 26, fill: "#fff8ee" },
    art: (<>
      <Hills y={312} height={56} width={380} fill="#9ab08f" /><Trees y={332} step={44} r={18} fill="#6f9a62" trunk="#6b5040" />
      {[[108, 192, 44], [152, 178, 44], [64, 232, 44], [108, 226, 44], [152, 222, 44], [196, 238, 40], [28, 280, 44], [72, 274, 44], [116, 268, 68], [184, 276, 44], [228, 284, 44]].map(([x, y, w]) => (
        <g key={`${x}-${y}`}>
          <Dome x={x + w / 2} y={y} r={w * 0.4} h={w * 0.36} fill="#ffffff" shade="#c6d3dc" finial={0} />
          <rect x={x} y={y} width={w - 2} height={336 - y} fill="#d6cab8" /><rect x={x + w * 0.62} y={y} width={w * 0.38 - 2} height={336 - y} fill="#b5a794" />
          <path d={Array.from({ length: 4 }, (_, i) => `M${x + 2} ${y + 6 + i * 14}l${(w - 6) / 4} 7l${(w - 6) / 4} -7l${(w - 6) / 4} 7l${(w - 6) / 4} -7M${x + 2} ${y + 20 + i * 14}l${(w - 6) / 4} -7l${(w - 6) / 4} 7l${(w - 6) / 4} -7l${(w - 6) / 4} 7`).join("")} stroke="#6f737c" strokeWidth={1.8} fill="none" />
          <path d={`M${x - 1} ${y}h${w}v4h${-w}Z`} fill="#8f867a" />
        </g>
      ))}
      <path d="M128 338V306H172V338Z" fill="#4f5560" /><path d="M139 338V306M150 338V306M161 338V306" stroke="#d6cab8" strokeWidth={2.5} />
      <Ground y={336} fill="#7fa565" /><path d="M-900 386H1200V420H-900Z" fill="#c9bba8" />
    </>),
  },
  "lithuania-castle": {
    sky: ["#a5cdee", "#ffe6cc"], sun: { x: 60, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      <Trees y={308} step={36} r={22} fill="#7fa870" trunk="#5a4030" /><Water y={302} fill="#3f86a8" ripple="#a9d3e0" /><path d="M40 338Q150 312 270 338Z" fill="#6f9a52" /><path d="M66 332V282H236V332Z" fill="#c4583f" /><path d="M150 332V282H236V332Z" fill="#9c402d" /><Tower x={58} w={34} top={244} base={332} fill="#d0684a" shade="#a34a34" cap="spire" capHeight={44} capFill="#8a3428" /><Tower x={212} w={34} top={244} base={332} fill="#d0684a" shade="#a34a34" cap="spire" capHeight={44} capFill="#8a3428" /><Tower x={126} w={48} top={196} base={332} fill="#d0684a" shade="#a34a34" /><path d="M120 196L138 146H162L180 196Z" fill="#8a3428" /><Arches x={140} y={332} w={20} h={34} count={1} gap={0} fill="#4a2420" /><Arches x={136} y={232} w={8} h={20} count={2} gap={12} fill="#4a2420" /><path d="M140 338H160V420H140Z" fill="#a5805c" /><Boat x={62} y={366} hull="#6b4030" sail="#fff" />
    </>),
  },
  "estonia-island": {
    sky: ["#b0d0ea", "#ffe9d6"], sun: { x: 236, y: 140, r: 24, fill: "#fffaf0" },
    art: (<>
      <Water y={290} fill="#4f8ca8" ripple="#bcdae4" /><path d="M-900 420V318Q-300 302 100 312T1200 308V420Z" fill="#8fae62" /><Windmill x={70} y={326} h={100} body="#8a7058" cap="#5a4636" sail="#c9b594" /><Windmill x={148} y={322} h={78} body="#8a7058" cap="#5a4636" sail="#c9b594" /><Windmill x={226} y={328} h={110} body="#8a7058" cap="#5a4636" sail="#c9b594" /><path d="M-900 352Q-300 342 60 354T1200 350" stroke="#a59c8c" strokeWidth={10} strokeDasharray="16 4" fill="none" />{Array.from({ length: 14 }, (_, i) => <Trees key={i} from={-880 + i * 150} count={1} step={1} y={384} r={12} fill="#4f7f55" trunk="#5a4030" />)}
    </>),
  },
  "luxembourg-viaduct": {
    sky: ["#b5d0ec", "#ffe9d0"], sun: { x: 60, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      <Houses width={40} heights={[46, 58, 40]} base={266} colors={["#fbe9c9", "#f0cfa0", "#fffaf0"]} roof="#5a6478" /><Tower x={196} w={24} top={186} base={262} fill="#f0dcb5" shade="#cdb488" cap="spire" capHeight={56} capFill="#4a5468" /><path d="M-900 262H1200V420H-900Z" fill="#c9a878" /><path d="M-900 262H1200V272H-900Z" fill="#7f9f5a" /><Arches x={-880} y={318} w={12} h={22} count={48} gap={32} fill="#8f7450" /><Ground y={318} fill="#7fa862" /><ArchBridge top={288} base={372} arch={56} pier={16} rise={58} fill="#f3e0ba" /><Ground y={370} fill="#5f8f4c" /><Water y={388} fill="#4f8ca5" ripple="#b5dce0" />
    </>),
  },
  "jersey-castle": {
    sky: ["#9fd5ea", "#fff0d4"], sun: { x: 60, y: 130, r: 26, fill: "#fffce9" },
    art: (<>
      <Water y={300} fill="#2a8aa8" ripple="#a9dbe2" /><path d="M70 324L104 262L150 244H226L262 270L300 324H1200V340H70Z" fill="#8a9a62" /><path d="M112 262V222H146V198H192V214H228V264Z" fill="#c9ad8a" /><path d="M170 264V198H192V214H228V264Z" fill="#a58a68" /><Columns x={110} y={214} w={7} h={9} count={4} step={10} fill="#c9ad8a" /><Columns x={144} y={190} w={7} h={9} count={5} step={10.4} fill="#c9ad8a" /><path d="M126 232h6v12h-6ZM160 214h6v12h-6ZM180 214h6v12h-6ZM206 230h6v12h-6Z" fill="#5f5048" /><Houses from={270} count={24} width={34} heights={[26, 34]} base={330} colors={["#fbe6c9", "#f3c4b5", "#cfe0e6"]} roof="#6f6a78" /><Shore y={342} fill="#f3dfae" /><path d="M36 372Q66 384 100 370L92 384H48Z" fill="#2f6fa0" /><path d="M150 378Q176 390 206 376L198 390H160Z" fill="#c8402f" />
    </>),
  },
  "turkey-cappadocia": {
    sky: ["#ffc0a5", "#ffefd2"], sun: { x: 236, y: 180, r: 30, fill: "#fffaf0" },
    art: (<>
      <Hills y={312} height={50} width={360} fill="#d9a888" />{[[18, 214, 44], [70, 240, 38], [112, 196, 48], [172, 232, 40], [222, 206, 46], [-40, 236, 44], [274, 238, 40]].map(([x, t, w]) => <g key={x}><path d={`M${x} 336Q${x + w * 0.24} ${t + 40} ${x + w * 0.4} ${t}H${x + w * 0.6}Q${x + w * 0.8} ${t + 40} ${x + w} 336Z`} fill="#ecc9a0" /><path d={`M${x + w * 0.5} 336V${t}H${x + w * 0.6}Q${x + w * 0.8} ${t + 40} ${x + w} 336Z`} fill="#cda074" /><path d={`M${x + w * 0.26} ${t + 4}L${x + w * 0.5} ${t - 26}L${x + w * 0.76} ${t + 4}Z`} fill="#8a6654" /><path d={`M${x + w * 0.36} 318v-14a5 5 0 0 1 10 0v14Z`} fill="#6b4638" /></g>)}<Shore y={332} fill="#d9b27c" />
      {[[70, 92, 1, "#c8402f", "#f2c14e"], [160, 58, 1.3, "#2f7fa0", "#fff3da"], [240, 104, 0.8, "#8f4f94", "#f3a55f"], [-50, 80, 0.9, "#f2a03f", "#c8402f"], [350, 70, 1.1, "#3f8a6a", "#fff3da"]].map(([x, y, s, a, b]) => <g key={+x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-22 0A22 22 0 0 1 22 0Q20 18 6 32H-6Q-20 18 -22 0Z" fill={String(a)} /><path d="M-8 -20Q0 -24 8 -20Q11 8 3 32H-3Q-11 8 -8 -20Z" fill={String(b)} /><rect x={-5} y={37} width={10} height={8} fill="#6f4526" /></g>)}
    </>),
  },
  "turkey-coast": {
    sky: ["#8fd8ee", "#ffecce"], sun: { x: 60, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Peaks y={290} heights={[110, 140, 86]} width={190} fill="#8fa8b5" /><Hills y={300} height={40} width={300} fill="#6f9a68" /><Water y={294} fill="#14a0b0" ripple="#a9ecea" /><path d="M-900 420V300Q-100 290 70 310Q120 330 140 420Z" fill="#c9b088" /><path d="M10 320V268H78V320ZM4 270L44 246L84 270Z" fill="#f3e6cc" /><Columns x={16} y={276} w={7} h={44} count={4} step={16} fill="#c9b594" /><path d="M150 350Q210 368 280 340L264 364H166Z" fill="#8a4a28" /><path d="M192 352V262M240 346V276" stroke="#6b3a20" strokeWidth={3} /><path d="M196 266V340H232ZM188 274V344H160ZM244 280V336H268Z" fill="#fffaf0" /><Cypress x={110} y={330} h={86} fill="#3f6f50" /><Cypress x={-10} y={326} h={70} fill="#3f6f50" />
    </>),
  },
  "azores-lakes": {
    sky: ["#a5d3e6", "#fff0d8"], sun: { x: 236, y: 126, r: 24, fill: "#fffaf0" },
    art: (<>
      <path d="M-900 300L-300 210L-60 240L60 180L150 214L250 176L420 236L800 200L1200 290V420H-900Z" fill="#6f9f68" /><path d="M-900 330Q-200 246 150 262T1200 320V420H-900Z" fill="#558a50" /><path d="M10 304Q40 280 120 284Q150 296 140 312Q70 326 10 304Z" fill="#2f86b8" /><path d="M156 306Q176 284 240 286Q296 294 290 310Q220 328 156 306Z" fill="#3fa07c" /><path d="M136 292L160 292L166 318L132 318Z" fill="#e6dcc4" /><Hills y={350} height={24} width={320} fill="#7fb05f" /><Ground y={348} fill="#6fa352" />{Array.from({ length: 48 }, (_, i) => <g key={i}><circle cx={-890 + i * 44} cy={370 + (i % 3) * 10} r={13} fill={["#6f8ad6", "#8f9ce6", "#5f7ac9"][i % 3]} /><circle cx={-884 + i * 44} cy={366 + (i % 3) * 10} r={5} fill="#b5c0f3" /></g>)}
    </>),
  },
  "madeira-cliffs": {
    sky: ["#93d3f0", "#ffeacb"], sun: { x: 60, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Water y={302} fill="#1c86b0" ripple="#a5d9e8" /><path d="M80 380L120 220L170 140L230 110L320 130L1200 90V400Z" fill="#7a8a62" /><path d="M80 380L120 220L140 190L150 400ZM196 400L200 130L230 110L250 400Z" fill="#5f6f4c" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${160 - i * 10} ${232 + i * 26}Q300 ${216 + i * 26} 1200 ${200 + i * 28}V${212 + i * 28}Q300 ${228 + i * 26} ${158 - i * 10} ${244 + i * 26}Z`} fill={i % 2 ? "#a5c462" : "#8fb052"} />)}<Houses from={196} count={26} width={38} heights={[24, 30]} base={334} colors={["#fffaf0", "#f7dfa8"]} roof="#c8603c" /><Shore y={378} fill="#5a4c50" /><Boat x={44} y={342} hull="#f2c14e" sail="#fff" />{[210, 246, 282].map((x) => <path key={x} d={`M${x} 396V370q12 -20 22 -14q-6 6 -14 14l14 2l-14 4Z`} fill="#f0803f" stroke="#3f7a4a" strokeWidth={2} />)}
    </>),
  },
};
