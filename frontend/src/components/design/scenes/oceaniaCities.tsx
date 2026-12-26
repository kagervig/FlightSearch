/** Landmark scenes for popular cities in Australia and New Zealand. */

import { Arches, Blocks, Boat, Dome, Ground, Houses, Palm, Pines, Shore, Tower, Trees, Water, Windows, type Scene } from "./sceneParts";

export const OCEANIA_CITIES: Record<string, Scene> = {
  SYD: {
    sky: ["#93d0f0", "#ffe6d0"], sun: { x: 60, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <g stroke="#5f6f84" fill="none"><path d="M-900 262H1200" strokeWidth={7} /><path d="M-60 300Q100 90 260 300" strokeWidth={9} /><path d="M-40 300Q100 124 240 300" strokeWidth={4} /><path d="M-20 262V254M10 262V226M40 262V210M70 262V200M100 262V196M130 262V200M160 262V210M190 262V226M220 262V254" strokeWidth={3} /></g><Tower x={-60} w={22} top={232} base={322} fill="#c9b594" shade="#a5906f" /><Tower x={240} w={22} top={232} base={322} fill="#c9b594" shade="#a5906f" />
      <path d="M40 326V312H272V326Z" fill="#b58f78" />{[[58, 254, 60], [94, 226, 76], [140, 206, 88], [204, 252, 56]].map(([x, t, w]) => <g key={x}><path d={`M${x} 312Q${x + 2} ${t + 24} ${x + w * 0.72} ${t}Q${x + w * 0.62} ${t + 52} ${x + w} 312Z`} fill="#fffdf8" /><path d={`M${x + w * 0.72} ${t}Q${x + w * 0.62} ${t + 52} ${x + w} 312H${x + w * 0.62}Q${x + w * 0.46} ${t + 60} ${x + w * 0.72} ${t}Z`} fill="#cfd6e0" /></g>)}
      <Water y={324} fill="#1f7faa" ripple="#9cd0e2" /><Boat x={76} y={358} hull="#c8402f" sail="#fff" /><path d="M174 362H262L254 376H182Z" fill="#3f8a5c" /><path d="M186 362V350H248V362Z" fill="#fff3da" />
    </>),
  },
  MEL: {
    sky: ["#c4cdea", "#ffe0c9"], sun: { x: 236, y: 130, r: 26, fill: "#fff8ee" },
    art: (<>
      <Blocks heights={[110, 160, 84, 140, 120]} width={36} base={328} fill="#a5a9c4" /><path d="M20 332V262H280V332Z" fill="#eab35c" /><path d="M150 332V262H280V332Z" fill="#c98f3c" /><path d="M20 276H280V282H20ZM20 300H280V304H20Z" fill="#b5503c" /><Dome x={150} y={236} r={46} h={52} fill="#4f9480" shade="#38735f" finial={20} /><path d="M104 262V234H196V262Z" fill="#f3c878" /><path d="M150 262V234H196V262Z" fill="#c98f3c" /><path d="M102 332V282A48 48 0 0 1 198 282V332Z" fill="#7a4a34" /><path d="M116 332V286A34 34 0 0 1 184 286V332Z" fill="#ffe8b8" /><path d="M116 296H184M133 262V332M150 252V332M167 262V332" stroke="#7a4a34" strokeWidth={3} /><Tower x={24} w={32} top={218} base={262} fill="#f3c878" shade="#c98f3c" cap="dome" capHeight={24} capFill="#4f9480" /><Tower x={246} w={28} top={206} base={262} fill="#f3c878" shade="#c98f3c" cap="dome" capHeight={22} capFill="#38735f" /><Arches x={30} y={330} w={12} h={22} count={4} gap={6} fill="#7a4a34" /><Arches x={204} y={330} w={12} h={22} count={4} gap={6} fill="#7a4a34" />
      <Ground fill="#7a7884" /><path d="M-900 392H1200v3H-900Z" fill="#a9a7b4" /><path d="M92 346H210V390H92Z" fill="#3f7a52" /><path d="M92 346H210V351H92ZM92 370H210V374H92Z" fill="#f2c14e" /><path d="M100 354h16v13h-16ZM122 354h16v13h-16ZM144 354h16v13h-16ZM166 354h16v13h-16ZM188 354h16v13h-16Z" fill="#fff3da" />
    </>),
  },
  BNE: {
    sky: ["#ffc4b5", "#ffedc9"], sun: { x: 236, y: 160, r: 30, fill: "#fff8e6" },
    art: (<>
      <Blocks heights={[100, 150, 76, 130, 170, 96]} width={32} base={316} fill="#c99aa5" /><g stroke="#5f6a84" fill="none"><path d="M-900 270H1200" strokeWidth={9} /><path d="M-140 262Q-20 246 62 146Q150 262 238 146Q320 246 440 262" strokeWidth={7} /><path d="M62 326V136M238 326V136" strokeWidth={12} /><path d="M-60 268V244L-30 268V228L0 268V204L30 268V180L62 268L92 180V268L120 204V268L150 212V268L180 204V268L208 180V268L238 268L270 180V268L300 204V268L330 228V268L360 244V268" strokeWidth={2.5} /></g><Trees y={322} step={36} r={15} fill="#6f9a5c" trunk="#5a4030" /><Water y={320} fill="#4a8494" ripple="#b5d3d6" /><path d="M96 352H214L204 368H106Z" fill="#fff" /><path d="M112 352V338H196V352Z" fill="#3f7fb0" /><Palm x={26} y={340} h={92} trunk="#7a4a2a" leaf="#2f7a4c" /><Palm x={274} y={342} h={76} trunk="#7a4a2a" leaf="#2f7a4c" />
    </>),
  },
  PER: {
    sky: ["#8fd0f0", "#ffe8c4"], sun: { x: 60, y: 140, r: 30, fill: "#fffce9" },
    art: (<>
      <Blocks heights={[80, 124, 60, 104]} width={36} base={318} fill="#9fb3c9" /><Tower x={150} w={38} top={120} base={318} fill="#6f8fb5" shade="#4f6f96" cap="spire" capHeight={24} /><Tower x={196} w={34} top={156} base={318} fill="#b58a78" shade="#906a5a" /><Tower x={108} w={34} top={146} base={318} fill="#8fa5bf" shade="#6b829e" cap="flat" capHeight={8} /><Windows x={156} y={136} cols={3} rows={10} fill="#ffe8b0" /><Trees y={320} step={32} r={13} fill="#6f9a5c" trunk="#5a4030" /><Water y={318} fill="#2487b0" ripple="#a5d6e6" />
      <path d="M-900 352Q-300 340 40 354T1200 350V420H-900Z" fill="#7fa85c" /><g fill="#26262e"><path d="M96 366Q92 344 122 340Q150 338 160 352Q152 366 128 372Q108 376 96 366Z" /><path d="M104 352Q84 344 88 318Q90 306 100 308Q104 316 98 322Q100 338 114 344Z" /></g><path d="M100 308L114 314L102 318Z" fill="#d9442f" /><path d="M120 372V390M136 370V390" stroke="#26262e" strokeWidth={3} />
    </>),
  },
  ADL: {
    sky: ["#8fd0ec", "#ffdcae"], sun: { x: 62, y: 206, r: 30, fill: "#fff6d8" },
    art: (<>
      <Water y={282} fill="#2f94b0" ripple="#a5dbe2" /><path d="M-900 280H96V287H-900Z" fill="#7a5a48" /><path d={Array.from({ length: 40 }, (_, i) => `M${-880 + i * 25} 284V318`).join("")} stroke="#7a5a48" strokeWidth={4} />
      <path d="M-900 312Q-300 304 60 314T1200 310V420H-900Z" fill="#f3dcae" />
      <Pines from={34} count={1} y={334} step={1} heights={[168]} fill="#2f6b52" /><Pines from={270} count={3} y={334} step={74} heights={[196, 160, 180]} fill="#3f7d5c" />
      <path d="M96 336V236H246V336Z" fill="#fbeed3" /><path d="M171 336V236H246V336Z" fill="#e3cda6" /><path d="M90 238V228H252V238Z" fill="#c9a878" /><path d="M96 228L118 210H140L150 228ZM192 228L202 210H224L246 228Z" fill="#b5553c" />
      <Arches x={104} y={272} w={11} h={24} count={3} gap={8} fill="#5f7f94" /><Arches x={194} y={272} w={11} h={24} count={3} gap={8} fill="#5f7f94" /><Arches x={102} y={334} w={16} h={42} count={8} gap={2.5} fill="#a88a68" />
      <path d="M154 336V146H188V336Z" fill="#fff8e6" /><path d="M171 336V146H188V336Z" fill="#dfc79e" /><path d="M149 150V141H193V150ZM150 202H192V208H150Z" fill="#c9a878" /><circle cx={171} cy={174} r={12} fill="#fff" stroke="#6b5040" strokeWidth={3} /><path d="M171 167V174L176 177" stroke="#6b5040" strokeWidth={2} fill="none" />
      <Arches x={160} y={240} w={8} h={22} count={2} gap={6} fill="#5f7f94" /><Dome x={171} y={141} r={16} h={22} fill="#7fa594" shade="#5f8576" finial={24} />
      <Ground y={334} fill="#d9b98f" /><path d="M-900 384H1200M-900 392H1200" stroke="#7a6a60" strokeWidth={3} />
      <path d="M50 380V324H214V380Z" fill="#8f2f2a" /><path d="M46 326Q50 314 64 314H200Q214 314 218 326Z" fill="#e8dcc0" /><path d="M58 332H206V354H58Z" fill="#fff3d0" /><path d={Array.from({ length: 8 }, (_, i) => `M${76 + i * 18.5} 330V356`).join("")} stroke="#8f2f2a" strokeWidth={5} /><path d="M50 361H214V366H50Z" fill="#e0b04a" />
      <path d="M132 314L150 292L132 280" stroke="#3a3038" strokeWidth={2.5} fill="none" /><path d="M-900 280H1200" stroke="#3a3038" strokeWidth={1.5} opacity={0.6} />{[82, 108, 158, 184].map((x) => <circle key={x} cx={x} cy={382} r={9} fill="#3a3038" />)}
    </>),
  },
  AKL: {
    sky: ["#a0d6ee", "#ffe9d4"], sun: { x: 60, y: 130, r: 26, fill: "#fffce9" },
    art: (<>
      <path d="M150 316Q210 268 250 262L262 256L276 262Q330 270 460 316Z" fill="#6f9a80" /><Blocks heights={[70, 104, 50, 88]} width={36} base={320} fill="#a5b9c9" /><path d="M118 320L126 150H138L146 320Z" fill="#e9edf1" /><path d="M132 150H138L146 320H132Z" fill="#b9c5d0" /><path d="M108 150H156L148 128H116ZM116 122H148V110H116Z" fill="#7f94aa" /><path d="M130 110L132 38L134 110Z" fill="#c8503f" /><Houses width={34} heights={[24, 32]} base={324} colors={["#fffaf0", "#f0c49c", "#b5d0c4"]} roof="#a8563f" /><Water y={322} fill="#1f88ad" ripple="#a5d9e4" /><Boat x={52} y={352} hull="#fff" sail="#fff" /><Boat x={196} y={344} hull="#26466a" sail="#f2c14e" /><Boat x={248} y={366} hull="#fff" sail="#e0533a" /><Shore y={396} fill="#5f8f56" />
    </>),
  },
};
