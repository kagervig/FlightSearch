/** Landmark scenes for popular cities in east, southeast and south Asia. */

import { Arches, Blocks, Boat, Columns, Dome, Ground, Hills, Houses, Pagoda, Palm, Peaks, Pines, Shore, Tower, Trees, Water, Windows, type Scene } from "./sceneParts";

export const ASIA_CITIES: Record<string, Scene> = {
  HND: {
    sky: ["#ffc0c0", "#fff0dc"], sun: { x: 62, y: 130, r: 30, fill: "#f0705c" },
    art: (<>
      <path d="M-160 324Q60 260 150 158H196Q280 260 480 324Z" fill="#8a9cc8" /><path d="M150 158H196L222 194L204 188L190 204L174 188L158 204L144 188L124 188Z" fill="#fff" /><Blocks heights={[50, 74, 40, 88, 60]} width={34} fill="#b094b4" />
      <path d="M86 332Q116 240 121 96H129Q134 240 164 332H146Q140 296 125 296Q110 296 104 332Z" fill="#e0533a" /><path d="M125 96H129Q134 240 164 332H146Q140 296 125 296Z" fill="#b93d2a" /><path d="M108 206H142V218H108ZM115 146H135V154H115Z" fill="#fff6ea" /><path d="M123 96L125 48L127 96Z" fill="#b93d2a" /><path d="M110 262H140M104 280H146" stroke="#fff6ea" strokeWidth={3} />
      <Ground fill="#6f8f6a" /><Trees y={350} step={38} r={17} fill="#f3a5b8" trunk="#6b4640" />
    </>),
  },
  KIX: {
    sky: ["#f8c3cc", "#fff1dc"], sun: { x: 236, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      <Blocks heights={[60, 90, 50, 76]} width={44} base={300} fill="#d3b0bd" /><path d="M54 332L70 262H230L246 332Z" fill="#b9b3ae" /><path d="M160 332L156 262H230L246 332Z" fill="#96908e" />
      {[[74, 226, 36, 1], [92, 190, 34, 0.8], [108, 158, 30, 0.6]].map(([x, y, h]) => { const w = 300 - 2 * x; return <g key={y}><rect x={x} y={y} width={w} height={h} fill="#fffaf0" /><rect x={150} y={y} width={w / 2} height={h} fill="#dcd8d0" /><path d={`M${x - 20} ${y + 6}Q${x} ${y - 2} ${x + 10} ${y - 16}H${290 - x}Q${300 - x} ${y - 2} ${320 - x} ${y + 6}Z`} fill="#3f8a78" /><path d={`M136 ${y - 2}L150 ${y - 20}L164 ${y - 2}Z`} fill="#e2b84f" /></g>; })}
      <path d="M112 144L128 116H172L188 144Z" fill="#2f7062" /><path d="M126 116L120 106L132 110ZM174 116L180 106L168 110Z" fill="#e2b84f" /><Windows x={92} y={238} cols={11} rows={1} fill="#5a4a50" /><Windows x={106} y={202} cols={8} rows={1} fill="#5a4a50" /><Water y={330} fill="#5a94a8" ripple="#b5dbe0" /><Trees y={338} from={-880} count={24} step={38} r={17} fill="#f3a5b8" trunk="#6b4640" /><Trees y={338} from={254} count={24} step={38} r={17} fill="#f3a5b8" trunk="#6b4640" />
    </>),
  },
  CTS: {
    sky: ["#b0c4ea", "#f3e6f0"], sun: { x: 236, y: 140, r: 24, fill: "#fff" },
    art: (<>
      <Peaks y={316} heights={[120, 86, 140]} width={150} fill="#8fa5cc" snow="#fff" /><Pines y={322} step={30} heights={[46, 60, 38]} fill="#5f7f98" />
      <path d="M64 332V266H236V332Z" fill="#fffdf8" /><path d="M150 332V266H236V332Z" fill="#dbe0ea" /><path d="M54 268L72 236H228L246 268Z" fill="#c4503f" /><path d="M68 242L74 232H226L232 242Z" fill="#fff" /><Tower x={132} w={36} top={186} base={266} fill="#fffdf8" shade="#dbe0ea" /><path d="M126 188L150 146L174 188Z" fill="#c4503f" /><path d="M140 164L150 144L160 164Z" fill="#fff" /><circle cx={150} cy={212} r={12} fill="#f3e2b8" /><path d="M150 204V212L156 215" stroke="#4a3a40" strokeWidth={2.5} fill="none" />
      <Windows x={78} y={284} cols={5} rows={2} fill="#7f92b0" /><Windows x={174} y={284} cols={5} rows={2} fill="#7f92b0" /><Ground fill="#f4f6fb" /><Shore y={360} fill="#dfe6f3" /><circle cx={60} cy={90} r={3} fill="#fff" /><circle cx={110} cy={130} r={3} fill="#fff" /><circle cx={200} cy={80} r={3} fill="#fff" /><circle cx={260} cy={210} r={3} fill="#fff" /><circle cx={30} cy={190} r={3} fill="#fff" /><circle cx={150} cy={60} r={3} fill="#fff" />
    </>),
  },
  PEK: {
    sky: ["#a9cfe8", "#ffe2c2"], sun: { x: 236, y: 130, r: 28, fill: "#fffaf0" },
    art: (<>
      <Hills y={318} height={40} width={360} fill="#a3b59a" />
      {[[62, 262, 42], [82, 214, 36], [102, 170, 32]].map(([x, y, h]) => <g key={y}><rect x={x + 10} y={y} width={280 - 2 * x} height={h} fill="#b5402f" /><rect x={x + 10} y={y + 4} width={280 - 2 * x} height={7} fill="#2f7f80" /><path d={`M${x - 16} ${y + 2}Q${x + 14} ${y - 12} 150 ${y - 14}Q${286 - x} ${y - 12} ${316 - x} ${y + 2}Z`} fill="#33608c" /></g>)}
      <path d="M96 160Q140 142 150 104Q160 142 204 160Z" fill="#33608c" /><path d="M150 104Q160 142 204 160H168Z" fill="#234a72" /><circle cx={150} cy={100} r={8} fill="#e8bb48" /><Columns x={80} y={274} w={7} h={30} count={8} step={19} fill="#8c2c22" />
      <path d="M44 304H256V314H44ZM28 316H272V326H28ZM12 328H288V340H12Z" fill="#fbf4e6" /><path d="M150 304H256V314H150ZM150 316H272V326H150ZM150 328H288V340H150Z" fill="#dcd2c0" /><Ground y={338} fill="#7a9a62" /><path d="M136 304H164L180 420H120Z" fill="#efe4cf" />
    </>),
  },
  PVG: {
    sky: ["#d3bdf0", "#ffdcd0"], sun: { x: 60, y: 170, r: 28, fill: "#fff6ea" },
    art: (<>
      <Blocks heights={[70, 100, 56, 120, 84]} width={40} base={320} fill="#a898c8" /><path d="M196 320V130Q200 110 218 92Q234 110 236 130V320Z" fill="#6f8fc0" /><path d="M218 92Q234 110 236 130V320H218Z" fill="#4f6fa0" /><path d="M210 120V108H226V120Z" fill="#d3bdf0" /><path d="M248 320V150L262 126L276 150V320Z" fill="#8fa5d0" />
      <path d="M116 320L125 260H131L122 320ZM166 320L157 260H151L160 320Z" fill="#8f4a78" /><path d="M134 320V120H148V320Z" fill="#c46a94" /><path d="M141 320V120H148V320Z" fill="#9a4a74" /><path d="M139 120L141 52L143 120Z" fill="#9a4a74" />{[[250, 28], [166, 20], [114, 9]].map(([y, r]) => <g key={y}><circle cx={141} cy={y} r={r} fill="#e0709a" /><path d={`M141 ${y - r}A${r} ${r} 0 0 1 141 ${y + r}Q${141 + r * 0.8} ${y} 141 ${y - r}Z`} fill="#b54f7c" /></g>)}
      <Water y={318} fill="#4a5fa0" ripple="#b5b9e6" /><path d="M60 350H190L176 368H72Z" fill="#fff6ea" /><path d="M82 350V338H164V350Z" fill="#e0709a" />
    </>),
  },
  CAN: {
    sky: ["#ffc4b8", "#fff0d2"], sun: { x: 62, y: 160, r: 30, fill: "#fff8ea" },
    art: (<>
      <Hills y={318} height={50} width={360} fill="#c49aa4" /><Blocks heights={[64, 96, 48, 80]} width={42} base={322} fill="#a8809a" /><path d="M124 322Q152 220 130 122H176Q148 220 184 322Z" fill="#4f94a8" /><path d="M153 322V122H176Q148 220 184 322Z" fill="#35768c" />
      <path d="M124 322Q170 220 176 122M184 322Q138 220 130 122M136 322Q160 230 160 122M170 322Q146 230 146 122M128 142H176M134 168H170M139 196H165M141 224H166M137 254H170M130 288H178" stroke="#d3eef0" strokeWidth={2.5} fill="none" /><path d="M151 122L153 42L155 122Z" fill="#c8503f" /><Water y={320} fill="#3f8296" ripple="#a9d3da" /><Boat x={232} y={352} hull="#6b3a2a" sail="#c8503f" />
    </>),
  },
  SZX: {
    sky: ["#a5dcec", "#ffeccf"], sun: { x: 60, y: 140, r: 28, fill: "#fffce9" },
    art: (<>
      <Hills y={318} height={60} width={420} fill="#86b59a" /><Blocks heights={[90, 130, 70, 150, 108, 84]} width={34} base={322} fill="#8fb0c9" />
      <path d="M124 322V132L134 100L150 52L166 100L176 132V322Z" fill="#5f8fb5" /><path d="M150 322V52L166 100L176 132V322Z" fill="#406f96" /><path d="M136 322V104M164 322V104" stroke="#cfe6f0" strokeWidth={3} /><Tower x={196} w={36} top={176} base={322} fill="#e0a56a" shade="#b9804a" /><Tower x={72} w={34} top={190} base={322} fill="#4f7a8f" shade="#365f74" /><Windows x={78} y={204} cols={3} rows={6} fill="#ffe59a" />
      <Water y={320} fill="#2a93a5" ripple="#a5dfe0" /><Palm x={30} y={336} h={70} trunk="#7a5a3a" leaf="#2f7a5a" /><Palm x={264} y={338} h={82} trunk="#7a5a3a" leaf="#2f7a5a" />
    </>),
  },
  CTU: {
    sky: ["#bfe3d6", "#fdf2d4"], sun: { x: 236, y: 120, r: 26, fill: "#fffce9" },
    art: (<>
      <Hills y={318} height={64} width={380} fill="#9cc29a" />{[-60, -20, 18, 50, 244, 272, 306, 340].map((x, i) => <g key={x}><path d={`M${x} 340V${60 + (i % 3) * 26}h9V340Z`} fill={i % 2 ? "#5f9a52" : "#7fb064"} /><path d={`M${x - 1} 120h11v4h-11ZM${x - 1} 180h11v4h-11ZM${x - 1} 240h11v4h-11ZM${x - 1} 300h11v4h-11Z`} fill="#42783c" /><path d={`M${x + 8} 150q22 -20 34 -8q-16 14 -34 8ZM${x} 210q-22 -20 -34 -8q16 14 34 8Z`} fill="#42783c" /></g>)}
      <path d="M88 340Q80 250 150 246Q220 250 212 340Z" fill="#fffdf8" /><path d="M94 272Q150 236 206 272L200 300Q150 262 100 300Z" fill="#2a2a34" /><ellipse cx={104} cy={338} rx={26} ry={18} fill="#2a2a34" /><ellipse cx={196} cy={338} rx={26} ry={18} fill="#2a2a34" /><circle cx={106} cy={166} r={18} fill="#2a2a34" /><circle cx={194} cy={166} r={18} fill="#2a2a34" /><ellipse cx={150} cy={208} rx={58} ry={50} fill="#fffdf8" />
      <ellipse cx={126} cy={206} rx={12} ry={16} fill="#2a2a34" transform="rotate(24 126 206)" /><ellipse cx={174} cy={206} rx={12} ry={16} fill="#2a2a34" transform="rotate(-24 174 206)" /><circle cx={128} cy={204} r={4} fill="#fff" /><circle cx={172} cy={204} r={4} fill="#fff" /><path d="M142 224H158L150 233Z" fill="#2a2a34" /><path d="M150 233Q144 242 136 238M150 233Q156 242 164 238" stroke="#2a2a34" strokeWidth={2.5} fill="none" /><path d="M120 296L196 270" stroke="#7fb064" strokeWidth={8} /><Ground y={340} fill="#5f9a52" />
    </>),
  },
  XIY: {
    sky: ["#f8c79a", "#fff0cc"], sun: { x: 236, y: 150, r: 30, fill: "#fff8e2" },
    art: (<>
      <Hills y={318} height={40} width={340} fill="#cba07c" /><path d="M70 332V268H230V332Z" fill="#a8988a" /><path d="M150 332V268H230V332Z" fill="#877a70" /><Arches x={132} y={332} w={36} h={48} count={1} gap={0} fill="#4a3a3a" />
      {[[62, 228, 40], [78, 186, 32]].map(([x, y, h]) => <g key={y}><rect x={x + 14} y={y} width={272 - 2 * x} height={h} fill="#b5402f" /><Columns x={x + 18} y={y + 8} w={6} h={h - 8} count={7} step={(262 - 2 * x) / 6.4} fill="#7f2a22" /><path d={`M${x - 22} ${y + 6}Q${x + 4} ${y - 2} ${x + 20} ${y - 20}H${280 - x}Q${296 - x} ${y - 2} ${322 - x} ${y + 6}Z`} fill="#4a7a68" /></g>)}
      <path d="M92 168L150 118L208 168Z" fill="#4a7a68" /><path d="M150 118L208 168H150Z" fill="#355f50" /><circle cx={150} cy={114} r={7} fill="#e8bb48" /><path d="M-900 334V296H30V334ZM1200 334V296H270V334Z" fill="#b5a08a" /><Columns x={-898} y={288} w={10} h={9} count={52} step={18} fill="#b5a08a" /><Columns x={274} y={288} w={10} h={9} count={51} step={18} fill="#b5a08a" /><Ground fill="#c9a87c" />
    </>),
  },
  HGH: {
    sky: ["#c9dff0", "#ffe9da"], sun: { x: 62, y: 150, r: 28, fill: "#fff8ee" },
    art: (<>
      <Hills y={306} height={92} width={460} fill="#a5bfc4" /><Hills y={308} height={50} width={340} fill="#7fa594" /><Pagoda x={196} base={274} tiers={5} w={74} tier={26} wall="#d99a5c" roof="#6b4038" spire={30} /><Trees y={300} step={34} r={16} fill="#5f8f6c" trunk="#5a4030" />
      <Water y={300} fill="#6fa9b8" ripple="#c9e6ea" /><path d="M-10 322Q56 268 122 322V330H100A34 26 0 0 0 32 330H-10Z" fill="#e6ddd0" /><path d="M168 350Q206 368 250 346L238 364H184Z" fill="#6b4038" /><path d="M186 350V332Q206 320 226 332V350Z" fill="#b5604a" /><g fill="#4f9470"><ellipse cx={60} cy={378} rx={26} ry={7} /><ellipse cx={108} cy={390} rx={22} ry={6} /></g><path d="M52 374Q56 352 66 350Q76 360 74 374Z" fill="#f09ab0" />
    </>),
  },
  CKG: {
    sky: ["#7f7fbe", "#ffc09c"], sun: { x: 34, y: 120, r: 24, fill: "#fff0d8" },
    art: (<>
      <Hills y={318} height={80} width={420} fill="#8a86b5" /><Blocks heights={[110, 84, 130, 96]} width={38} base={320} fill="#7673a8" />
      {[[118, 62], [160, 62]].map(([x, top]) => <g key={x}><path d={`M${x} 270Q${x - 6} 160 ${x + 6} ${top + 6}Q${x + 14} ${top - 6} ${x + 22} ${top + 6}Q${x + 34} 160 ${x + 26} 270Z`} fill="#a9c0e0" /><path d={`M${x + 14} 270V${top}Q${x + 20} ${top} ${x + 22} ${top + 6}Q${x + 34} 160 ${x + 26} 270Z`} fill="#7f9bc6" /></g>)}
      {[60, 96, 139, 182, 218].map((x) => <g key={x}><path d={`M${x} 270Q${x - 7} 190 ${x + 4} 124H${x + 24}Q${x + 33} 190 ${x + 26} 270Z`} fill="#d3e2f2" /><path d={`M${x + 14} 270V124H${x + 24}Q${x + 33} 190 ${x + 26} 270Z`} fill="#a3bbdc" /><path d={`M${x} 146h27M${x - 2} 164h31M${x - 2} 182h32M${x - 1} 200h30`} stroke="#8099c4" strokeWidth={2} /></g>)}
      <path d="M78 110H226Q240 110 240 119Q240 128 226 128H78Q64 128 64 119Q64 110 78 110Z" fill="#fff6e0" /><path d="M78 119H226Q240 119 240 119Q240 128 226 128H78Q64 128 64 119Z" fill="#e6b45a" /><path d="M84 110V128M102 110V128M120 110V128M138 110V128M156 110V128M174 110V128M192 110V128M210 110V128M228 110V128" stroke="#a98a5c" strokeWidth={2} />
      <path d="M-900 262Q-200 250 20 244Q150 206 290 240Q600 250 1200 262V330H-900Z" fill="#4f6b52" />
      {[{ y: 250, houses: [[96, 48], [150, 60]] }, { y: 276, houses: [[56, 52], [112, 66], [182, 58]] }, { y: 302, houses: [[24, 60], [88, 48], [140, 70], [214, 56]] }, { y: 330, houses: [[-8, 56], [52, 70], [126, 58], [188, 52], [244, 62]] }].map(({ y, houses }) => houses.map(([x, w]) => (
        <g key={`${x}-${y}`}><rect x={x} y={y - 22} width={w} height={24} fill="#b5562c" /><rect x={x + 5} y={y - 14} width={w - 10} height={10} fill="#ffd36a" /><path d={Array.from({ length: Math.floor(w / 10) }, (_, i) => `M${x + 9 + i * 10} ${y - 22}V${y + 2}`).join("")} stroke="#6b2f22" strokeWidth={2.5} />
          <path d={`M${x - 8} ${y - 25}Q${x + 4} ${y - 22} ${x + 11} ${y - 36}H${x + w - 11}Q${x + w - 4} ${y - 22} ${x + w + 8} ${y - 25}L${x + w + 2} ${y - 18}H${x - 2}Z`} fill="#3f2a3c" /></g>
      )))}
      <Water y={330} fill="#4a4a78" ripple="#f5b45a" />
      <g transform="translate(222 372)"><path d="M-40 0H44L34 13H-32Z" fill="#3f2a3c" /><path d="M-30 0V-11H32V0ZM-20 -12V-21H22V-12Z" fill="#ffd98a" /><path d="M-34 -10H36V-13H-34ZM-24 -20H26V-24H-24Z" fill="#c8402f" /></g>
    </>),
  },
  HRB: {
    sky: ["#a5bfec", "#f0e6f5"], sun: { x: 60, y: 130, r: 24, fill: "#fff" },
    art: (<>
      <Blocks heights={[44, 60, 50]} width={50} fill="#b5bfda" /><path d="M52 332V256H248V332Z" fill="#a84a38" /><path d="M150 332V256H248V332Z" fill="#863828" /><path d="M104 256V208H196V256Z" fill="#b8573f" /><path d="M150 256V208H196V256Z" fill="#8f3f2d" />
      <Dome x={150} y={210} r={50} h={78} fill="#4f8f78" shade="#38705c" finial={0} /><path d="M150 134V108M142 117H158" stroke="#e2b84f" strokeWidth={5} /><Tower x={58} w={30} top={222} base={256} fill="#b8573f" shade="#8f3f2d" cap="spire" capHeight={54} capFill="#4f8f78" /><Tower x={212} w={30} top={222} base={256} fill="#b8573f" shade="#8f3f2d" cap="spire" capHeight={54} capFill="#38705c" /><Arches x={114} y={250} w={10} h={32} count={5} gap={6} fill="#4f2420" /><Arches x={66} y={332} w={18} h={50} count={6} gap={12} fill="#4f2420" />
      <Ground fill="#f2f5fc" /><Shore y={358} fill="#dce4f3" /><path d="M22 352V318L36 300L50 318V352ZM248 356V312L264 292L280 312V356Z" fill="#a9dcf0" /><path d="M36 300L50 318V352H36ZM264 292L280 312V356H264Z" fill="#7fc0e0" />
    </>),
  },
  TAO: {
    sky: ["#9ad8ee", "#fff0d6"], sun: { x: 236, y: 140, r: 28, fill: "#fffce9" },
    art: (<>
      <Hills y={312} height={64} width={420} fill="#8fb58c" /><Houses width={38} heights={[44, 60, 50]} base={318} colors={["#fbe6b8", "#fff5e2", "#f3d096"]} roof="#d0563a" /><Water y={316} fill="#2a93b5" ripple="#9edbe2" />
      <path d="M-900 330H176V346H-900Z" fill="#c9b8a0" /><Arches x={-890} y={352} w={26} h={16} count={34} gap={6} fill="#2a93b5" /><path d="M108 346V278H212V346Z" fill="#fff0d2" /><path d="M160 346V278H212V346Z" fill="#dcc49c" /><path d="M94 282Q116 272 126 250H194Q204 272 226 282Z" fill="#d9902c" /><path d="M128 250V228H192V250Z" fill="#fff0d2" /><path d="M116 232Q140 220 160 186Q180 220 204 232Z" fill="#d9902c" /><path d="M160 186Q180 220 204 232H172Z" fill="#b57218" /><Columns x={116} y={288} w={7} h={58} count={6} step={17} fill="#b5402f" /><path d="M98 344H222V356H98Z" fill="#a8987f" />
    </>),
  },
  LXA: {
    sky: ["#6fb5ec", "#e6f1f5"], sun: { x: 60, y: 110, r: 24, fill: "#fffdf0" },
    art: (<>
      <Peaks y={312} heights={[170, 130, 196, 144]} width={140} fill="#93a5c4" snow="#fff" /><path d="M-60 332Q40 262 90 254H214Q266 264 360 332Z" fill="#b59a76" />
      <path d="M36 306L44 220H104V306ZM196 306V214H258L268 306Z" fill="#fffdf6" /><path d="M228 214H258L268 306H228Z" fill="#dcdcdc" /><path d="M92 306L98 176H204L210 306Z" fill="#a33a30" /><path d="M150 306V176H204L210 306Z" fill="#7f2a24" /><path d="M94 176H208V166H94ZM40 220H104V213H40ZM196 214H262V207H196Z" fill="#6b2a24" /><path d="M116 166V152H138V166ZM160 166V152H186V166ZM112 152L127 142L142 152ZM156 152L173 140L190 152Z" fill="#e8bb48" />
      <Windows x={52} y={234} cols={4} rows={4} fill="#5a3a34" /><Windows x={108} y={190} cols={9} rows={3} fill="#f3dcb4" /><Windows x={210} y={228} cols={4} rows={4} fill="#5a3a34" /><path d="M36 306L120 286L200 306L268 284L272 332H28Z" fill="#fffdf6" /><path d="M36 312L120 292L200 312L268 290" stroke="#c9c4b8" strokeWidth={3} fill="none" /><Ground fill="#7f9a5c" />
    </>),
  },
  TPE: {
    sky: ["#f5c4d0", "#fff0d6"], sun: { x: 60, y: 150, r: 28, fill: "#fff8ee" },
    art: (<>
      <Hills y={318} height={70} width={400} fill="#94b09a" /><Blocks heights={[60, 86, 50, 74]} width={40} fill="#b59bb0" /><path d="M118 332L128 276H172L182 332Z" fill="#4f9a94" /><path d="M150 332V276H172L182 332Z" fill="#357a76" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <g key={i}><path d={`M130 ${276 - i * 21}L124 ${255 - i * 21}H176L170 ${276 - i * 21}Z`} fill="#5fada5" /><path d={`M150 ${276 - i * 21}V${255 - i * 21}H176L170 ${276 - i * 21}Z`} fill="#3f8782" /><path d={`M122 ${257 - i * 21}h56v-3h-56Z`} fill="#cfeae2" /></g>)}<path d="M136 108V90H164V108ZM142 90V74H158V90Z" fill="#3f8782" /><path d="M148 74L150 34L152 74Z" fill="#357a76" /><Ground fill="#6f9a62" /><Trees y={350} step={44} r={15} fill="#4f7f4c" trunk="#5a4030" />
    </>),
  },
  MFM: {
    sky: ["#b9d9ee", "#ffe6c8"], sun: { x: 236, y: 140, r: 28, fill: "#fffaf0" },
    art: (<>
      <Houses width={40} heights={[70, 84, 62]} colors={["#f3d07a", "#ee9f8c", "#a9cdb8", "#fbe6b8"]} roof="#a8563f" />
      <path d="M70 312V182H230V312Z" fill="#d9c0a0" /><path d="M150 312V182H230V312Z" fill="#b89c7c" /><path d="M98 182V144H202V182ZM98 182L70 182L98 158ZM202 182H230L202 158Z" fill="#d9c0a0" /><path d="M150 182V144H202V158L230 182Z" fill="#b89c7c" /><path d="M92 144L150 108L208 144Z" fill="#c9ae8c" /><path d="M150 108V88M143 95H157" stroke="#8a6f58" strokeWidth={4} /><path d="M66 180H234V187H66ZM66 238H234V245H66Z" fill="#94795f" />
      <Columns x={76} y={190} w={6} h={46} count={9} step={17.6} fill="#94795f" /><Columns x={76} y={248} w={6} h={64} count={9} step={17.6} fill="#94795f" /><Arches x={140} y={232} w={20} h={36} count={1} gap={0} fill="#a9d3ea" /><Arches x={138} y={312} w={24} h={52} count={1} gap={0} fill="#a9d3ea" /><Arches x={92} y={306} w={18} h={42} count={1} gap={0} fill="#a9d3ea" /><Arches x={190} y={306} w={18} h={42} count={1} gap={0} fill="#a9d3ea" /><Arches x={112} y={228} w={12} h={28} count={1} gap={0} fill="#a9d3ea" /><Arches x={176} y={228} w={12} h={28} count={1} gap={0} fill="#a9d3ea" />
      <Ground y={330} fill="#94a878" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${66 - i * 9} ${312 + i * 16}H${234 + i * 9}v17H${66 - i * 9}Z`} fill={i % 2 ? "#cdbba2" : "#e3d4bd"} />)}
    </>),
  },
  PUS: {
    sky: ["#9fd9ee", "#ffecd4"], sun: { x: 60, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Tower x={196} w={24} top={90} base={322} fill="#b5c4d6" shade="#8c9fb8" /><Tower x={224} w={26} top={116} base={322} fill="#a5b5cc" shade="#7f93b0" /><Tower x={254} w={24} top={100} base={322} fill="#b5c4d6" shade="#8c9fb8" /><path d="M-200 324Q0 200 120 216Q200 230 250 324Z" fill="#7fae8c" />
      {[["#ee8a86", 0], ["#7fc4c9", 1], ["#f7d380", 2], ["#b59ad0", 3], ["#fff3e2", 4], ["#8fc79a", 5]].map(([c, i]) => [0, 1, 2, 3].map((r) => { const x = 8 + ((+i * 37 + r * 20) % 200); const y = 236 + r * 24; return <g key={`${i}-${r}`}><rect x={x} y={y} width={27} height={24} fill={String(c)} /><path d={`M${x - 2} ${y}h31v-5h-31Z`} fill="#6f5a78" /><path d={`M${x + 5} ${y + 7}h6v8h-6ZM${x + 16} ${y + 7}h6v8h-6Z`} fill="#4a5f7a" /></g>; }))}
      <Water y={324} fill="#1f88b0" ripple="#9cd6e2" /><path d="M-900 306H1200" stroke="#fff" strokeWidth={0} /><Shore y={376} fill="#f7e3b4" /><Boat x={216} y={350} hull="#c8402f" sail="#fff" />
    </>),
  },
  SIN: {
    sky: ["#a5d3f0", "#ffe3d3"], sun: { x: 238, y: 120, r: 26, fill: "#fffaf0" },
    art: (<>
      <Blocks heights={[80, 116, 64, 100]} width={40} base={320} fill="#a9b9d0" />{[60, 126, 192].map((x) => <g key={x}><path d={`M${x} 320L${x + 9} 176H${x + 26}L${x + 22} 320Z`} fill="#e9eef3" /><path d={`M${x + 22} 320L${x + 20} 176H${x + 34}L${x + 46} 320Z`} fill="#9fb0c6" /><path d={[0, 1, 2, 3, 4, 5, 6].map((r) => `M${x + 4} ${194 + r * 18}h40v2h-40Z`).join("")} fill="#7f93ad" /></g>)}
      <path d="M44 160Q150 172 262 154Q276 152 274 160Q262 178 236 178H64Q44 176 44 160Z" fill="#5f7292" /><path d="M60 160q8 -14 16 0ZM88 163q8 -14 16 0ZM196 162q8 -14 16 0ZM224 160q8 -14 16 0Z" fill="#4f9a62" /><Water y={318} fill="#2f8fa8" ripple="#a9dfe2" />
      <path d="M96 352Q84 322 74 310Q98 316 108 334Q106 312 114 300Q124 312 122 334Q132 316 156 310Q146 322 134 352Z" fill="#fff5f0" /><path d="M114 300Q124 312 122 334Q132 316 156 310Q146 322 134 352H115Z" fill="#dccfd6" />{[[212, 300], [244, 312], [276, 296]].map(([x, y]) => <path key={x} d={`M${x - 3} 336L${x - 2} ${y}L${x - 18} ${y - 14}H${x + 18}L${x + 2} ${y}L${x + 3} 336Z`} fill="#8a5a94" />)}
    </>),
  },
  KUL: {
    sky: ["#c4c9f2", "#ffe0cc"], sun: { x: 150, y: 128, r: 30, fill: "#fff8ea" },
    art: (<>
      <Blocks heights={[70, 106, 56, 90]} width={40} fill="#b0a9cc" />{[[78, "#dfe6ee", "#9fb0c6"], [174, "#cfd8e4", "#8a9cb6"]].map(([x, a, c]) => { const X = +x; return <g key={X}><path d={`M${X} 332V200H${X + 4}V160H${X + 9}V130H${X + 14}V108H${X + 18}L${X + 24} 48L${X + 30} 108H${X + 34}V130H${X + 39}V160H${X + 44}V200H${X + 48}V332Z`} fill={String(a)} /><path d={`M${X + 24} 332V48L${X + 30} 108H${X + 34}V130H${X + 39}V160H${X + 44}V200H${X + 48}V332Z`} fill={String(c)} /><path d={[0, 1, 2, 3, 4, 5, 6, 7, 8].map((r) => `M${X + 3} ${206 + r * 14}h42v3h-42Z`).join("")} fill="#6f82a0" /></g>; })}
      <path d="M126 232H174V244H126Z" fill="#6f82a0" /><path d="M150 244L128 282M150 244L172 282" stroke="#6f82a0" strokeWidth={4} /><Ground fill="#5f9a62" /><Trees y={348} step={36} r={16} fill="#3f7a4c" trunk="#5a4030" /><Palm x={30} y={350} h={74} trunk="#6f4a34" leaf="#2f6b44" /><Palm x={266} y={350} h={66} trunk="#6f4a34" leaf="#2f6b44" />
    </>),
  },
  PEN: {
    sky: ["#a0dcec", "#ffe9cc"], sun: { x: 60, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Hills y={316} height={96} width={440} fill="#6fa57c" /><Pagoda x={170} base={312} tiers={7} w={86} tier={22} wall="#fff3da" roof="#d9902c" spire={34} /><path d="M80 312V270H136V312Z" fill="#fff3da" /><path d="M68 274Q86 266 92 252H124Q130 266 148 274Z" fill="#c8503f" />
      <Houses width={36} heights={[32, 40]} base={338} colors={["#7fc0c4", "#f7d07a", "#ee9486", "#fbecd0"]} roof="#a8563f" /><Ground y={336} fill="#b9a088" /><path d="M96 374a11 11 0 1 0 22 0a11 11 0 1 0 -22 0M176 374a13 13 0 1 0 26 0a13 13 0 1 0 -26 0" stroke="#3a3440" strokeWidth={3} fill="none" /><path d="M107 372L128 356H188V372M140 356V336H184L194 356" stroke="#c8402f" strokeWidth={5} fill="none" /><path d="M136 334Q160 318 190 336Z" fill="#2f7a80" />
    </>),
  },
  HAN: {
    sky: ["#c9e3d9", "#ffeed0"], sun: { x: 60, y: 140, r: 28, fill: "#fff8e6" },
    art: (<>
      <Blocks heights={[44, 60, 38]} width={52} base={292} fill="#bccfc0" /><Trees y={300} step={38} r={24} fill="#7fa878" trunk="#5a4030" /><Water y={296} fill="#5f9a86" ripple="#b5dcc8" />
      <path d="M84 340Q92 322 150 320Q208 322 216 340Q150 356 84 340Z" fill="#6f9a52" /><path d="M106 326V278H194V326ZM118 266V238H182V266ZM132 226V204H168V226Z" fill="#dcd0b4" /><path d="M150 326V278H194V326ZM150 266V238H182V266ZM150 226V204H168V226Z" fill="#b5a686" /><path d="M94 280L110 264H190L206 280ZM108 240L122 226H178L192 240ZM120 206L150 182L180 206Z" fill="#8a7a62" />
      <Arches x={114} y={322} w={14} h={32} count={4} gap={6} fill="#5a4c40" /><Arches x={126} y={264} w={10} h={20} count={3} gap={9} fill="#5a4c40" /><Arches x={143} y={224} w={14} h={16} count={1} gap={0} fill="#5a4c40" /><path d="M-60 300Q10 210 66 176Q40 250 50 300ZM40 190Q50 240 36 262M62 178Q66 214 58 240" fill="#4f8250" stroke="#4f8250" strokeWidth={4} />
      <path d="M96 344H204V384H96Z" fill="#dcd0b4" opacity={0.2} /><path d="M212 372Q236 388 268 368L258 382H222Z" fill="#6b4030" />
    </>),
  },
  SGN: {
    sky: ["#ffc6a8", "#fff0d0"], sun: { x: 236, y: 140, r: 30, fill: "#fffaf0" },
    art: (<>
      <Blocks heights={[80, 120, 64, 146]} width={42} fill="#d3a59a" /><path d="M116 332V214L150 184L184 214V332Z" fill="#c4603f" /><path d="M150 184L184 214V332H150Z" fill="#9c482d" /><Tower x={78} w={38} top={176} fill="#cf6d49" shade="#a55034" cap="spire" capHeight={80} capFill="#7f8c98" /><Tower x={184} w={38} top={176} fill="#cf6d49" shade="#a55034" cap="spire" capHeight={80} capFill="#667482" />
      <circle cx={150} cy={234} r={12} fill="#fbe6c6" /><Arches x={86} y={222} w={8} h={34} count={2} gap={6} fill="#5f2c20" /><Arches x={192} y={222} w={8} h={34} count={2} gap={6} fill="#5f2c20" /><Arches x={138} y={332} w={24} h={54} count={1} gap={0} fill="#5f2c20" /><Arches x={90} y={332} w={16} h={44} count={1} gap={0} fill="#5f2c20" /><Arches x={194} y={332} w={16} h={44} count={1} gap={0} fill="#5f2c20" /><path d="M76 252H224V258H76Z" fill="#fbe6c6" />
      <Ground fill="#6f9a58" /><Palm x={38} y={350} h={118} trunk="#6f4a34" leaf="#2f7048" /><Palm x={264} y={352} h={104} trunk="#6f4a34" leaf="#2f7048" />
    </>),
  },
  DAD: {
    sky: ["#a5c9f0", "#ffe3cb"], sun: { x: 62, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      <Hills y={314} height={80} width={420} fill="#8aa5b8" /><Blocks heights={[40, 64, 50, 78]} width={40} base={320} fill="#a5b0c8" /><path d="M-900 286H1200V296H-900Z" fill="#f7f2e8" />
      <path d="M-60 286Q-10 180 48 246Q100 306 146 222Q186 150 236 210" stroke="#eda52c" strokeWidth={16} fill="none" strokeLinecap="round" /><path d="M-56 280Q-10 172 50 240Q100 298 142 216Q184 142 236 202" stroke="#c87f18" strokeWidth={4} fill="none" /><path d="M222 196L238 176L262 172L252 184L284 194L280 206L262 206L276 214L254 226L232 226Z" fill="#eda52c" /><circle cx={250} cy={194} r={4} fill="#5a2f18" /><path d="M238 176L232 158L248 172Z" fill="#c87f18" />
      <path d="M20 296V330M108 296V330M196 296V330M280 296V330" stroke="#cfc8bc" strokeWidth={10} /><Water y={318} fill="#2a7fa5" ripple="#9ccfe0" /><path d="M60 352Q100 368 146 348L134 366H74Z" fill="#c8402f" />
    </>),
  },
  MNL: {
    sky: ["#ffb8a0", "#ffecc4"], sun: { x: 226, y: 226, r: 42, fill: "#fff6d8" },
    art: (<>
      <Blocks heights={[90, 130, 70, 112, 150, 84]} width={36} base={300} fill="#c98a94" /><Ground y={298} fill="#8f7a58" /><path d="M46 330V212H70V238H90V330Z" fill="#dcbf98" /><path d="M46 330V262H210V330Z" fill="#ecd3ac" /><path d="M120 330V262H210V330Z" fill="#cdae82" /><path d="M66 262V228H190V262ZM82 228L128 200L174 228Z" fill="#ecd3ac" /><path d="M128 262V200L174 228H190V262Z" fill="#cdae82" /><Dome x={196} y={262} r={24} h={34} fill="#a8563f" shade="#86402e" /><Tower x={42} w={30} top={196} base={330} fill="#ecd3ac" shade="#cdae82" cap="dome" capHeight={20} capFill="#a8563f" /><Arches x={82} y={330} w={18} h={46} count={4} gap={13} fill="#6f4a38" /><circle cx={128} cy={242} r={10} fill="#6f4a38" />
      <path d="M-900 360V328H1200V360Z" fill="#9a8670" /><Ground y={354} fill="#5f8f56" /><path d="M150 380V356H262L276 370V380Z" fill="#c8402f" /><path d="M160 362h18v8h-18ZM184 362h18v8h-18ZM208 362h18v8h-18ZM232 362h18v8h-18Z" fill="#fff3da" /><path d="M150 372H276v4H150Z" fill="#f2c14e" /><circle cx={174} cy={382} r={8} fill="#2a2a34" /><circle cx={250} cy={382} r={8} fill="#2a2a34" /><Palm x={26} y={366} h={130} trunk="#7a4a2a" leaf="#2f7048" />
    </>),
  },
  CGK: {
    sky: ["#a9d9ec", "#ffe9c4"], sun: { x: 60, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Blocks heights={[96, 140, 76, 124, 106]} width={42} fill="#a5b9c9" /><Trees y={330} step={34} r={20} fill="#7fae78" trunk="#5a4030" /><path d="M142 312L146 112H154L158 312Z" fill="#fffdf6" /><path d="M150 112H154L158 312H150Z" fill="#d3d6da" /><path d="M130 112H170L164 98H136Z" fill="#fffdf6" /><path d="M140 98Q136 80 150 60Q166 82 160 98Z" fill="#eda52c" /><path d="M150 60Q166 82 160 98H152Z" fill="#c87f18" />
      <path d="M72 262H228L200 290H100Z" fill="#fffdf6" /><path d="M150 262H228L200 290H150Z" fill="#d3d6da" /><path d="M116 290H184V332H116Z" fill="#c4c8ce" /><Ground fill="#5f9a56" /><path d="M126 332H174L214 440H86Z" fill="#e3d6bd" />
    </>),
  },
  CNX: {
    sky: ["#ffcf9c", "#fff2d4"], sun: { x: 236, y: 140, r: 30, fill: "#fffaf0" },
    art: (<>
      <Hills y={316} height={96} width={440} fill="#9fae8c" /><Hills y={320} height={44} width={300} fill="#6f9470" /><path d="M66 332V310H234V332ZM86 310V290H214V310Z" fill="#fff8e6" /><path d="M102 290L108 262H192L198 290Z" fill="#e8b23a" /><path d="M150 290V262H192L198 290Z" fill="#c48c1c" /><path d="M112 262Q110 214 134 206H166Q190 214 188 262Z" fill="#f0bd48" /><path d="M150 262V206H166Q190 214 188 262Z" fill="#cf9724" /><path d="M136 206L146 136L150 84L154 136L164 206Z" fill="#e8b23a" /><path d="M150 84L154 136L164 206H150Z" fill="#c48c1c" />
      {[30, 252].map((x) => <g key={x}><path d={`M${x + 6} 332V214h4V332Z`} fill="#8a5a2a" /><path d={`M${x - 10} 214Q${x + 8} 208 ${x + 8} 178Q${x + 8} 208 ${x + 26} 214Z`} fill="#e8b23a" /><path d={`M${x - 8} 232Q${x + 8} 226 ${x + 24} 232L${x + 18} 222H${x - 2}Z`} fill="#c8402f" /></g>)}<Ground fill="#7a9a54" /><path d="M-900 354H1200v5H-900Z" fill="#c4a068" />
    </>),
  },
  HKT: {
    sky: ["#8fdcec", "#fff0cf"], sun: { x: 60, y: 140, r: 28, fill: "#fffce9" },
    art: (<>
      <path d="M-60 300Q-50 232 -14 222Q28 226 40 300ZM232 300Q236 214 274 202Q326 210 340 300Z" fill="#7fae9c" /><Ground y={292} fill="#17a5a8" /><path d="M128 316L120 236Q104 206 118 178Q126 134 154 120Q186 126 194 170Q212 204 196 238L180 316Z" fill="#c9b094" /><path d="M154 120Q186 126 194 170Q212 204 196 238L180 316H156Q172 220 154 120Z" fill="#a08a72" /><path d="M118 178Q104 150 136 126Q160 104 184 128Q206 150 194 172Q176 156 162 172Q146 150 134 176Z" fill="#4f9458" /><path d="M150 196Q160 188 168 200Q162 214 152 208Z" fill="#7a9a54" />
      <path d="M22 356Q30 344 14 326Q60 356 158 352L236 344L214 370H52Z" fill="#7a4526" /><path d="M86 350V322H168V348" stroke="#7a4526" strokeWidth={3} fill="none" /><path d="M78 322Q126 306 176 322Z" fill="#e0533a" /><path d="M14 326l-6 12M18 330l-4 14" stroke="#e8488a" strokeWidth={4} /><Shore y={384} fill="#fbe8bc" />
    </>),
  },
  REP: {
    sky: ["#ffb89a", "#ffeec8"], sun: { x: 150, y: 190, r: 48, fill: "#fff4d4" },
    art: (<>
      <Trees y={312} step={40} r={24} fill="#8f8a5c" trunk="#5a4030" /><path d="M-20 318V292H320V318Z" fill="#8a6a68" /><path d="M46 292V272H254V292Z" fill="#7a5a5c" />
      {[[150, 122, 40], [92, 176, 30], [208, 176, 30], [40, 214, 24], [260, 214, 24]].map(([x, t, w]) => <g key={x}><path d={`M${x - w * 0.6} 292V${t + w * 1.7}Q${x - w * 0.55} ${t + w * 0.6} ${x} ${t}Q${x + w * 0.55} ${t + w * 0.6} ${x + w * 0.6} ${t + w * 1.7}V292Z`} fill="#8a6a68" /><path d={`M${x} ${t}Q${x + w * 0.55} ${t + w * 0.6} ${x + w * 0.6} ${t + w * 1.7}V292H${x}Z`} fill="#654a50" /><path d={[0.7, 1.1, 1.5].map((k) => `M${x - w * 0.55} ${t + w * k}h${w * 1.1}v3h${-w * 1.1}Z`).join("")} fill="#54404a" /></g>)}
      <Arches x={-16} y={318} w={9} h={18} count={28} gap={3} fill="#4a3640" /><Water y={316} fill="#c98a7a" ripple="#ffe0bd" /><path d="M130 318H170L184 420H116Z" fill="#8a6a68" /><Palm x={22} y={330} h={100} trunk="#4a3640" leaf="#3f5a40" /><Palm x={276} y={330} h={84} trunk="#4a3640" leaf="#3f5a40" />
    </>),
  },
  DEL: {
    sky: ["#ffcfa0", "#fff0d0"], sun: { x: 236, y: 150, r: 32, fill: "#fff8e2" },
    art: (<>
      <Trees y={332} step={46} r={24} fill="#a3ae78" trunk="#6b4a34" /><path d="M78 332V150H222V332H186V236A36 36 0 0 0 114 236V332Z" fill="#e2b27c" /><path d="M150 200V150H222V332H186V236A36 36 0 0 0 150 200Z" fill="#c08c56" /><path d="M70 150V138H230V150ZM84 138V122H216V138ZM100 122V112H200V122Z" fill="#e2b27c" /><path d="M150 150V112H200V122H216V138H230V150Z" fill="#c08c56" /><path d="M78 176H222V182H78Z" fill="#a8713f" /><path d="M86 200H106V214H86ZM194 200H214V214H194Z" fill="#a8713f" /><Arches x={86} y={318} w={18} h={64} count={1} gap={0} fill="#8a5a34" /><Arches x={196} y={318} w={18} h={64} count={1} gap={0} fill="#8a5a34" />
      <Ground fill="#7f9a58" /><path d="M118 332H182L226 440H74Z" fill="#ecd2a8" />
    </>),
  },
  BOM: {
    sky: ["#f8b8a8", "#ffeecb"], sun: { x: 60, y: 160, r: 32, fill: "#fff6de" },
    art: (<>
      <Blocks heights={[60, 96, 48, 80]} width={42} base={320} fill="#d8a8a0" /><path d="M50 324V200H250V324Z" fill="#e6b878" /><path d="M150 324V200H250V324Z" fill="#c4924f" /><path d="M44 200V188H256V200Z" fill="#a8743a" /><path d="M108 324V232A42 42 0 0 1 192 232V324Z" fill="#fbdcb8" /><path d="M58 324V262A18 18 0 0 1 94 262V324ZM206 324V262A18 18 0 0 1 242 262V324Z" fill="#8a5a38" /><Windows x={60} y={212} cols={4} rows={1} fill="#8a5a38" /><Windows x={204} y={212} cols={4} rows={1} fill="#8a5a38" />
      {[52, 104, 178, 230].map((x) => <Tower key={x} x={x} w={18} top={158} base={190} fill="#e6b878" shade="#c4924f" cap="onion" capHeight={26} capFill="#a8743a" />)}<path d="M122 188Q124 160 150 156Q176 160 178 188Z" fill="#d3a262" /><Water y={322} fill="#3f86a0" ripple="#a9d3da" /><path d="M176 354H262L250 370H188Z" fill="#fff6ea" /><path d="M176 354H262V359H176Z" fill="#2f7a80" /><path d="M192 354V342H244V354Z" fill="#c8503f" />
    </>),
  },
  CCU: {
    sky: ["#c9d3ec", "#ffe3c4"], sun: { x: 236, y: 130, r: 28, fill: "#fff8ea" },
    art: (<>
      <Blocks heights={[40, 58, 48, 66]} width={44} base={322} fill="#c4b3b8" /><g stroke="#6f7f94" fill="none"><path d="M-900 278H1200" strokeWidth={10} /><path d="M66 326V122M234 326V122" strokeWidth={16} /><path d="M-90 276L66 128Q150 256 234 128L390 276" strokeWidth={8} /><path d="M-54 276V244L-20 276V212L14 276V178L48 276V146L82 276V160L106 276V188L130 276V206H170L170 276L194 188V276L218 160V276L252 146V276L286 178V276L320 212V276L354 244V276" strokeWidth={2.5} /><path d="M58 150H74M58 176H74M58 202H74M226 150H242M226 176H242M226 202H242" strokeWidth={5} /></g>
      <Water y={320} fill="#8a8f7a" ripple="#d3d3b8" /><path d="M96 352Q144 374 200 346L186 368H112Z" fill="#5a3a28" /><path d="M120 354Q146 324 178 350Z" fill="#c9934c" />
    </>),
  },
  MAA: {
    sky: ["#a5dcee", "#ffecc4"], sun: { x: 60, y: 140, r: 30, fill: "#fffce9" },
    art: (<>
      <path d="M88 332L112 128H188L212 332Z" fill="#e8a24c" /><path d="M150 332V128H188L212 332Z" fill="#c47c30" />{[0, 1, 2, 3, 4, 5].map((i) => { const y = 300 - i * 32; const h = 58 - i * 4.2; return <g key={i}><path d={`M${150 - h} ${y}H${150 + h}V${y + 7}H${150 - h}Z`} fill={i % 2 ? "#2f8f94" : "#c8503f"} />{[-0.75, -0.45, 0.25, 0.55].map((k, j) => <path key={k} d={`M${150 + h * k} ${y}v-14q${h * 0.1} -8 ${h * 0.2} 0v14Z`} fill={["#4fa58c", "#e0709a", "#f7dc8a", "#4f7fb8"][(i + j) % 4]} />)}<rect x={144} y={y - 18} width={12} height={18} fill="#6b3a24" /></g>; })}
      <path d="M108 128Q112 100 150 98Q188 100 192 128Z" fill="#2f8f94" /><path d="M122 100V86M136 98V82M150 98V80M164 98V82M178 100V86" stroke="#e8bb48" strokeWidth={5} /><path d="M-900 332V298H92V332ZM1200 332V298H208V332Z" fill="#fbe3bd" /><path d="M-900 298H92v-5H-900ZM208 298H1200v-5H208Z" fill="#c8503f" /><Arches x={134} y={332} w={32} h={30} count={1} gap={0} fill="#4a2a1c" />
      <Ground fill="#c9a470" /><Palm x={40} y={346} h={130} trunk="#7a4a2a" leaf="#2f7a4c" /><Palm x={262} y={348} h={112} trunk="#7a4a2a" leaf="#2f7a4c" />
    </>),
  },
  CMB: {
    sky: ["#b5dfe8", "#ffecd0"], sun: { x: 236, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Blocks heights={[60, 90, 50, 74]} width={42} base={318} fill="#b0c0c8" /><path d="M128 318Q144 230 142 158H158Q156 230 172 318Z" fill="#5f9a62" /><path d="M150 318V158H158Q156 230 172 318Z" fill="#437a4a" /><path d="M150 82Q176 96 180 134Q172 162 150 164Q128 162 120 134Q124 96 150 82Z" fill="#c4568f" /><path d="M150 82Q176 96 180 134Q172 162 150 164Z" fill="#9c3f72" /><path d="M120 134Q124 160 150 164Q138 130 150 82Q132 100 120 134Z" fill="#dc7aa8" /><path d="M150 84V44" stroke="#8a94a0" strokeWidth={3} />
      <Water y={316} fill="#3f94a0" ripple="#a9dcd8" /><path d="M54 336H122V322L88 302L54 322Z" fill="#fff8ea" /><path d="M46 324L88 294L130 324Z" fill="#3a7a94" /><path d="M42 336H134V344H42Z" fill="#d9c49c" /><Palm x={258} y={350} h={120} trunk="#7a4a2a" leaf="#2f7a4c" /><Palm x={26} y={360} h={104} trunk="#7a4a2a" leaf="#2f7a4c" /><Shore y={372} fill="#6f9a52" />
    </>),
  },
};
