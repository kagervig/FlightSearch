/** Landmark scenes for popular cities in Africa and the Middle East. */

import { Acacia, Arches, Blocks, Boat, Columns, Dome, Ground, Hills, Houses, LEFT, Palm, Shore, Tower, Trees, Water, Windows, type Scene } from "./sceneParts";

export const MIDDLE_EAST_AFRICA_CITIES: Record<string, Scene> = {
  CAI: {
    sky: ["#ffd79a", "#fff3d4"], sun: { x: 238, y: 140, r: 30, fill: "#fffbe6" },
    art: (<>
      <path d="M170 334L250 220L330 334Z" fill="#dfae66" /><path d="M250 220L330 334H262Z" fill="#b98644" /><path d="M20 334L138 148L256 334Z" fill="#edc07a" /><path d="M138 148L256 334H160Z" fill="#c89550" /><path d="M121 175L138 148L155 175L146 170L138 178L130 170Z" fill="#fbe6bc" />
      <path d="M-40 334L12 258L64 334Z" fill="#dfae66" /><path d="M12 258L64 334H20Z" fill="#b98644" /><Shore y={332} fill="#e9c27e" /><Shore y={362} fill="#d6a55c" />
      <Palm x={50} y={362} h={76} trunk="#7a4a2a" leaf="#3f7a4a" /><Palm x={78} y={366} h={54} trunk="#7a4a2a" leaf="#3f7a4a" />
    </>),
  },
  DXB: {
    sky: ["#f9c9b0", "#fff1d6"], sun: { x: 230, y: 170, r: 32, fill: "#fffaf0" },
    art: (<>
      <Blocks heights={[70, 104, 60, 126, 88, 50]} width={34} base={326} fill="#c9a9b0" />
      <path d="M116 326V236H124V196H132V156H139V120H144V88H148L150 36L152 88H156V130H162V172H170V212H178V250H186V326Z" fill="#8fb3cc" /><path d="M150 326V36L152 88H156V130H162V172H170V212H178V250H186V326Z" fill="#6189a8" />
      <path d="M116 270H186M124 230H178M132 190H170M139 150H162" stroke="#d3e6ef" strokeWidth={2} /><Blocks heights={[34, 50, 28, 44]} width={42} base={328} fill="#8f7f98" />
      <Water y={326} fill="#2fa3b0" ripple="#a5e2de" /><Palm x={46} y={346} h={82} trunk="#7a5a3a" leaf="#2f7a5a" /><Palm x={256} y={348} h={70} trunk="#7a5a3a" leaf="#2f7a5a" />
    </>),
  },
  AUH: {
    sky: ["#a5d3f2", "#ffeedd"], sun: { x: 236, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      {[[14, 116], [264, 116], [58, 142], [226, 142]].map(([x, t]) => <g key={x}><Tower x={x} w={16} top={t + 40} fill="#ffffff" shade="#d3dbe6" /><Tower x={x + 3} w={10} top={t + 8} base={t + 40} fill="#ffffff" shade="#d3dbe6" cap="onion" capHeight={18} capFill="#e2b84f" /></g>)}
      <path d="M36 332V274H264V332Z" fill="#ffffff" /><path d="M150 332V274H264V332Z" fill="#dde4ec" /><Dome x={92} y={274} r={28} h={40} fill="#ffffff" shade="#c9d3df" /><Dome x={208} y={274} r={28} h={40} fill="#f0f3f7" shade="#c9d3df" /><path d="M114 274V240H186V274Z" fill="#fff" /><Dome x={150} y={242} r={42} h={66} fill="#ffffff" shade="#c9d3df" finial={24} />
      <Arches x={46} y={332} w={14} h={38} count={11} gap={6} fill="#8fa5bd" /><Water y={330} fill="#5fb3c9" ripple="#c9ecf0" />
    </>),
  },
  DOH: {
    sky: ["#f3bfc0", "#ffeed6"], sun: { x: 62, y: 180, r: 30, fill: "#fff8ea" },
    art: (<>
      <Tower x={64} w={28} top={150} base={320} fill="#9fb0cc" shade="#7f92b2" cap="dome" capHeight={32} /><Tower x={100} w={26} top={186} base={320} fill="#7f92b2" shade="#5f7296" /><Tower x={132} w={34} top={120} base={320} fill="#b3bfd6" shade="#8595b5" cap="spire" capHeight={34} /><Tower x={172} w={28} top={170} base={320} fill="#8fa0c0" shade="#6b7da0" cap="dome" capHeight={16} /><Tower x={206} w={32} top={142} base={320} fill="#a5b3cf" shade="#7f8fb0" cap="spire" capHeight={18} />
      <Blocks heights={[40, 64, 50]} width={38} base={320} fill="#7a6f94" /><Water y={318} fill="#2f8fa6" ripple="#a5dbdc" />
      <path d="M78 350Q150 384 236 342L216 370Q150 388 104 370Z" fill="#7a4526" /><path d="M150 356V262M150 268L232 340Q180 326 156 346ZM144 274L84 346Q112 334 144 348Z" fill="#fff6e4" stroke="#7a4526" strokeWidth={2} />
    </>),
  },
  JED: {
    sky: ["#ffcba6", "#fff1d8"], sun: { x: 236, y: 150, r: 28, fill: "#fffaf0" },
    art: (<>
      <Tower x={24} w={26} top={150} base={330} fill="#fff6e6" shade="#dcc9b0" cap="dome" capHeight={18} capFill="#c9b394" />
      {[[56, 188, "#fbe6c6"], [112, 158, "#fff3de"], [170, 200, "#f3d6ae"], [226, 176, "#fbe6c6"]].map(([x, t, f]) => <g key={x}><rect x={+x} y={+t} width={54} height={332 - +t} fill={String(f)} /><rect x={+x + 38} y={+t} width={16} height={332 - +t} fill="#d9b98f" />{[0, 1, 2].map((r) => <path key={r} d={`M${+x + 6} ${+t + 14 + r * 42}h28v30h-28ZM${+x + 3} ${+t + 12 + r * 42}h34v4h-34Z`} fill={r % 2 ? "#4f8a80" : "#8f5a34"} />)}</g>)}
      <Ground fill="#d3ab78" /><Palm x={96} y={350} h={96} trunk="#7a4a2a" leaf="#2f7a52" /><Palm x={222} y={352} h={74} trunk="#7a4a2a" leaf="#2f7a52" />
    </>),
  },
  BAH: {
    sky: ["#9fd6ea", "#ffecd0"], sun: { x: 60, y: 140, r: 28, fill: "#fffce9" },
    art: (<>
      <Blocks heights={[50, 74, 40, 62]} width={44} base={322} fill="#c3b9c0" />
      <path d="M72 322Q74 170 132 86Q138 200 136 322Z" fill="#7fa9c0" /><path d="M132 86Q138 200 136 322H112Q126 200 132 86Z" fill="#5a86a2" /><path d="M228 322Q226 170 168 86Q162 200 164 322Z" fill="#94bacd" /><path d="M228 322Q226 170 168 86Q186 200 190 322Z" fill="#5a86a2" />
      {[166, 214, 262].map((y) => <g key={y}><path d={`M124 ${y + 4}H176`} stroke="#e6eef2" strokeWidth={5} />{[10, 130, 250].map((a) => <path key={a} d={`M150 ${y + 4}l-2 -20h4Z`} fill="#fff" transform={`rotate(${a} 150 ${y + 4})`} />)}</g>)}
      <Water y={320} fill="#2a9ab0" ripple="#a5e2de" /><Palm x={34} y={340} h={72} trunk="#7a5a3a" leaf="#2f7a5a" /><Palm x={266} y={342} h={80} trunk="#7a5a3a" leaf="#2f7a5a" />
    </>),
  },
  TLV: {
    sky: ["#93d6f0", "#fff0cf"], sun: { x: 236, y: 150, r: 30, fill: "#fffce9" },
    art: (<>
      <Blocks heights={[90, 132, 74, 116, 60]} width={42} base={322} fill="#a9bccb" />
      <Houses from={-880} count={24} width={40} heights={[40, 54]} base={324} colors={["#f3dcb0", "#e6c48f"]} roof="#d3a468" /><path d="M56 324V276H232V324ZM92 276V246H200V276Z" fill="#edcf9a" /><path d="M150 324V246H200V276H232V324Z" fill="#cfa96c" />
      <Tower x={126} w={26} top={168} base={250} fill="#f7e2b8" shade="#d6b57c" cap="dome" capHeight={16} capFill="#b98f56" /><path d="M120 206H158V212H120Z" fill="#b98f56" /><Arches x={68} y={324} w={14} h={34} count={7} gap={9} fill="#7a5a40" /><Arches x={134} y={200} w={10} h={24} count={1} gap={0} fill="#7a5a40" />
      <Water y={322} fill="#1f93b8" ripple="#9edbe6" /><Shore y={370} fill="#f5dfac" /><Palm x={32} y={384} h={110} trunk="#8a5636" leaf="#2f7a52" />
    </>),
  },
  TUN: {
    sky: ["#8fcdf0", "#fff0d8"], sun: { x: 60, y: 140, r: 28, fill: "#fffce9" },
    art: (<>
      <Ground y={300} fill="#2a8fb8" /><Tower x={126} w={48} top={134} base={320} fill="#f0d6a6" shade="#cfac74" /><Columns x={124} y={124} w={8} h={12} count={4} step={14.6} fill="#f0d6a6" /><Tower x={138} w={24} top={100} base={134} fill="#f0d6a6" shade="#cfac74" cap="spire" capHeight={18} capFill="#3f8f78" /><Arches x={134} y={196} w={12} h={36} count={2} gap={8} fill="#8a5a38" /><Arches x={134} y={250} w={12} h={30} count={2} gap={8} fill="#8a5a38" />
      {Array.from({ length: 34 }, (_, i) => { const x = -924 + i * 64; const top = 292 + (i % 3) * 10; return x > -10 && x < 252 ? null : <g key={i}><path d={`M${x} ${top}h64V420h-64Z`} fill={i % 2 ? "#e3ecf3" : "#fff"} /><path d={`M${x + 12} ${top + 16}h14v18h-14ZM${x + 36} 392v-30a9 9 0 0 1 18 0v30Z`} fill="#2f78b8" /></g>; })}<path d="M-30 420V292H26V262H92V286H118V304H188V272H252V290H292V420Z" fill="#ffffff" /><path d="M74 262H92V286H118V304H100V300H74ZM232 272H252V290H268V320H232Z" fill="#d3e0ea" /><Dome x={50} y={262} r={18} h={20} fill="#fff" shade="#d3e0ea" /><Dome x={214} y={272} r={18} h={20} fill="#fff" shade="#d3e0ea" />
      <Arches x={40} y={356} w={26} h={56} count={1} gap={0} fill="#2f78b8" /><Arches x={204} y={362} w={26} h={56} count={1} gap={0} fill="#2f78b8" /><path d="M108 324h16v22h-16ZM148 324h16v22h-16ZM262 324h16v22h-16Z" fill="#2f78b8" /><path d="M84 420Q80 380 98 372Q120 380 116 420Z" fill="#3f8a52" /><circle cx={92} cy={386} r={5} fill="#e0488a" /><circle cx={106} cy={394} r={5} fill="#e0488a" /><circle cx={98} cy={404} r={5} fill="#e0488a" />
    </>),
  },
  CMN: {
    sky: ["#a5d8ec", "#ffe8c9"], sun: { x: 60, y: 150, r: 28, fill: "#fffce9" },
    art: (<>
      <Tower x={156} w={52} top={132} base={322} fill="#f3e0c0" shade="#d3b98f" /><Tower x={168} w={28} top={98} base={132} fill="#f3e0c0" shade="#d3b98f" cap="spire" capHeight={26} capFill="#3f8f78" /><path d="M154 132V122H210V132ZM162 144H202V152H162Z" fill="#3f8f78" /><Arches x={164} y={210} w={14} h={48} count={2} gap={8} fill="#a9825a" /><Arches x={164} y={276} w={14} h={48} count={2} gap={8} fill="#a9825a" />
      <path d="M24 322V252H156V322ZM208 322V266H268V322Z" fill="#fbecd3" /><path d="M20 252L34 234H146L160 252ZM206 266L216 252H262L272 266Z" fill="#3f8f78" /><Arches x={34} y={322} w={16} h={50} count={5} gap={8} fill="#8a6a50" /><Arches x={218} y={322} w={14} h={40} count={2} gap={10} fill="#8a6a50" />
      <Water y={322} fill="#2486ae" ripple="#fff" /><path d="M-900 330Q-880 318 -860 330T-820 330V336H-900Z" fill="#fff" />
    </>),
  },
  CPT: {
    sky: ["#a9d6f2", "#ffe5cf"], sun: { x: 236, y: 120, r: 26, fill: "#fffaf0" },
    art: (<>
      <path d="M-300 322L-90 250L-20 238L28 176H232L262 214L300 188L330 236L560 322Z" fill="#8a86a8" /><path d="M232 176L262 214L300 188L330 236L560 322H270Q262 240 232 176Z" fill="#6d698c" /><path d="M50 176L44 230L62 206L74 250L92 200L108 246L122 196L142 252L160 204L178 244L192 200L208 236L214 176Z" fill="#7a769a" />
      <path d="M20 178Q40 156 74 168Q100 150 134 164Q170 148 200 166Q226 156 242 180Q220 188 200 180Q170 190 130 180Q90 190 60 180Q40 188 20 178Z" fill="#fff" />
      <Hills y={318} height={24} width={260} fill="#6f9a6a" /><Houses width={34} heights={[26, 36, 30]} base={330} colors={["#fff", "#f3c98c", "#8fc0c4", "#ee9a86"]} roof="#8a5a4c" /><Water y={328} fill="#1f86ae" ripple="#9cd6e2" /><Boat x={90} y={354} hull="#c8402f" sail="#fff" /><Boat x={214} y={362} hull="#fff" sail="#fff3da" />
    </>),
  },
  JNB: {
    sky: ["#ffc3a0", "#fff0cf"], sun: { x: 58, y: 180, r: 32, fill: "#fff8e2" },
    art: (<>
      <Blocks heights={[80, 120, 60, 142, 96, 70]} width={40} fill="#b58aa0" /><Tower x={166} w={44} top={150} fill="#8a6590" shade="#6b4a74" /><Windows x={171} y={162} cols={3} rows={9} fill="#ffe0a0" />
      <path d="M106 332L110 138H118L122 332Z" fill="#5a3f68" /><path d="M96 138H132L128 112H100ZM100 108H128V102H100Z" fill="#5a3f68" /><path d="M113 102L114 58L115 102Z" fill="#c8402f" /><Blocks heights={[36, 50, 42]} width={46} fill="#4c3a5c" /><Ground fill="#7a8a4a" />
      <Trees y={350} step={40} r={18} fill="#a07ac4" trunk="#4a3640" />
    </>),
  },
  NBO: {
    sky: ["#ffd08c", "#fff2cf"], sun: { x: 224, y: 210, r: 42, fill: "#fff8dc" },
    art: (<>
      <Blocks heights={[50, 84, 40, 70, 58]} width={36} base={312} fill="#c99a78" /><Tower x={92} w={34} top={164} base={314} fill="#b07a58" shade="#8d5c40" /><path d="M84 164H134L126 148H92Z" fill="#8d5c40" /><Windows x={96} y={178} cols={3} rows={8} fill="#ffe3a6" /><Hills y={318} height={14} width={420} fill="#b9a04c" />
      <Acacia x={244} y={340} h={96} trunk="#5a3a24" leaf="#5f7a34" /><g fill="#e0a040"><path d="M150 344V300L160 292L172 220L166 214L184 206L188 214L180 218L184 296L212 304L216 344H209L205 316H176L174 344H167L164 314L157 344Z" /></g><path d="M170 240h7v8h-7ZM168 260h8v9h-8ZM166 280h9v8h-9ZM174 300h9v8h-9ZM190 304h9v7h-9ZM204 306h6v8h-6Z" fill="#9a5a24" /><Shore y={344} fill="#93843a" />
    </>),
  },
  ADD: {
    sky: ["#a9d6ee", "#ffeac6"], sun: { x: 60, y: 140, r: 28, fill: "#fffce9" },
    art: (<>
      <Hills y={318} height={78} width={400} fill="#86a578" /><Trees y={322} step={36} r={14} fill="#5f8a58" trunk="#5a4030" />
      <path d="M58 332V268H242V332Z" fill="#f0d8ae" /><path d="M150 332V268H242V332Z" fill="#cfb082" /><path d="M92 268V228H208V268Z" fill="#f7e6c4" /><path d="M150 268V228H208V268Z" fill="#d6ba8c" /><Dome x={150} y={228} r={42} h={50} fill="#4f9478" shade="#38745c" finial={0} /><path d="M150 180V150M141 160H159" stroke="#e2b84f" strokeWidth={5} /><Tower x={62} w={24} top={226} base={268} fill="#f7e6c4" shade="#d6ba8c" cap="dome" capHeight={20} capFill="#4f9478" /><Tower x={214} w={24} top={226} base={268} fill="#f7e6c4" shade="#d6ba8c" cap="dome" capHeight={20} capFill="#38745c" />
      <Arches x={72} y={332} w={16} h={44} count={7} gap={8} fill="#8a5f44" /><Ground fill="#6f9450" /><path d={`M${LEFT} 356H1200v5H${LEFT}Z`} fill="#c9a068" />
    </>),
  },
};
