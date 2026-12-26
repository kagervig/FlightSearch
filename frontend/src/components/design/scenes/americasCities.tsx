/** Landmark scenes for popular cities in North and South America. */

import { ArchBridge, Arches, Blocks, Boat, Cactus, Columns, Dome, Ground, Hills, Houses, Lighthouse, Palm, Peaks, Pines, Shore, Suspension, Tower, Trees, Water, Windows, type Scene } from "./sceneParts";

export const AMERICAS_CITIES: Record<string, Scene> = {
  BOS: {
    sky: ["#a9d3ee", "#ffe5cc"], sun: { x: 236, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      <Blocks heights={[70, 104, 60, 126, 84]} width={40} base={320} fill="#b0a5b8" />
      <path d="M-900 284H1200V295H-900Z" fill="#5f7288" /><path d="M126 334L144 150H156L174 334H160L150 220L140 334Z" fill="#f4efe6" /><path d="M150 150H156L174 334H160L150 220Z" fill="#c9c4bc" /><path d="M144 150L150 104L156 150Z" fill="#f4efe6" />
      <path d={[0, 1, 2, 3, 4, 5].map((i) => `M147 ${158 + i * 14}L${-20 + i * 20} 284M153 ${158 + i * 14}L${320 - i * 20} 284`).join("")} stroke="#fffaf0" strokeWidth={2.5} /><Water y={322} fill="#3f7f9c" ripple="#a5cfda" /><Boat x={72} y={352} hull="#c8402f" sail="#fff" /><Boat x={226} y={358} hull="#26466a" sail="#fff" />
    </>),
  },
  ORD: {
    sky: ["#b0cdec", "#ffe2d0"], sun: { x: 60, y: 136, r: 26, fill: "#fffaf0" },
    art: (<>
      <Blocks heights={[110, 150, 84, 132, 96, 170]} width={34} base={322} fill="#a5b3c9" />
      <path d="M96 322V212H104V164H112V122H142V152H150V200H158V322Z" fill="#4a5872" /><path d="M128 322V122H142V152H150V200H158V322Z" fill="#343f56" /><path d="M116 122V72H119V122ZM133 122V66H136V122Z" fill="#e6e9ee" /><Windows x={102} y={222} cols={5} rows={6} fill="#ffe08a" />
      <path d="M184 322L194 138H222L232 322Z" fill="#7a5f58" /><path d="M190 200L228 262M226 200L188 262M194 140L224 196M222 140L192 196M186 266L232 318M230 266L186 318" stroke="#5a423e" strokeWidth={3} /><path d="M200 138V92H203V138ZM213 138V92H216V138Z" fill="#e6e9ee" /><Water y={320} fill="#2f88ad" ripple="#a5d6e2" /><path d="M86 334Q86 306 116 306Q152 304 150 334Q140 322 118 322Q98 322 86 334Z" fill="#dfe8ee" /><path d="M118 306Q152 304 150 334Q140 322 122 322Z" fill="#a9bac6" />
    </>),
  },
  IAD: {
    sky: ["#a5d0f0", "#ffe9dc"], sun: { x: 236, y: 130, r: 26, fill: "#fffce9" },
    art: (<>
      <path d="M24 326V272H276V326Z" fill="#fffdf8" /><path d="M150 326V272H276V326Z" fill="#dcdde2" /><path d="M96 272V252H204V272Z" fill="#fffdf8" /><path d="M150 272V252H204V272Z" fill="#dcdde2" /><path d="M112 252V212H188V252Z" fill="#fffdf8" /><path d="M150 252V212H188V252Z" fill="#dcdde2" /><Dome x={150} y={212} r={42} h={64} fill="#fffdf8" shade="#cfd2da" finial={0} /><path d="M142 150V132H158V150ZM146 132L150 108L154 132Z" fill="#cfd2da" />
      <Columns x={116} y={218} w={4} h={32} count={8} step={9.4} fill="#b3b8c4" /><Columns x={34} y={282} w={6} h={40} count={16} step={15} fill="#b3b8c4" /><path d="M104 326H196L210 342H90Z" fill="#ece8e0" /><Ground y={332} fill="#6f9f5f" /><Trees y={350} step={40} r={17} fill="#f2a9bd" trunk="#6b4640" />
    </>),
  },
  SFO: {
    sky: ["#a9cfe6", "#ffe0cc"], sun: { x: 232, y: 136, r: 26, fill: "#fffaf0" },
    art: (<>
      <Hills y={312} height={62} width={460} fill="#8fa586" /><Suspension deck={256} towers={[70, 222]} top={106} base={332} fill="#cf4a32" w={13} /><path d="M62 146H78M62 186H78M62 222H78M214 146H230M214 186H230M214 222H230" stroke="#a83826" strokeWidth={6} /><Water y={316} fill="#2f7f9c" ripple="#a5cfda" />
      <path d="M-900 300Q-700 270 -560 292T-240 290T40 296T150 288T290 298T600 286T1200 300V316Q700 304 300 314T-300 310T-900 316Z" fill="#fff" opacity={0.75} /><Boat x={146} y={350} hull="#26466a" sail="#fff" />
    </>),
  },
  SEA: {
    sky: ["#a5c3e6", "#ffdcd0"], sun: { x: 60, y: 130, r: 24, fill: "#fff6ea" },
    art: (<>
      <path d="M-40 318Q80 250 168 164Q188 150 208 164Q290 250 420 318Z" fill="#8fa3cc" /><path d="M168 164Q188 150 208 164L238 200L216 194L204 212L188 194L170 210L158 192L138 198Z" fill="#fff" /><Blocks heights={[80, 120, 60, 96]} width={38} base={322} fill="#7488ab" />
      <path d="M98 322Q120 240 112 148H120Q116 240 118 322ZM146 322Q124 240 132 148H124Q128 240 126 322Z" fill="#fffaf0" /><path d="M146 322Q124 240 132 148H124Q128 240 126 322Z" fill="#cdd3de" /><path d="M78 142Q122 126 166 142L150 154H94Z" fill="#fffaf0" /><path d="M122 130Q148 132 166 142L150 154H122Z" fill="#cdd3de" /><path d="M96 134Q122 116 148 134Z" fill="#e0803f" /><path d="M121 122L122 76L123 122Z" fill="#7488ab" />
      <Pines y={326} step={24} heights={[42, 56, 34]} fill="#3f6f66" /><Water y={322} fill="#3a7a96" ripple="#a5cfda" /><path d="M168 354H268L258 370H178Z" fill="#fff" /><path d="M186 354V340H250V354Z" fill="#4f9470" />
    </>),
  },
  LAS: {
    sky: ["#5a4a8c", "#f7a58c"], sun: { x: 236, y: 212, r: 30, fill: "#ffd9a8" },
    art: (<>
      <Peaks y={316} heights={[70, 100, 60]} width={180} fill="#7a4a78" /><Blocks heights={[64, 100, 48, 84, 120]} width={40} base={328} fill="#4a3568" /><path d="M8 328L58 236L108 328Z" fill="#2f2450" /><path d="M58 236L108 328H66Z" fill="#46387a" /><path d="M57 236L48 0H68L59 236Z" fill="#fff3c4" opacity={0.35} /><path d="M234 328Q246 260 249 190H257Q260 260 272 328Z" fill="#c9b5dc" /><path d="M236 196H270L262 180H244Z" fill="#e8b84f" />
      <path d="M118 340V160M182 340V160" stroke="#d8dbe6" strokeWidth={6} /><path d="M150 128L236 178L150 252L64 178Z" fill="#fff8ea" stroke="#e0503f" strokeWidth={7} /><path d="M100 174H200V182H100ZM112 194H188V204H112ZM132 216H168V222H132Z" fill="#3f6fb0" /><path d="M150 82L157 104L180 104L161 118L168 140L150 126L132 140L139 118L120 104L143 104Z" fill="#f2c14e" /><Ground y={328} fill="#c4785a" /><Shore y={364} fill="#a35e4c" /><Cactus x={36} y={366} h={48} fill="#4f7a5a" /><Cactus x={264} y={372} h={60} fill="#4f7a5a" />
    </>),
  },
  DEN: {
    sky: ["#93c5ee", "#ffe8d6"], sun: { x: 60, y: 120, r: 26, fill: "#fffce9" },
    art: (<>
      <Peaks y={306} heights={[150, 190, 130, 172]} width={130} fill="#7f97c4" snow="#fff" /><Hills y={318} height={36} width={280} fill="#6f8f7a" /><Blocks heights={[70, 106, 50, 88]} width={36} base={328} fill="#5f6f94" /><Tower x={112} w={34} top={190} base={328} fill="#a8654c" shade="#844a38" /><path d="M156 328V200Q178 166 200 200V328Z" fill="#8fb3cf" /><path d="M178 183Q190 184 200 200V328H178Z" fill="#6a90b0" /><Windows x={118} y={204} cols={2} rows={7} fill="#ffe3a6" />
      <Ground y={326} fill="#c4a85c" /><Pines y={352} step={34} heights={[40, 52, 32]} fill="#3f6b52" />
    </>),
  },
  ATL: {
    sky: ["#ffc4a8", "#fff0d2"], sun: { x: 60, y: 160, r: 30, fill: "#fff8e4" },
    art: (<>
      <Blocks heights={[90, 130, 70, 112]} width={40} base={328} fill="#c99a94" /><Tower x={126} w={46} top={140} fill="#a8564a" shade="#823e38" /><path d="M126 140L134 118H164L172 140Z" fill="#a8564a" /><path d="M140 118L149 74L158 118Z" fill="#e2b04f" /><Tower x={184} w={38} top={186} fill="#6f8fae" shade="#4f6f8e" /><Tower x={78} w={36} top={174} fill="#7a5f78" shade="#5a4460" cap="spire" capHeight={30} /><Windows x={133} y={154} cols={3} rows={10} fill="#ffe3a6" />
      <Trees y={342} step={34} r={22} fill="#5f8f56" trunk="#5a4030" /><Ground y={340} fill="#4f7f4c" /><Trees y={368} step={52} r={17} fill="#f0b5c0" trunk="#5a4030" />
    </>),
  },
  PHL: {
    sky: ["#b0d0ea", "#ffe6cc"], sun: { x: 236, y: 134, r: 26, fill: "#fffaf0" },
    art: (<>
      <Blocks heights={[80, 116, 60, 140]} width={42} base={328} fill="#a9b4c6" /><path d="M20 332V270H280V332Z" fill="#b8573f" /><path d="M150 332V270H280V332Z" fill="#94412e" /><path d="M14 270L28 248H272L286 270Z" fill="#6f6470" /><Tower x={124} w={52} top={190} fill="#c4644a" shade="#9c4833" /><path d="M120 190V182H180V190Z" fill="#fff8ea" /><Tower x={130} w={40} top={152} base={182} fill="#fff8ea" shade="#d9d0c2" /><Tower x={138} w={24} top={126} base={152} fill="#fff8ea" shade="#d9d0c2" cap="dome" capHeight={14} capFill="#8794a0" /><path d="M148 114L150 82L152 114Z" fill="#8794a0" />
      <circle cx={150} cy={168} r={9} fill="#4a4450" /><circle cx={150} cy={168} r={7} fill="#fffdf0" /><Arches x={136} y={256} w={28} h={44} count={1} gap={0} fill="#fff8ea" /><Windows x={34} y={284} cols={7} rows={2} fill="#fff8ea" /><Windows x={190} y={284} cols={7} rows={2} fill="#fff8ea" /><Arches x={138} y={332} w={24} h={44} count={1} gap={0} fill="#fff8ea" /><Ground fill="#6f9f5f" /><path d="M138 332H162L196 440H104Z" fill="#d99a7c" />
    </>),
  },
  MSY: {
    sky: ["#c9b5e8", "#ffdcc4"], sun: { x: 60, y: 140, r: 28, fill: "#fff6ea" },
    art: (<>
      <path d="M110 330V212H190V330Z" fill="#fffaf0" /><path d="M150 330V212H190V330Z" fill="#dbd3dc" /><path d="M110 212L150 188L190 212Z" fill="#dbd3dc" /><Tower x={132} w={36} top={150} base={212} fill="#fffaf0" shade="#dbd3dc" cap="spire" capHeight={86} capFill="#5a5f78" /><Tower x={84} w={28} top={196} base={330} fill="#fffaf0" shade="#dbd3dc" cap="spire" capHeight={62} capFill="#6f748c" /><Tower x={188} w={28} top={196} base={330} fill="#fffaf0" shade="#dbd3dc" cap="spire" capHeight={62} capFill="#5a5f78" /><circle cx={150} cy={234} r={10} fill="#7a6f90" /><Arches x={138} y={330} w={24} h={50} count={1} gap={0} fill="#7a6f90" />
      {[[-900, 24], [222, 26]].map(([x, n]) => <g key={x}>{Array.from({ length: n }, (_, i) => <g key={i}><rect x={x + i * 40} y={236} width={39} height={96} fill={["#e0785f", "#6fae9c", "#f0c468"][i % 3]} /><path d={`M${x + i * 40} 282h40v4h-40ZM${x + i * 40} 264h40v3h-40Z`} fill="#2f3a48" /><path d={`M${x + i * 40 + 3} 264v20m6 -20v20m6 -20v20m6 -20v20m6 -20v20m6 -20v20`} stroke="#2f3a48" strokeWidth={1.5} /><path d={`M${x + i * 40 + 8} 260v-16h9v16ZM${x + i * 40 + 23} 260v-16h9v16ZM${x + i * 40 + 12} 332v-34h15v34Z`} fill="#4a3f58" /></g>)}</g>)}
      <Ground fill="#8f7f94" /><path d="M96 362H204V390H96Z" fill="#8a2f3a" /><path d="M96 362H204V367H96Z" fill="#f2c14e" /><path d="M106 372h18v12h-18ZM130 372h18v12h-18ZM154 372h18v12h-18ZM178 372h18v12h-18Z" fill="#ffe3a6" />
    </>),
  },
  HNL: {
    sky: ["#8fdcf0", "#ffe9c4"], sun: { x: 232, y: 130, r: 30, fill: "#fffce9" },
    art: (<>
      <path d="M-120 310Q0 250 76 224L104 206L132 214L164 196L206 218Q250 250 420 310Z" fill="#6f9470" /><path d="M164 196L206 218Q250 250 420 310H220Q190 250 164 196Z" fill="#54785a" /><path d="M76 224L60 270M104 206L98 270M132 214L140 272" stroke="#54785a" strokeWidth={5} /><Blocks heights={[30, 50, 22, 40, 58]} width={30} base={314} fill="#fff3e0" /><Water y={310} fill="#1aa3b8" ripple="#b5eef0" /><path d="M-900 346Q-600 336 -300 346T300 344T900 346T1200 344V354H-900Z" fill="#fff" /><Shore y={358} fill="#fbe3b0" />
      <Palm x={52} y={382} h={170} trunk="#7a4a2a" leaf="#2f7a52" /><Palm x={88} y={386} h={118} trunk="#7a4a2a" leaf="#3b8a5e" /><path d="M232 384Q222 330 240 294Q258 330 248 384Z" fill="#e0533a" /><path d="M239 294V384H242V294Z" fill="#fff6e4" />
    </>),
  },
  DFW: {
    sky: ["#ffb894", "#fff0cc"], sun: { x: 232, y: 190, r: 36, fill: "#fff6dc" },
    art: (<>
      <Blocks heights={[80, 120, 56, 100, 140]} width={40} base={328} fill="#b57f8c" /><path d="M150 328V164H186L214 200V328Z" fill="#3f8f8a" /><path d="M186 328V164L214 200V328Z" fill="#2d6f6c" /><path d="M88 328V152H94V328ZM104 328V152H110V328ZM96 328V170H102V328Z" fill="#6f4a5a" /><circle cx={99} cy={136} r={26} fill="#8a5a6c" /><path d="M99 110A26 26 0 0 1 99 162Q118 136 99 110Z" fill="#6b4256" />{[-14, 0, 14].flatMap((dx) => [-12, 2, 14].map((dy) => <circle key={`${dx}${dy}`} cx={99 + dx} cy={136 + dy} r={2.5} fill="#ffe08a" />))}<Windows x={156} y={180} cols={3} rows={8} fill="#ffe3a6" />
      <Ground y={326} fill="#c9984f" /><Shore y={360} fill="#a87a3c" /><path d="M196 372V336Q196 326 208 326H246Q262 326 262 340V372H254V350H206V372ZM196 332L176 322Q172 334 180 342L196 344Z" fill="#5a3424" /><path d="M178 324Q160 324 156 310Q172 316 184 318Q196 314 208 304Q206 322 190 326Z" fill="#fff3da" />
    </>),
  },
  IAH: {
    sky: ["#95c9f0", "#ffe6d0"], sun: { x: 60, y: 130, r: 26, fill: "#fffce9" },
    art: (<>
      <Blocks heights={[90, 140, 70, 116, 160, 100]} width={34} base={328} fill="#93a9c6" /><path d="M46 328V210L78 180V328Z" fill="#6f86ac" /><path d="M176 328L186 168Q186 96 200 74Q214 96 214 168L224 328Z" fill="#fffdf8" /><path d="M200 74Q214 96 214 168L224 328H200Z" fill="#d3d8e0" /><path d="M200 78Q208 92 210 110H190Q192 92 200 78Z" fill="#2a3040" /><path d="M176 328L164 338V292L180 266ZM224 328L236 338V292L220 266Z" fill="#c8503f" /><path d="M196 190H204V238H196Z" fill="#3f6fb0" />
      <path d="M118 328V190M142 328V190M118 200L142 226M142 200L118 226M118 232L142 260M142 232L118 260M118 266L142 296M142 266L118 296" stroke="#c8503f" strokeWidth={4} /><path d="M142 206H178M142 262H180" stroke="#c8503f" strokeWidth={5} /><Ground fill="#6f9f5f" /><path d="M-900 330H1200V342H-900Z" fill="#c9c4bc" /><Palm x={34} y={356} h={78} trunk="#7a5a3a" leaf="#3f7a4c" /><Palm x={264} y={358} h={90} trunk="#7a5a3a" leaf="#3f7a4c" />
    </>),
  },
  MCO: {
    sky: ["#9adcf2", "#ffe3e0"], sun: { x: 60, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Blocks heights={[40, 64, 50, 80]} width={46} base={320} fill="#b9c9dc" /><circle cx={198} cy={226} r={74} stroke="#fff" strokeWidth={6} fill="none" /><path d={Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 8; return `M${(198 - 74 * Math.cos(a)).toFixed(1)} ${(226 - 74 * Math.sin(a)).toFixed(1)}L${(198 + 74 * Math.cos(a)).toFixed(1)} ${(226 + 74 * Math.sin(a)).toFixed(1)}`; }).join("")} stroke="#fff" strokeWidth={2} />{Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return <circle key={i} cx={+(198 + 74 * Math.cos(a)).toFixed(1)} cy={+(226 + 74 * Math.sin(a)).toFixed(1)} r={7} fill={["#ee6f80", "#f2c14e", "#5fb3c4"][i % 3]} />; })}<path d="M198 226L164 326M198 226L232 326" stroke="#e6edf3" strokeWidth={7} />
      <path d="M-60 320Q-20 170 40 170Q84 172 92 240Q98 296 128 296Q146 292 150 320" stroke="#e0608a" strokeWidth={8} fill="none" /><path d="M0 320V212M30 320V176M62 320V184M90 320V240" stroke="#f3b5c8" strokeWidth={3} /><Water y={320} fill="#2f9db5" ripple="#a9e2e6" /><path d="M112 356q-6 -30 8 -34q14 0 10 14q-4 8 4 14q26 -6 34 8q-4 16 -30 16q-20 0 -26 -18Z" fill="#f28aa5" /><path d="M118 324l-10 6l10 2Z" fill="#3a3440" /><Palm x={36} y={350} h={110} trunk="#7a5a3a" leaf="#2f7a52" /><Palm x={274} y={352} h={96} trunk="#7a5a3a" leaf="#2f7a52" />
    </>),
  },
  PHX: {
    sky: ["#ff9f80", "#ffe6b0"], sun: { x: 214, y: 206, r: 44, fill: "#fff2c8" },
    art: (<>
      <path d="M-300 322L-120 270L10 262Q30 222 60 226Q70 206 98 214Q128 190 152 216Q184 224 190 254L240 262L420 322Z" fill="#b5533f" /><path d="M152 216Q184 224 190 254L240 262L420 322H200Q190 250 152 216Z" fill="#8f3c34" /><path d="M46 246Q58 240 66 250Q56 256 46 246Z" fill="#6f2c2c" /><Blocks heights={[24, 40, 18, 32]} width={34} base={328} fill="#7a4058" /><Ground y={326} fill="#d98a52" /><Shore y={358} fill="#b56a42" />
      <Cactus x={74} y={374} h={150} fill="#3f7a5a" /><Cactus x={246} y={366} h={104} fill="#4f8a62" /><Cactus x={150} y={382} h={54} fill="#3f7a5a" />
    </>),
  },
  SAN: {
    sky: ["#93d5f0", "#ffeac9"], sun: { x: 236, y: 140, r: 28, fill: "#fffce9" },
    art: (<>
      <Blocks heights={[60, 90, 44, 76]} width={40} base={318} fill="#a9c0d0" /><Trees y={322} step={40} r={18} fill="#7fae78" trunk="#5a4030" /><path d="M30 324V268H200V324Z" fill="#f7deb0" /><path d="M150 324V268H200V324Z" fill="#d6b67f" /><path d="M24 268L38 252H194L206 268Z" fill="#c8623f" /><Tower x={100} w={40} top={176} base={324} fill="#fbe8c2" shade="#d9bc88" /><Tower x={106} w={28} top={144} base={176} fill="#fbe8c2" shade="#d9bc88" /><Dome x={120} y={144} r={16} h={20} fill="#3f8fa8" shade="#2d7088" finial={16} /><Dome x={62} y={254} r={22} h={26} fill="#3f8fa8" shade="#2d7088" finial={8} /><Arches x={110} y={208} w={20} h={26} count={1} gap={0} fill="#7a5a48" /><Arches x={40} y={324} w={16} h={36} count={3} gap={6} fill="#7a5a48" /><Arches x={148} y={324} w={14} h={36} count={2} gap={8} fill="#7a5a48" />
      <Water y={322} fill="#1f93b8" ripple="#a5dfe8" /><Shore y={376} fill="#f7e0ac" /><Palm x={222} y={332} h={150} trunk="#7a5a3a" leaf="#2f7a52" /><Palm x={258} y={334} h={112} trunk="#7a5a3a" leaf="#3b8a5e" /><Boat x={80} y={354} hull="#fff" sail="#fff" />
    </>),
  },
  BNA: {
    sky: ["#d3b5e0", "#ffd9b8"], sun: { x: 62, y: 176, r: 30, fill: "#fff3da" },
    art: (<>
      <Blocks heights={[64, 92, 48, 80]} width={40} base={326} fill="#a07fa8" /><path d="M96 326V152H108V96L112 152H140V326Z" fill="#5f5488" /><path d="M140 326V152H168L172 96V152H184V326Z" fill="#463c6c" /><Windows x={106} y={170} cols={6} rows={9} fill="#ffd98a" /><Ground y={324} fill="#4a3a5c" /><path d="M-900 330H1200V346H-900Z" fill="#6b5578" />
      <g transform="rotate(28 218 300)"><path d="M212 160H224V300H212Z" fill="#6b3a24" /><path d="M208 142H228V166H208Z" fill="#4a2618" /><path d="M218 250Q246 250 242 276Q238 290 252 306Q262 344 218 346Q174 344 184 306Q198 290 194 276Q190 250 218 250Z" fill="#d98a3c" /><path d="M218 250Q246 250 242 276Q238 290 252 306Q262 344 218 346Z" fill="#b56a24" /><circle cx={218} cy={286} r={12} fill="#4a2618" /><path d="M206 322H230V328H206Z" fill="#4a2618" /><path d="M215 146V322M221 146V322" stroke="#fff3da" strokeWidth={1.2} /></g>
    </>),
  },
  AUS: {
    sky: ["#ffb5a8", "#ffeabf"], sun: { x: 236, y: 180, r: 32, fill: "#fff6dc" },
    art: (<>
      <Blocks heights={[80, 116, 60, 134]} width={40} base={320} fill="#c48f98" /><path d="M56 322V262H244V322Z" fill="#e29a86" /><path d="M150 322V262H244V322Z" fill="#c07664" /><path d="M118 262V210H182V262Z" fill="#eeab96" /><path d="M150 262V210H182V262Z" fill="#c98270" /><Dome x={150} y={210} r={36} h={54} fill="#eeab96" shade="#c07664" finial={0} /><path d="M144 158V140H156V158ZM148 140L150 116L152 140Z" fill="#c07664" /><Columns x={124} y={218} w={4} h={38} count={6} step={9.6} fill="#94503f" /><Windows x={64} y={274} cols={16} rows={2} fill="#94503f" /><Arches x={138} y={322} w={24} h={44} count={1} gap={0} fill="#7a3c30" />
      <Trees y={328} step={44} r={18} fill="#6f8f52" trunk="#5a4030" /><Water y={328} fill="#3f8494" ripple="#a9d3d6" /><ArchBridge top={344} base={384} arch={60} pier={12} rise={28} fill="#b58a78" />{[40, 74, 104, 200, 232, 262].map((x, i) => <path key={x} d={`M${x} ${90 + (i % 3) * 22}q8 -10 14 0q6 -10 14 0q-8 -2 -14 6q-6 -8 -14 -6Z`} fill="#5a3a4c" />)}
    </>),
  },
  MSP: {
    sky: ["#b5d5ee", "#ffe3cf"], sun: { x: 60, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      <Blocks heights={[76, 104, 58, 90]} width={40} base={318} fill="#a5b5cc" /><path d="M112 318V146L136 130V318Z" fill="#7f96bc" /><path d="M136 130L160 146V318H136Z" fill="#5f789f" /><Tower x={170} w={36} top={176} base={318} fill="#d9b48a" shade="#b38c62" cap="flat" capHeight={8} /><Trees y={324} step={34} r={18} fill="#d98a44" trunk="#5a4030" /><Trees y={328} step={52} r={15} fill="#c4573a" trunk="#5a4030" /><Water y={324} fill="#3f84a5" ripple="#a9d0de" />
      <path d="M-900 346H1200V356H-900Z" fill="#8f7f74" /><ArchBridge top={352} base={392} arch={70} pier={14} rise={32} fill="#a8988a" />
    </>),
  },
  YVR: {
    sky: ["#a5d3ea", "#ffe6da"], sun: { x: 60, y: 120, r: 24, fill: "#fffaf0" },
    art: (<>
      <Peaks y={300} heights={[140, 104, 164, 120]} width={140} fill="#7f9fbf" snow="#fff" /><Pines y={312} step={26} heights={[40, 54, 32]} fill="#3f6f66" /><Blocks heights={[74, 104, 60, 120, 88]} width={32} base={322} fill="#8fc0c4" /><Blocks heights={[40, 60, 34]} width={44} base={322} fill="#5f94a5" />
      <path d="M60 322V304H240V322Z" fill="#e6e9ec" />{[66, 100, 134, 168, 202].map((x) => <g key={x}><path d={`M${x - 4} 306Q${x + 10} 292 ${x + 16} 258Q${x + 22} 292 ${x + 38} 306Z`} fill="#fff" /><path d={`M${x + 16} 258Q${x + 22} 292 ${x + 38} 306H${x + 18}Z`} fill="#ccd8e0" /></g>)}<Water y={320} fill="#2a7f9c" ripple="#a5d3de" /><path d="M52 366L70 352H112L122 366Z" fill="#c8402f" /><path d="M70 352L78 340H104L112 352Z" fill="#fff" /><path d="M48 366H128V370H48Z" fill="#fff" /><Boat x={222} y={352} hull="#26466a" sail="#fff" />
    </>),
  },
  YUL: {
    sky: ["#bcd0f0", "#ffe2cc"], sun: { x: 236, y: 130, r: 26, fill: "#fff8ee" },
    art: (<>
      <Hills y={316} height={80} width={420} fill="#c98a5a" /><Trees y={318} step={30} r={15} fill="#d9653f" trunk="#5a4030" /><path d="M96 332V218H204V332Z" fill="#c9c4bd" /><path d="M150 332V218H204V332Z" fill="#a5a09c" /><Tower x={78} w={40} top={136} fill="#d9d4cc" shade="#aea9a4" /><Tower x={182} w={40} top={136} fill="#d9d4cc" shade="#aea9a4" />
      {[78, 182].map((x) => <g key={x}><path d={`M${x - 2} 136V116h7v10h5v-10h6v10h8v-10h6v10h5v-10h7V136Z`} fill="#8f8a88" /><Arches x={x + 13} y={206} w={14} h={56} count={1} gap={0} fill="#5f5a68" /><Arches x={x + 13} y={278} w={14} h={48} count={1} gap={0} fill="#5f5a68" /></g>)}<Arches x={122} y={332} w={16} h={56} count={3} gap={4} fill="#5f5a68" /><circle cx={150} cy={246} r={11} fill="#4f7fae" /><Houses from={-880} count={24} width={40} heights={[56, 70]} colors={["#b5604a", "#d9b48a", "#8f7a78"]} roof="#4f7f78" /><Houses from={226} count={24} width={40} heights={[70, 56]} colors={["#d9b48a", "#b5604a", "#8f7a78"]} roof="#4f7f78" /><Ground fill="#a89c94" />
    </>),
  },
  YQB: {
    sky: ["#a9c9ee", "#ffe4d2"], sun: { x: 60, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      <path d="M-900 334V280L20 270H280L1200 286V334Z" fill="#7f8f78" /><path d="M34 280V222H266V280Z" fill="#c9805c" /><path d="M150 280V222H266V280Z" fill="#a56244" /><path d="M28 222L46 190H254L272 222Z" fill="#5fa08f" /><path d="M150 222V190H254L272 222Z" fill="#437f70" /><Tower x={118} w={64} top={158} base={280} fill="#d9906a" shade="#b06a4a" /><path d="M112 158L128 98H172L188 158Z" fill="#5fa08f" /><path d="M150 158V98H172L188 158Z" fill="#437f70" /><path d="M133 98V90H138V98ZM162 98V90H167V98Z" fill="#437f70" />
      {[32, 238].map((x) => <Tower key={x} x={x} w={30} top={200} base={282} fill="#d9906a" shade="#b06a4a" cap="spire" capHeight={48} capFill="#4f9080" />)}<Windows x={70} y={232} cols={4} rows={2} fill="#ffe8b8" /><Windows x={190} y={232} cols={4} rows={2} fill="#ffe8b8" /><Windows x={126} y={172} cols={5} rows={6} fill="#ffe8b8" /><Houses width={34} heights={[34, 44]} base={336} colors={["#fbead0", "#d9785a", "#9fb0b8"]} roof="#7a3a34" /><Water y={334} fill="#3f7aa0" ripple="#a5cade" />
    </>),
  },
  YYC: {
    sky: ["#93c9f0", "#ffecd2"], sun: { x: 236, y: 120, r: 26, fill: "#fffce9" },
    art: (<>
      <Peaks y={300} heights={[96, 130, 84, 116]} width={120} fill="#8fa8cc" snow="#fff" /><Blocks heights={[86, 130, 64, 104]} width={36} base={322} fill="#a5b3c6" /><path d="M176 322V160Q206 134 226 170V322Z" fill="#5f86a8" /><path d="M204 150Q218 152 226 170V322H204Z" fill="#456a8c" /><path d="M118 322L122 128H130L134 322Z" fill="#d9d3c8" /><path d="M106 128H146L140 106H112Z" fill="#c8503f" /><path d="M116 106H136V98H116ZM125 98L126 58L127 98Z" fill="#8a3a30" />
      <path d="M20 324Q60 276 100 298Q150 276 180 298Q220 276 280 324Z" fill="#e8c06a" /><path d="M100 298Q150 276 180 298L190 324H90Z" fill="#c8503f" /><Ground y={322} fill="#c9a84c" /><Shore y={356} fill="#9f9a48" />
    </>),
  },
  YOW: {
    sky: ["#bcd3f0", "#ffe2cc"], sun: { x: 60, y: 130, r: 26, fill: "#fff8ee" },
    art: (<>
      <path d="M-300 334Q-40 270 60 270H240Q340 270 600 334Z" fill="#6f8f5c" /><path d="M34 276V228H266V276Z" fill="#c9b08c" /><path d="M150 276V228H266V276Z" fill="#a58c68" /><path d="M28 228L42 204H258L272 228Z" fill="#5f9484" /><Tower x={132} w={36} top={136} base={276} fill="#d9c09a" shade="#b09470" /><path d="M130 136L140 98H160L170 136Z" fill="#5f9484" /><path d="M150 136V98H160L170 136Z" fill="#437666" /><path d="M149 98V68H151V98Z" fill="#437666" /><path d="M151 70h18v12h-18Z" fill="#c8402f" /><circle cx={150} cy={156} r={10} fill="#fffaf0" /><path d="M150 149V156L155 159" stroke="#3a3440" strokeWidth={2} fill="none" />
      <Tower x={38} w={24} top={196} base={276} fill="#d9c09a" shade="#b09470" cap="spire" capHeight={40} capFill="#5f9484" /><Tower x={238} w={24} top={196} base={276} fill="#d9c09a" shade="#b09470" cap="spire" capHeight={40} capFill="#437666" /><Arches x={68} y={266} w={9} h={26} count={4} gap={7} fill="#5f5248" /><Arches x={176} y={266} w={9} h={26} count={4} gap={7} fill="#5f5248" /><Arches x={144} y={210} w={12} h={34} count={1} gap={0} fill="#5f5248" /><Trees y={328} step={36} r={16} fill="#d9803f" trunk="#5a4030" /><Water y={330} fill="#3f7f9c" ripple="#a5cfda" /><path d="M-900 372H1200V420H-900Z" fill="#6f9f5f" />{[-60, 10, 60, 110, 160, 210, 260, 320].map((x, i) => <g key={x}><path d={`M${x} 404v-26`} stroke="#3f6f3c" strokeWidth={3} /><path d={`M${x - 7} 366q3 6 7 0q4 6 7 0v10q-7 8 -14 0Z`} fill={i % 2 ? "#e04f5f" : "#f2c14e"} /></g>)}
    </>),
  },
  YHZ: {
    sky: ["#a5cfe8", "#ffe6d4"], sun: { x: 60, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      <Ground y={286} fill="#2f7a9c" /><path d="M-260 300h90M20 306h70M230 298h80" stroke="#a5cfda" strokeWidth={4} /><path d="M54 346Q70 300 120 292Q170 280 214 296Q270 306 330 300T1200 306V420H-900V360Q-300 372 54 346Z" fill="#b9b0ac" /><path d="M120 292Q170 280 214 296Q270 306 330 300T1200 306V340Q400 330 220 330Q160 320 120 292Z" fill="#9a918f" /><path d="M20 372Q90 350 170 366M190 352Q250 342 330 352" stroke="#8a8180" strokeWidth={3} fill="none" /><Lighthouse x={160} y={298} h={150} fill="#fffaf0" band="#c8402f" /><Houses from={222} count={1} width={44} heights={[34]} base={304} colors={["#fffaf0"]} roof="#c8402f" window="#4f6f8c" />
    </>),
  },
  GIG: {
    sky: ["#ffc09c", "#fff0c4"], sun: { x: 60, y: 170, r: 30, fill: "#fff8e0" },
    art: (<>
      <path d="M100 316Q126 210 168 156Q184 150 198 160Q232 230 300 316Z" fill="#4f8a6a" /><path d="M168 156Q184 150 198 160Q232 230 300 316H210Q206 220 168 156Z" fill="#396e54" /><path d="M179 154V104H187V154ZM150 110H216V118H150Z" fill="#fffaf0" /><circle cx={183} cy={98} r={6} fill="#fffaf0" /><path d="M175 154L178 114H188L191 154Z" fill="#fffaf0" /><path d="M183 114H188L191 154H183Z" fill="#d6d0c8" /><path d="M150 110V124L176 118ZM216 110V124L190 118Z" fill="#fffaf0" />
      <path d="M-40 318Q-16 230 28 216Q66 220 84 318Z" fill="#8a6a78" /><path d="M28 216Q66 220 84 318H44Q52 256 28 216Z" fill="#6f5262" /><Blocks heights={[24, 38, 18, 30]} width={24} base={322} fill="#fff3e0" /><Water y={318} fill="#1f93ad" ripple="#a5e0e2" /><Shore y={362} fill="#f7e0ac" /><path d="M-900 392q15 -10 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0" stroke="#3a3440" strokeWidth={7} fill="none" /><Palm x={258} y={376} h={120} trunk="#7a4a2a" leaf="#2f7a4c" />
    </>),
  },
  GRU: {
    sky: ["#b5cfe8", "#ffe0d0"], sun: { x: 60, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      <Blocks heights={[130, 170, 104, 150, 120, 184]} width={30} base={326} fill="#a9b5c6" /><Blocks heights={[84, 116, 70, 96]} width={38} base={326} fill="#8494aa" /><path d="M70 334Q66 296 90 270Q112 246 108 206Q104 176 128 168H184Q206 178 200 208Q192 246 214 270Q236 298 230 334Z" fill="#f3efe6" /><path d="M150 334V168H184Q206 178 200 208Q192 246 214 270Q236 298 230 334Z" fill="#d3cfc8" /><path d="M71 316H230M76 300H224M82 284H219M92 268H211M102 252H200M107 236H196M109 220H198M107 204H200M108 188H200" stroke="#7f8794" strokeWidth={4} /><Ground y={330} fill="#6f9a5c" /><Trees y={348} step={38} r={17} fill="#4f7f4c" trunk="#5a4030" />
    </>),
  },
  BSB: {
    sky: ["#7fc4f0", "#ffeed2"], sun: { x: 236, y: 140, r: 28, fill: "#fffce9" },
    art: (<>
      <path d="M74 326Q124 256 130 180Q122 160 100 146Q132 152 140 172Q144 256 128 326ZM226 326Q176 256 170 180Q178 160 200 146Q168 152 160 172Q156 256 172 326Z" fill="#fffdf8" /><path d="M226 326Q176 256 170 180Q178 160 200 146Q168 152 160 172Q156 256 172 326Z" fill="#d3d9e2" /><path d="M92 326Q132 256 138 184H162Q168 256 208 326Z" fill="#5fa9c9" opacity={0.85} /><path d="M118 326Q142 250 142 176Q136 154 122 136Q146 146 150 168Q154 146 178 136Q164 154 158 176Q158 250 182 326H168Q152 262 150 200Q148 262 132 326Z" fill="#fffdf8" /><path d="M150 168V112M141 124H159" stroke="#fffdf8" strokeWidth={5} />
      <path d="M-40 326A40 26 0 0 1 40 326ZM250 326A40 26 0 0 0 330 326Z" fill="#fffdf8" /><Ground y={324} fill="#c4704a" /><path d="M-900 324H1200V338H-900Z" fill="#e6dfd3" /><Shore y={362} fill="#7fa85c" />
    </>),
  },
  SSA: {
    sky: ["#8fd8ee", "#ffeac4"], sun: { x: 236, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Tower x={62} w={30} top={174} base={300} fill="#fff6e2" shade="#dcc9a8" cap="dome" capHeight={26} capFill="#c9a86c" /><Tower x={132} w={30} top={174} base={300} fill="#fff6e2" shade="#dcc9a8" cap="dome" capHeight={26} capFill="#c9a86c" /><path d="M90 300V212L112 192L134 212V300Z" fill="#fff6e2" /><Arches x={70} y={214} w={14} h={26} count={1} gap={0} fill="#4f7fae" /><Arches x={140} y={214} w={14} h={26} count={1} gap={0} fill="#4f7fae" /><Arches x={102} y={300} w={20} h={50} count={1} gap={0} fill="#4f7fae" /><circle cx={112} cy={226} r={8} fill="#4f7fae" />
      <Houses width={36} heights={[74, 90, 64, 82]} base={342} colors={["#ee6f80", "#4fb0b8", "#f7c84f", "#8f7fc4", "#6fbf7a", "#f3955f"]} roof="#a8503a" window="#fffaf0" /><Ground y={340} fill="#b5a594" /><path d="M-900 366H1200v4H-900ZM-900 390H1200v4H-900Z" fill="#a09080" /><Palm x={250} y={352} h={160} trunk="#7a4a2a" leaf="#2f7a4c" />
    </>),
  },
  EZE: {
    sky: ["#a9d3f2", "#ffe6d6"], sun: { x: 60, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Houses width={48} heights={[104, 120, 92]} colors={["#f3dcc0", "#e6c9ae", "#fbead6"]} roof="#6f7f98" window="#8a7480" /><Trees y={336} step={40} r={22} fill="#a88acb" trunk="#5a4048" /><path d="M136 332L142 134H158L164 332Z" fill="#fffdf8" /><path d="M150 134H158L164 332H150Z" fill="#d3d3da" /><path d="M142 134L150 92L158 134Z" fill="#fffdf8" /><path d="M150 92L158 134H150Z" fill="#d3d3da" /><path d="M148 146H152V154H148Z" fill="#4a4450" /><path d="M120 332H180V322H120Z" fill="#c9c4bc" /><Ground fill="#8f9f7a" /><path d="M-900 346H1200V420H-900Z" fill="#7a7580" /><path d="M-900 372H1200v4H-900Z" fill="#f3e6c4" /><path d="M186 384V366L196 352H238L248 366H262V384Z" fill="#26262e" /><path d="M186 366H262V371H186Z" fill="#f2c14e" /><circle cx={202} cy={385} r={8} fill="#4a4a54" /><circle cx={246} cy={385} r={8} fill="#4a4a54" /><path d="M200 364l5 -8h12v8ZM221 364v-8h13l6 8Z" fill="#a9d3ea" />
    </>),
  },
  SCL: {
    sky: ["#a5c9f0", "#ffd9cc"], sun: { x: 60, y: 110, r: 24, fill: "#fff6ea" },
    art: (<>
      <Peaks y={306} heights={[180, 140, 200, 156]} width={130} fill="#8f9ccc" snow="#fff" /><Hills y={318} height={34} width={300} fill="#7a9474" /><Blocks heights={[70, 100, 54, 84]} width={36} base={328} fill="#6f86a8" /><path d="M150 328V130Q152 104 168 90Q184 104 186 130V328Z" fill="#7fb5cc" /><path d="M168 90Q184 104 186 130V328H168Z" fill="#5a90aa" /><path d="M156 328V130M162 328V112M174 328V112M180 328V130" stroke="#cfe8f0" strokeWidth={1.5} /><Tower x={100} w={32} top={196} base={328} fill="#c9b5a8" shade="#a58f84" /><Tower x={198} w={34} top={176} base={328} fill="#4f6a90" shade="#3a5274" cap="spire" capHeight={16} /><Ground y={326} fill="#6f9a5c" /><Trees y={348} step={36} r={17} fill="#4c7f50" trunk="#5a4030" />
    </>),
  },
  LIM: {
    sky: ["#c4d3de", "#ffe3c4"], sun: { x: 66, y: 190, r: 32, fill: "#fff6e2" },
    art: (<>
      <Ground y={280} fill="#3f8fa8" /><path d="M-300 298h90M20 302h70M60 322h50" stroke="#b5dbe0" strokeWidth={4} /><path d="M150 226H1200V420H60Q96 340 112 300Q122 250 150 226Z" fill="#c99a68" /><path d="M150 226L172 300L160 420H60Q96 340 112 300Q122 250 150 226Z" fill="#a87a4c" /><path d="M200 240L214 420M250 236L262 420" stroke="#a87a4c" strokeWidth={6} /><path d="M142 228Q240 216 1200 222V234Q300 228 150 240Z" fill="#5f9a52" />{[[168, 96], [198, 126], [230, 84], [262, 140], [294, 104], [330, 120], [368, 90], [410, 130]].map(([x, h]) => <g key={x}><rect x={x} y={224 - h} width={28} height={h} fill="#f3e6d3" /><rect x={x + 18} y={224 - h} width={10} height={h} fill="#c9b8a5" /><Windows x={x + 4} y={232 - h} cols={1} rows={Math.floor((h - 12) / 16)} fill="#7f93a5" /></g>)}
      <path d="M44 128Q78 104 118 120Q92 122 82 134L78 138Q64 128 44 128Z" fill="#e0533a" /><path d="M78 138L72 164M84 134L76 164" stroke="#4a3a3a" strokeWidth={1.5} /><circle cx={74} cy={166} r={4} fill="#4a3a3a" /><Shore y={396} fill="#d9c4a0" />
    </>),
  },
  BOG: {
    sky: ["#b5d3e6", "#ffe8cc"], sun: { x: 236, y: 120, r: 26, fill: "#fffaf0" },
    art: (<>
      <path d="M-240 326Q-60 240 20 250Q90 180 146 160Q200 170 250 240Q340 230 540 326Z" fill="#4f8262" /><path d="M146 160Q200 170 250 240Q340 230 540 326H230Q206 220 146 160Z" fill="#3a684c" /><path d="M118 172V146H176V172Z" fill="#fffaf0" /><path d="M114 146L124 136H170L180 146Z" fill="#b5503c" /><Tower x={138} w={18} top={120} base={172} fill="#fffaf0" shade="#d6cfc4" cap="spire" capHeight={24} capFill="#b5503c" /><path d="M150 178L176 326" stroke="#c9b58a" strokeWidth={4} /><path d="M156 206h13v18h-13Z" fill="#c8402f" />
      <Houses width={36} heights={[44, 58, 50]} base={336} colors={["#f2b84a", "#4f94b5", "#e0705a", "#fbead0", "#6fae7a"]} roof="#9c4a34" window="#fffaf0" /><Ground y={334} fill="#a8988a" /><path d="M-900 362H1200v4H-900Z" fill="#93847a" />
    </>),
  },
  PTY: {
    sky: ["#a0dcea", "#ffe6cc"], sun: { x: 60, y: 140, r: 28, fill: "#fffce9" },
    art: (<>
      <Blocks heights={[110, 160, 84, 136, 180, 120]} width={28} base={320} fill="#9fb5c4" /><path d="M172 320V120Q184 92 206 86Q210 110 204 130L210 320Z" fill="#4f9aa8" /><path d="M192 320V92L206 86Q210 110 204 130L210 320Z" fill="#37788a" /><path d="M112 320Q100 270 122 240Q100 210 122 180Q104 150 124 120Q146 150 134 180Q154 210 138 240Q156 270 146 320Z" fill="#3f8f7c" /><path d="M124 120Q146 150 134 180Q154 210 138 240Q156 270 146 320H128Q138 220 124 120Z" fill="#2c6e60" /><Water y={318} fill="#2a8a9f" ripple="#a5dbdc" /><path d="M20 348H262L246 380H36Z" fill="#26466a" /><path d="M20 348H262L259 354H23Z" fill="#c8402f" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <g key={i}><rect x={62 + i * 25} y={334} width={23} height={14} fill={["#e0803f", "#4f9470", "#f2c14e", "#c8503f"][i % 4]} />{i % 3 !== 1 && <rect x={62 + i * 25} y={320} width={23} height={14} fill={["#4f7fae", "#c8503f", "#e6e0d3"][i % 3]} />}</g>)}<path d="M32 348V312H54V348Z" fill="#fffaf0" /><path d="M36 318h14v5h-14Z" fill="#26466a" /><Palm x={280} y={366} h={90} trunk="#7a4a2a" leaf="#2f7a4c" />
    </>),
  },
  GDL: {
    sky: ["#ffcb9a", "#fff0ce"], sun: { x: 60, y: 160, r: 30, fill: "#fff8e2" },
    art: (<>
      <Hills y={318} height={56} width={380} fill="#b58f94" /><path d="M96 332V232H204V332Z" fill="#f3dcae" /><path d="M150 332V232H204V332Z" fill="#d6b87f" /><path d="M96 232Q150 200 204 232Z" fill="#d6b87f" /><Tower x={74} w={34} top={182} fill="#f7e4bc" shade="#d6b87f" cap="spire" capHeight={92} capFill="#eab33c" /><Tower x={192} w={34} top={182} fill="#f7e4bc" shade="#d6b87f" cap="spire" capHeight={92} capFill="#cf9420" /><Dome x={150} y={218} r={28} h={32} fill="#eab33c" shade="#cf9420" /><Arches x={84} y={222} w={14} h={30} count={1} gap={0} fill="#7a5644" /><Arches x={202} y={222} w={14} h={30} count={1} gap={0} fill="#7a5644" /><Arches x={114} y={332} w={18} h={54} count={3} gap={9} fill="#7a5644" /><circle cx={150} cy={256} r={9} fill="#7a5644" />
      <Houses from={-880} count={24} width={40} heights={[52, 44]} colors={["#e0708a", "#4fa8b0", "#f2b84a"]} roof="#a8503a" /><Houses from={230} count={24} width={40} heights={[44, 52]} colors={["#4fa8b0", "#f2b84a", "#e0708a"]} roof="#a8503a" /><Ground fill="#a8b06a" />{[26, 64, 104, 196, 236, 274].map((x) => <path key={x} d={`M${x} 378L${x - 20} 356L${x - 6} 368L${x - 12} 344L${x - 2} 364L${x} 338L${x + 2} 364L${x + 12} 344L${x + 6} 368L${x + 20} 356Z`} fill="#3f8a86" />)}
    </>),
  },
};
