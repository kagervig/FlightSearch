/** Landmark scenes for popular cities in Italy, Spain, Portugal, Greece and the Balkans. */

import { Arches, Blocks, Boat, Columns, Cypress, Dome, Ground, Hills, Houses, LEFT, Palm, Peaks, Pines, Shore, Tower, Trees, Water, type Scene } from "./sceneParts";

export const SOUTHERN_EUROPE_CITIES: Record<string, Scene> = {
  MXP: {
    sky: ["#c4d8f0", "#fde6d8"], sun: { x: 236, y: 140, r: 24, fill: "#fffaf0" },
    art: (<>
      <Blocks heights={[44, 60, 50, 68]} width={50} fill="#a9b4cc" />
      <path d="M40 332V262L95 236L150 176L205 236L260 262V332Z" fill="#fbf3ea" />
      <path d="M150 176L205 236L260 262V332H150Z" fill="#dfcfca" />
      {[40, 68, 95, 122, 178, 205, 232, 260].map((x) => { const top = 262 - (1 - Math.abs(x - 150) / 110) * 76; return <path key={x} d={`M${x - 5} 332V${top}L${x} ${top - 34}L${x + 5} ${top}V332Z`} fill={x < 150 ? "#fffaf3" : "#cdbab8"} />; })}
      <path d="M143 190L150 98L157 190Z" fill="#cdbab8" /><circle cx={150} cy={98} r={4} fill="#d9a531" />
      <Arches x={140} y={332} w={20} h={42} count={1} gap={0} fill="#6b5665" />
      <Arches x={78} y={332} w={14} h={30} count={2} gap={14} fill="#8d7683" /><Arches x={180} y={332} w={14} h={30} count={2} gap={14} fill="#8d7683" />
      <Ground fill="#8f93ad" />
    </>),
  },
  NAP: {
    sky: ["#8fd3f0", "#ffeac6"], sun: { x: 84, y: 152, r: 28, fill: "#fffbe6" },
    art: (<>
      <path d="M-160 304Q-10 290 26 262L36 266L46 262Q80 290 230 304Z" fill="#a9b7d3" />
      <Water y={302} fill="#1f8fb8" ripple="#9bd9e6" />
      <path d="M112 420Q120 300 150 240Q160 176 196 150Q214 96 262 84Q420 40 700 90T1200 70V420Z" fill="#7f9c62" />
      <path d="M150 240Q160 176 196 150Q214 96 262 84Q250 120 226 138Q222 176 188 190Q182 226 150 240ZM290 78Q340 66 380 66Q360 96 320 104Z" fill="#c2b49c" />
      {[[214, 178, 34], [186, 206, 38], [168, 236, 40], [150, 266, 42], [138, 298, 44], [130, 332, 46]].map(([start, base, height], row) => Array.from({ length: 7 }, (_, i) => {
        const x = start + i * 31;
        const top = base - height + ((i * 7 + row * 5) % 4) * 4;
        const fill = ["#fff6e6", "#f3a98c", "#f8d58a", "#f0c3b4", "#fffaf2", "#e98f72"][(i * 5 + row * 2) % 6];
        return (
          <g key={`${row}-${i}`}>
            <rect x={x} y={top} width={29} height={base - top + 6} fill={fill} /><rect x={x + 22} y={top} width={7} height={base - top + 6} fill="#7a3f30" opacity={0.18} />
            <rect x={x - 1} y={top - 3} width={31} height={4} fill="#c96a48" />
            <path d={`M${x + 4} ${top + 21}v-8a3 3 0 0 1 6 0v8ZM${x + 14} ${top + 21}v-8a3 3 0 0 1 6 0v8Z`} fill="#4f7f94" />
          </g>
        );
      }))}
      <path d="M128 346V300H172V346Z" fill="#fff6e6" /><path d="M150 346V300H172V346Z" fill="#e3d3bd" /><Dome x={150} y={300} r={23} h={28} fill="#e0b93c" shade="#3f8f7a" finial={12} /><path d="M129 292Q150 284 171 292M134 282Q150 275 166 282" stroke="#2f7a68" strokeWidth={3} fill="none" /><path d="M144 346v-18a6 6 0 0 1 12 0v18Z" fill="#7a5a44" />
      <path d="M40 420Q70 356 130 342Q500 330 1200 344V420Z" fill="#f3dca6" />
      {[[112, 366, "#e8743c"], [146, 360, "#2f86a8"], [180, 364, "#e8743c"], [214, 360, "#2f86a8"], [248, 364, "#e8743c"], [282, 360, "#2f86a8"], [130, 390, "#2f86a8"], [168, 388, "#e8743c"], [206, 390, "#2f86a8"], [244, 388, "#e8743c"]].map(([x, y, fill]) => <path key={`${x}-${y}`} d={`M${x} ${y}m-13 0q13 -17 26 0h-12v13h-2v-13Z`} fill={String(fill)} />)}
      <Boat x={48} y={342} hull="#c8402f" sail="#fffaf0" />
    </>),
  },
  VCE: {
    sky: ["#bfe0ee", "#ffe3cd"], sun: { x: 226, y: 160, r: 26, fill: "#fffaf0" },
    art: (<>
      <Houses width={48} heights={[56, 72, 62]} base={320} colors={["#e9a98f", "#f3d3a4", "#d98873"]} roof="#a8503d" />
      <Tower x={112} w={36} top={150} base={320} fill="#c8643f" shade="#a24a2d" />
      <path d="M108 150V126H152V150Z" fill="#fff4e2" /><Arches x={114} y={150} w={7} h={18} count={3} gap={5} fill="#7b5145" />
      <path d="M110 126L130 74L150 126Z" fill="#4f8d7c" /><path d="M130 74L150 126H130Z" fill="#3b7063" />
      <path d="M170 320V270H272V320Z" fill="#fbeedd" /><Arches x={176} y={320} w={14} h={30} count={5} gap={5} fill="#96707a" />
      <Dome x={196} y={270} r={14} fill="#b9c9cf" shade="#93a7b0" /><Dome x={222} y={270} r={20} fill="#c9d7da" shade="#93a7b0" /><Dome x={248} y={270} r={14} fill="#b9c9cf" shade="#93a7b0" />
      <Water y={318} fill="#2f8f97" ripple="#8fd0c9" />
      <path d="M58 344Q70 366 110 366H206Q236 366 244 336Q230 354 200 354H112Q80 354 58 344Z" fill="#26232e" /><path d="M136 354V340H170V354Z" fill="#b83a34" />
    </>),
  },
  PMO: {
    sky: ["#ffd9a0", "#fff3d6"], sun: { x: 70, y: 150, r: 28, fill: "#fffbe8" },
    art: (<>
      <path d="M120 326L176 196L236 176L300 206L350 326Z" fill="#b98aa0" /><path d="M236 176L300 206L350 326H250Z" fill="#9b6f88" />
      <path d="M44 332V262H236V332Z" fill="#edc07c" /><path d="M150 332V262H236V332Z" fill="#d2a05c" />
      <Columns x={44} y={254} w={7} h={9} count={16} step={12.3} fill="#edc07c" />
      <Tower x={44} w={20} top={206} fill="#edc07c" shade="#c48e4c" cap="spire" capHeight={26} capFill="#a8703a" />
      <Tower x={216} w={20} top={206} fill="#edc07c" shade="#c48e4c" cap="spire" capHeight={26} capFill="#a8703a" />
      <Dome x={140} y={262} r={26} h={36} fill="#5fa3a0" shade="#427f80" />
      <Arches x={74} y={332} w={18} h={40} count={5} gap={14} fill="#8b5a3a" />
      <Ground fill="#7d9a55" />
      <Palm x={26} y={344} h={86} trunk="#7a4a2a" leaf="#2f6b48" /><Palm x={268} y={346} h={74} trunk="#7a4a2a" leaf="#3b7d55" />
    </>),
  },
  FLR: {
    sky: ["#ffcfae", "#fff0d2"], sun: { x: 236, y: 166, r: 26, fill: "#fffbea" },
    art: (<>
      <Hills y={318} height={34} width={300} fill="#a8b184" />
      <Houses width={40} heights={[34, 48, 40]} colors={["#f0cf98", "#e6b67c", "#f6dfb6"]} roof="#b65a38" />
      <path d="M96 332V244H206V332Z" fill="#fbf0df" /><path d="M150 332V244H206V332Z" fill="#e2cdb6" />
      <path d="M98 246Q102 164 150 146Q198 164 204 246Z" fill="#c9553a" /><path d="M150 146Q198 164 204 246H174Q176 186 150 146Z" fill="#a33f2a" />
      <path d="M124 246Q124 180 150 146Q176 180 176 246" stroke="#fbf0df" strokeWidth={4} fill="none" />
      <path d="M141 150V126H159V150ZM139 126L150 106L161 126Z" fill="#fbf0df" />
      {[112, 150, 188].map((x) => <circle key={x} cx={x} cy={266} r={8} fill="#8a6a62" />)}
      <Tower x={52} w={28} top={170} fill="#f7e6cf" shade="#d9bfa4" cap="flat" capHeight={8} capFill="#b65a38" />
      <Arches x={58} y={214} w={6} h={24} count={2} gap={4} fill="#8a6a62" /><Arches x={58} y={262} w={6} h={24} count={2} gap={4} fill="#8a6a62" />
      <Ground fill="#6f8c4a" />
    </>),
  },
  PSA: {
    sky: ["#a7dcf2", "#fdf2d6"], sun: { x: 66, y: 150, r: 26, fill: "#fffdf0" },
    art: (<>
      <Pines step={70} heights={[60, 76, 54]} fill="#7fa77c" />
      <path d="M190 332V276H292V332Z" fill="#fbf2e4" /><Dome x={240} y={276} r={34} h={36} fill="#b9c4c9" shade="#97a5ad" />
      <Arches x={198} y={332} w={12} h={34} count={5} gap={7} fill="#a8918a" />
      <g transform="rotate(7 130 332)">
        <Tower x={98} w={62} top={146} fill="#fffaf0" shade="#ddcfbe" /><Tower x={107} w={44} top={120} base={146} fill="#fffaf0" shade="#ddcfbe" />
        {[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><Arches x={101} y={172 + i * 28} w={7} h={20} count={5} gap={5} fill="#a8918a" /><path d={`M94 ${174 + i * 28}H164V${178 + i * 28}H94Z`} fill="#c9b6a3" /></g>)}
        <Arches x={112} y={142} w={7} h={15} count={3} gap={6} fill="#a8918a" />
      </g>
      <Ground fill="#5f9a50" />
    </>),
  },
  BLQ: {
    sky: ["#ffc4a4", "#ffeccf"], sun: { x: 232, y: 156, r: 26, fill: "#fff8e4" },
    art: (<>
      <Hills y={318} height={26} width={280} fill="#c08a80" />
      <Tower x={110} w={26} top={96} fill="#b3553a" shade="#8d3e2a" cap="flat" capHeight={7} capFill="#7a3424" /><path d="M116 89V74H130V89Z" fill="#8d3e2a" />
      <g transform="rotate(5 186 332)"><Tower x={170} w={30} top={196} fill="#c46a48" shade="#9a4a31" cap="flat" capHeight={6} capFill="#7a3424" /></g>
      <Houses width={46} heights={[52, 64, 46]} colors={["#e9a05f", "#d9744f", "#f0bd7c"]} roof="#8d3e2a" />
      <Ground fill="#a9604a" /><Arches x={LEFT} y={332} w={18} h={26} count={90} gap={5} fill="#6e3a30" />
    </>),
  },
  TRN: {
    sky: ["#bcd3f0", "#ffe9dc"], sun: { x: 66, y: 146, r: 24, fill: "#fffaf0" },
    art: (<>
      <Peaks y={318} heights={[120, 90, 138]} width={130} fill="#8ea6cb" snow="#fff" />
      <Blocks heights={[42, 56, 48]} width={48} fill="#d8b48c" />
      <path d="M104 332V240H196V332Z" fill="#e9dccb" /><path d="M150 332V240H196V332Z" fill="#c9b8a5" />
      <path d="M100 242Q110 186 142 158H158Q190 186 200 242Z" fill="#8b8f9c" /><path d="M150 158H158Q190 186 200 242H150Z" fill="#6b6f80" />
      <path d="M140 158V142H160V158ZM144 142L150 66L156 142Z" fill="#c9b8a5" />
      <Columns x={106} y={250} w={5} h={34} count={8} step={12} fill="#8b7a6c" />
      <Ground fill="#64835a" />
    </>),
  },
  BCN: {
    sky: ["#8fd3e8", "#ffe6c0"], sun: { x: 60, y: 160, r: 28, fill: "#fffbe6" },
    art: (<>
      <Blocks heights={[38, 50, 44, 58]} width={50} fill="#d9a88a" />
      {[[74, 170], [102, 134], [176, 134], [204, 170]].map(([x, top], i) => (
        <g key={x}>
          <path d={`M${x - 4} 332Q${x - 2} ${top + 60} ${x + 11} ${top}Q${x + 24} ${top + 60} ${x + 26} 332Z`} fill={i < 2 ? "#c98f58" : "#a9713f"} />
          <path d={`M${x + 7} ${top + 6}L${x + 11} ${top - 18}L${x + 15} ${top + 6}Z`} fill="#c8402f" /><circle cx={x + 11} cy={top - 18} r={4} fill="#f2c14e" />
          <path d={[0, 1, 2, 3, 4].map((r) => `M${x + 8} ${top + 34 + r * 18}h6v10h-6Z`).join("")} fill="#6f4526" />
        </g>
      ))}
      <path d="M134 332Q136 170 151 92Q166 170 168 332Z" fill="#ddab74" /><path d="M151 92Q166 170 168 332H151Z" fill="#b98350" /><path d="M149 94V74M143 81H155" stroke="#f2c14e" strokeWidth={4} />
      <path d="M90 332V286L151 246L212 286V332Z" fill="#c98f58" /><path d="M108 332V304Q120 280 132 304V332ZM140 332V296Q151 268 162 296V332ZM170 332V304Q182 280 194 304V332Z" fill="#5f3a22" />
      <Ground y={332} fill="#4d8a5c" /><Trees y={352} step={46} r={11} fill="#35704a" trunk="#5f3a22" />
    </>),
  },
  MAD: {
    sky: ["#a9d0f2", "#ffe9c4"], sun: { x: 236, y: 150, r: 28, fill: "#fffbe6" },
    art: (<>
      <Blocks heights={[92, 118, 80, 128, 100]} width={52} fill="#d9b9a0" />
      <path d="M104 332V206Q104 192 150 192Q196 192 196 206V332Z" fill="#fff3e0" /><path d="M156 192Q196 192 196 206V332H156Z" fill="#e0c9ae" />
      <path d="M116 192V160H184V192Z" fill="#fff3e0" /><path d="M156 192V160H184V192Z" fill="#e0c9ae" />
      <Dome x={150} y={160} r={32} h={42} fill="#4b5a72" shade="#364257" finial={0} /><path d="M150 118V92M150 104L132 92M150 104L170 88" stroke="#d9a531" strokeWidth={5} />
      <path d="M112 160Q150 146 188 160" stroke="#d9a531" strokeWidth={4} fill="none" />
      <Columns x={114} y={214} w={6} h={84} count={6} step={13.4} fill="#b99c80" /><Arches x={140} y={332} w={20} h={26} count={1} gap={0} fill="#6f5648" />
      <Ground fill="#8a7a78" />
    </>),
  },
  SVQ: {
    sky: ["#ffcf8f", "#fff2d4"], sun: { x: 70, y: 160, r: 30, fill: "#fffbe6" },
    art: (<>
      <Houses width={50} heights={[44, 56, 48]} colors={["#fffaf0", "#f8d58e", "#fff3e2"]} roof="#c06a3c" window="#8a5a44" />
      <Tower x={122} w={56} top={176} fill="#e3a868" shade="#c4854a" cap="flat" capHeight={7} capFill="#a9683a" />
      <Tower x={130} w={40} top={136} base={170} fill="#f3d2a0" shade="#d3a870" cap="flat" capHeight={5} capFill="#a9683a" />
      <Tower x={138} w={24} top={112} base={132} fill="#f3d2a0" shade="#d3a870" cap="dome" capHeight={16} capFill="#c4854a" /><path d="M150 97V78M150 80L160 88" stroke="#5f3a22" strokeWidth={4} />
      <Arches x={136} y={166} w={6} h={22} count={3} gap={5} fill="#6f4526" /><Arches x={142} y={222} w={7} h={24} count={2} gap={3} fill="#6f4526" /><Arches x={142} y={272} w={7} h={24} count={2} gap={3} fill="#6f4526" />
      <Ground fill="#d98f52" /><Trees y={350} step={54} r={14} fill="#3f7a4a" trunk="#6f4526" /><Palm x={52} y={350} h={120} trunk="#7a4a2a" leaf="#2f6b48" />
    </>),
  },
  VLC: {
    sky: ["#8fd8ee", "#fdf4da"], sun: { x: 232, y: 130, r: 26, fill: "#fffdf0" },
    art: (<>
      <Blocks heights={[30, 44, 36]} width={60} fill="#b9d3da" />
      <path d="M-20 322Q30 214 132 214Q190 214 214 322Z" fill="#ffffff" /><path d="M60 322Q80 246 132 246Q176 246 190 322Z" fill="#4a7f98" />
      <path d="M96 322Q104 262 132 246M124 322V247M152 322Q150 270 140 247" stroke="#fff" strokeWidth={4} fill="none" />
      <path d="M200 322Q214 150 306 128Q262 200 276 322Z" fill="#f4f8f8" /><path d="M306 128Q262 200 276 322H250Q240 220 306 128Z" fill="#c9d8dc" />
      <Water y={320} fill="#35a6bd" ripple="#a5e2e6" />
    </>),
  },
  AGP: {
    sky: ["#9adcf0", "#fff0cc"], sun: { x: 232, y: 146, r: 30, fill: "#fffbe6" },
    art: (<>
      <path d="M-160 326Q40 200 150 208Q270 214 460 326Z" fill="#8f9c5e" />
      <path d="M52 238V206H66V194H84V206H120V186H142V206H186V196H206V214H236V250H52Z" fill="#dcae74" /><path d="M150 206H186V196H206V214H236V250H150Z" fill="#bd8c54" />
      <Columns x={54} y={200} w={5} h={8} count={8} step={9} fill="#dcae74" />
      <Houses width={42} heights={[40, 54, 46]} base={334} colors={["#fffaf0", "#fde4bb", "#fff"]} roof="#c8693f" window="#5f8f9c" />
      <Water y={332} fill="#1f9fb8" ripple="#9ee0e2" /><Shore y={374} fill="#f3dba4" /><Palm x={44} y={384} h={128} trunk="#8a5636" leaf="#2f7a52" /><Palm x={262} y={386} h={96} trunk="#8a5636" leaf="#3b8a5e" />
    </>),
  },
  ALC: {
    sky: ["#a4def0", "#fff1d0"], sun: { x: 60, y: 140, r: 26, fill: "#fffce9" },
    art: (<>
      <path d="M36 330L74 226L110 196H214L240 246L286 330Z" fill="#d6a566" /><path d="M170 196H214L240 246L286 330H190Z" fill="#b5834a" />
      <path d="M104 200V170H118V178H134V160H158V178H186V168H206V200Z" fill="#e9c68e" /><path d="M158 200V178H186V168H206V200Z" fill="#c79c60" />
      <Blocks heights={[48, 66, 40, 58]} width={40} base={330} fill="#fff4e0" /><Water y={326} fill="#1b98b4" ripple="#9ee0e2" />
      <Shore y={370} fill="#f5dfac" /><Palm x={34} y={380} h={112} trunk="#8a5636" leaf="#2f7a52" /><Palm x={262} y={382} h={130} trunk="#8a5636" leaf="#2f7a52" />
    </>),
  },
  BIO: {
    sky: ["#c3d4e4", "#f7ead9"], sun: { x: 62, y: 150, r: 22, fill: "#fffdf4" },
    art: (<>
      <Hills y={320} height={56} width={340} fill="#7fa383" />
      <path d="M14 324L22 262Q66 276 104 250L96 324Z" fill="#c9d0d8" /><path d="M204 324L196 236Q246 262 292 236L282 324Z" fill="#9aa6b6" />
      <path d="M70 324L58 214Q112 236 158 190L150 324Z" fill="#e6eaee" /><path d="M150 324L140 176Q190 214 238 176L214 324Z" fill="#b3bdca" />
      <path d="M100 324L112 158Q140 190 186 142Q172 230 190 324Z" fill="#f4f6f7" /><path d="M186 142Q172 230 190 324H150Q146 220 186 142Z" fill="#cdd5dd" />
      <path d="M22 262Q66 276 104 250L103 258Q64 286 21 272ZM196 236Q246 262 292 236L290 246Q246 272 197 246Z" fill="#7f8da0" /><path d="M118 324V284H164V324Z" fill="#55708c" />
      <Water y={322} fill="#4d8796" ripple="#a8cfd2" />
    </>),
  },
  PMI: {
    sky: ["#a0dcf0", "#ffeccb"], sun: { x: 234, y: 150, r: 28, fill: "#fffbe6" },
    art: (<>
      <Hills y={322} height={44} width={360} fill="#9fb58c" />
      <path d="M36 324V250L60 238V218H240V238L264 250V324Z" fill="#efc88c" /><path d="M150 324V218H240V238L264 250V324Z" fill="#d4a463" />
      <path d="M110 218V186L150 158L190 186V218Z" fill="#efc88c" /><path d="M150 158L190 186V218H150Z" fill="#d4a463" /><circle cx={150} cy={198} r={12} fill="#6f5a78" />
      {[36, 62, 88, 114, 140, 166, 192, 218, 244].map((x) => <path key={x} d={`M${x} 324V236L${x + 5} 214L${x + 10} 236V324Z`} fill={x < 150 ? "#fbdcaa" : "#bd8a4c"} />)}
      <path d="M104 218V158L110 138L116 158V218ZM184 218V158L190 138L196 158V218Z" fill="#fbdcaa" />
      <Water y={322} fill="#1f9fb8" ripple="#a5e2e6" /><Palm x={18} y={330} h={90} trunk="#8a5636" leaf="#2f7a52" /><Boat x={222} y={356} hull="#2f5d82" sail="#fff" />
    </>),
  },
  OPO: {
    sky: ["#ffc99a", "#fff0d0"], sun: { x: 150, y: 236, r: 30, fill: "#fffaf0" },
    art: (<>
      <Houses from={-880} count={24} width={40} heights={[96, 118, 84]} base={326} colors={["#e98a5e", "#f5cf86", "#6d9bb0", "#d96a55"]} roof="#a8442e" />
      <Houses from={250} count={24} width={40} heights={[90, 112, 80]} base={326} colors={["#f5cf86", "#d96a55", "#fbead0"]} roof="#a8442e" />
      <g stroke="#3e5872" fill="none"><path d={`M${LEFT} 190H1200`} strokeWidth={9} /><path d="M34 314Q150 90 266 314" strokeWidth={8} /><path d="M54 314Q150 124 246 314" strokeWidth={4} /><path d="M34 304H266" strokeWidth={6} />
        <path d="M66 262V194M92 230V194M208 230V194M234 262V194M92 230V304M120 206V304M150 202V304M180 206V304M208 230V304" strokeWidth={3} /></g>
      <Water y={320} fill="#2f7f98" ripple="#93c9cf" /><path d="M96 350Q150 370 208 346L196 362H108Z" fill="#5a2f20" /><path d="M146 352V304H184V340Z" fill="#fbead0" />
    </>),
  },
  FAO: {
    sky: ["#8ed9f0", "#fff0cf"], sun: { x: 66, y: 150, r: 28, fill: "#fffce9" },
    art: (<>
      <Water y={280} fill="#1aa3b8" ripple="#a5e6e6" />
      <path d="M168 346V236L190 204L330 190L1200 176V346Z" fill="#e8a75c" /><path d="M168 262L330 244L1200 236V268L330 276L168 290Z" fill="#cf8440" />
      <path d="M206 346V306Q228 268 250 306V346Z" fill="#1b8ea6" />
      <path d="M58 340Q54 250 76 222Q104 212 116 238Q126 290 122 340Z" fill="#e8a75c" /><path d="M96 216Q112 222 116 238Q126 290 122 340H98Z" fill="#cf8440" />
      <path d="M190 204L330 190L1200 176V188L330 202L196 214Z" fill="#7f9c4f" /><Shore y={352} fill="#f9e0a6" />
    </>),
  },
  SKG: {
    sky: ["#ffbfa3", "#ffeccd"], sun: { x: 62, y: 190, r: 30, fill: "#fff8e2" },
    art: (<>
      <Blocks heights={[52, 66, 46, 60]} width={46} base={322} fill="#e9b49a" />
      <Tower x={108} w={84} top={184} base={328} fill="#fff6e6" shade="#dccab4" /><Columns x={106} y={174} w={10} h={12} count={6} step={15.6} fill="#fff6e6" />
      <Tower x={128} w={44} top={150} base={184} fill="#fff6e6" shade="#dccab4" /><Columns x={127} y={142} w={7} h={9} count={5} step={9.8} fill="#fff6e6" />
      <path d="M150 142V112H172L166 119L172 126H150" stroke="#8a7a70" strokeWidth={2} fill="#2f6fa0" />
      <Arches x={122} y={222} w={8} h={18} count={3} gap={18} fill="#7a6a66" /><Arches x={122} y={272} w={8} h={18} count={3} gap={18} fill="#7a6a66" />
      <Water y={324} fill="#2c86a6" ripple="#9bd0da" />
    </>),
  },
  JTR: {
    sky: ["#7cc8ee", "#fdeed6"], sun: { x: 232, y: 176, r: 30, fill: "#fffbe8" },
    art: (<>
      <Ground y={286} fill="#1f7fb5" /><path d="M200 286Q260 262 340 270T560 286Z" fill="#8a7fa8" />
      <path d="M-900 220H40Q120 230 170 280L206 420H-900Z" fill="#a9705a" />
      <g fill="#fff">{Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${-908 + i * 58} ${236 + (i % 3) * 14}h58V420h-58Z`} fill={i % 2 ? "#dfe8f0" : "#fff"} />)}<rect x={14} y={250} width={56} height={150} /><rect x={62} y={286} width={62} height={114} /><rect x={112} y={322} width={52} height={78} /></g>
      <g fill="#cfdde8"><rect x={52} y={250} width={18} height={150} /><rect x={104} y={286} width={20} height={114} /><rect x={146} y={322} width={18} height={78} /></g>
      <Dome x={36} y={250} r={28} h={34} fill="#2f7fc4" shade="#2263a0" /><Dome x={92} y={286} r={24} h={28} fill="#2f7fc4" shade="#2263a0" />
      <Arches x={74} y={336} w={12} h={26} count={2} gap={8} fill="#2263a0" /><Arches x={126} y={362} w={12} h={24} count={1} gap={6} fill="#2263a0" /><Arches x={24} y={300} w={12} h={26} count={1} gap={0} fill="#2263a0" />
      <Boat x={232} y={326} hull="#fff" sail="#fff" />
      {Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${-888 + i * 58} ${268 + (i % 3) * 14}h12v16h-12ZM${-872 + i * 58} 372v-22a9 9 0 0 1 18 0v22Z`} fill="#2f78b8" />)}
    </>),
  },
  SPU: {
    sky: ["#9ad9ef", "#ffeccb"], sun: { x: 236, y: 140, r: 26, fill: "#fffce9" },
    art: (<>
      <Peaks y={314} heights={[92, 116, 78]} width={170} fill="#a9b3bd" />
      <Houses width={44} heights={[50, 64, 56]} base={326} colors={["#fbeed8", "#f3dcb8", "#fff5e4"]} roof="#cb6a42" window="#8a7a6c" />
      <Tower x={130} w={40} top={156} base={326} fill="#fff3de" shade="#dcc7a6" /><Tower x={136} w={28} top={130} base={156} fill="#fff3de" shade="#dcc7a6" cap="spire" capHeight={44} capFill="#b98f5c" />
      {[0, 1, 2, 3].map((i) => <g key={i}><Arches x={136} y={192 + i * 36} w={7} h={24} count={3} gap={3} fill="#8a7a6c" /><path d={`M127 ${194 + i * 36}h46v4h-46Z`} fill="#b98f5c" /></g>)}
      <Water y={324} fill="#1f93b4" ripple="#9ee0e2" /><Palm x={62} y={332} h={64} trunk="#8a5636" leaf="#2f7a52" /><Palm x={222} y={332} h={64} trunk="#8a5636" leaf="#2f7a52" /><Boat x={90} y={360} hull="#c8402f" sail="#fff" />
    </>),
  },
  DBV: {
    sky: ["#8fd3ec", "#ffe9c8"], sun: { x: 58, y: 146, r: 26, fill: "#fffce9" },
    art: (<>
      <Hills y={300} height={70} width={460} fill="#8fa57a" />
      <Houses width={36} heights={[60, 76, 66, 84]} base={310} colors={["#fdf0da", "#f7e2c0"]} roof="#d0603a" window="#a98a70" />
      <Dome x={196} y={226} r={18} h={24} fill="#8fa3ad" shade="#6f8590" /><path d="M178 226H214V310H178Z" fill="#fff3de" />
      <path d="M-900 330V270H1200V330Z" fill="#e8d0a4" /><Columns x={-900} y={262} w={9} h={10} count={130} step={16} fill="#e8d0a4" />
      <Tower x={78} w={66} top={222} base={336} fill="#f0dcb4" shade="#cdb082" /><Columns x={76} y={212} w={9} h={12} count={5} step={15.4} fill="#f0dcb4" />
      <path d="M-900 326Q-300 318 40 330T1200 326V350H-900Z" fill="#a58a66" /><Water y={340} fill="#1a86ad" ripple="#93d3de" />
    </>),
  },
  ZAG: {
    sky: ["#bcd9ee", "#ffe8d2"], sun: { x: 62, y: 150, r: 24, fill: "#fffaf0" },
    art: (<>
      <Hills y={318} height={48} width={360} fill="#8fb08a" />
      <Tower x={98} w={36} top={190} fill="#f7e8cf" shade="#d9c4a4" cap="spire" capHeight={86} capFill="#7f9c92" /><Tower x={166} w={36} top={190} fill="#f7e8cf" shade="#d9c4a4" cap="spire" capHeight={86} capFill="#66857b" />
      <path d="M130 332V226L150 200L170 226V332Z" fill="#efdcbd" /><circle cx={150} cy={246} r={9} fill="#7a6272" /><Arches x={140} y={332} w={20} h={42} count={1} gap={0} fill="#7a6272" />
      <Arches x={110} y={240} w={10} h={34} count={1} gap={0} fill="#7a6272" /><Arches x={178} y={240} w={10} h={34} count={1} gap={0} fill="#7a6272" />
      <Houses from={-880} count={24} width={40} heights={[42, 54]} colors={["#f3c987", "#e59a78"]} roof="#b4553a" /><Houses from={208} count={24} width={40} heights={[54, 42]} colors={["#f3c987", "#a9c0b0"]} roof="#b4553a" />
      <Ground fill="#5f8c5a" />
    </>),
  },
  BEG: {
    sky: ["#c6cfee", "#ffe2d2"], sun: { x: 60, y: 160, r: 26, fill: "#fff8ee" },
    art: (<>
      <Blocks heights={[40, 58, 46]} width={54} fill="#b9aec8" />
      <path d="M62 332V254H238V332Z" fill="#fffaf2" /><path d="M150 332V254H238V332Z" fill="#dcd6dc" />
      <Dome x={92} y={254} r={26} h={30} fill="#7fb0a4" shade="#5c8d82" /><Dome x={208} y={254} r={26} h={30} fill="#7fb0a4" shade="#5c8d82" />
      <path d="M104 254V212H196V254Z" fill="#fffaf2" /><path d="M150 254V212H196V254Z" fill="#dcd6dc" /><Dome x={150} y={212} r={50} h={56} fill="#7fb0a4" shade="#5c8d82" finial={0} />
      <path d="M150 158V126M141 136H159" stroke="#d9a531" strokeWidth={5} /><Arches x={110} y={248} w={9} h={26} count={6} gap={5} fill="#7a7390" /><Arches x={126} y={332} w={16} h={48} count={2} gap={16} fill="#7a7390" />
      <Ground fill="#5f8f63" />
    </>),
  },
  SOF: {
    sky: ["#b7dcec", "#ffeacb"], sun: { x: 238, y: 140, r: 26, fill: "#fffce9" },
    art: (<>
      <Peaks y={318} heights={[98, 74]} width={260} fill="#8fa8bf" />
      <path d="M50 332V262H250V332Z" fill="#fbf0dc" /><path d="M150 332V262H250V332Z" fill="#dfccb0" />
      <Dome x={76} y={262} r={22} h={24} fill="#6fae96" shade="#4f8c76" /><Dome x={224} y={262} r={22} h={24} fill="#6fae96" shade="#4f8c76" /><Dome x={114} y={246} r={22} h={28} fill="#6fae96" shade="#4f8c76" /><Dome x={196} y={246} r={20} h={28} fill="#6fae96" shade="#4f8c76" />
      <path d="M92 246H214V264H92Z" fill="#fbf0dc" /><path d="M126 246V196H182V246Z" fill="#fff6e4" /><Dome x={154} y={196} r={32} h={40} fill="#f0bd3e" shade="#cc9524" finial={26} />
      <Arches x={132} y={240} w={7} h={26} count={4} gap={6} fill="#7a6272" /><Arches x={70} y={332} w={18} h={42} count={6} gap={10} fill="#8d7683" /><Ground fill="#75915a" />
    </>),
  },
  OTP: {
    sky: ["#c9d9f0", "#ffe7d0"], sun: { x: 62, y: 150, r: 24, fill: "#fffaf0" },
    art: (<>
      <Trees y={334} step={62} r={26} fill="#86a87e" trunk="#6f5a48" />
      <path d="M26 332V278H274V332Z" fill="#f3e6d0" /><path d="M62 278V246H238V278ZM98 246V214H202V246ZM122 214V192H178V214Z" fill="#fbf1de" />
      <path d="M150 332V192H178V214H202V246H238V278H274V332Z" fill="#d8c6a8" />
      <path d="M58 278h184v4H58ZM94 246h112v4H94ZM118 214h64v4h-64Z" fill="#a9957a" />
      <Columns x={34} y={290} w={6} h={42} count={18} step={13.3} fill="#a9957a" /><Columns x={70} y={254} w={5} h={20} count={13} step={13} fill="#a9957a" /><Columns x={106} y={222} w={5} h={20} count={7} step={14} fill="#a9957a" />
      <Ground fill="#6f9a5a" /><path d="M134 332H166L206 440H94Z" fill="#d8d3c6" />
    </>),
  },
  MLA: {
    sky: ["#93d6ee", "#ffeec9"], sun: { x: 64, y: 150, r: 28, fill: "#fffce9" },
    art: (<>
      <Blocks heights={[64, 82, 72, 94, 68]} width={36} base={320} fill="#ecc78c" />
      <path d="M112 320V214H206V320Z" fill="#f3d6a2" /><path d="M160 320V214H206V320Z" fill="#d6ae70" /><Dome x={160} y={214} r={44} h={58} fill="#e6bd80" shade="#c49754" /><path d="M160 156V134M154 141H166" stroke="#a8773a" strokeWidth={4} />
      <Tower x={82} w={22} top={180} base={320} fill="#f3d6a2" shade="#d6ae70" cap="spire" capHeight={86} capFill="#c49754" />
      <path d="M-900 346V292H1200V346Z" fill="#dcae6c" /><Arches x={-890} y={346} w={16} h={30} count={52} gap={24} fill="#a87a42" />
      <Water y={340} fill="#1b8fb4" ripple="#93d3de" /><path d="M176 366Q214 384 262 360L250 378H190Z" fill="#2f6fb0" /><path d="M176 366L262 360L258 366L182 372Z" fill="#f2c14e" />
    </>),
  },
  LCA: {
    sky: ["#97d9ef", "#fff0cd"], sun: { x: 232, y: 146, r: 28, fill: "#fffce9" },
    art: (<>
      <path d="M44 334V256H112V230H196V256H256V334Z" fill="#ecc78c" /><path d="M150 334V230H196V256H256V334Z" fill="#cfa160" />
      <Tower x={62} w={38} top={166} base={334} fill="#f5dcae" shade="#d3a968" cap="flat" capHeight={5} capFill="#b98a4c" /><Arches x={70} y={200} w={8} h={24} count={2} gap={6} fill="#7a5a40" /><Arches x={70} y={244} w={8} h={24} count={2} gap={6} fill="#7a5a40" />
      <path d="M68 161Q81 142 94 161Z" fill="#d3a968" />{[130, 160, 190].map((x) => <Dome key={x} x={x} y={230} r={14} h={14} fill="#f5dcae" shade="#cfa160" finial={0} />)}
      <Arches x={122} y={334} w={16} h={44} count={5} gap={10} fill="#7a5a40" /><Ground fill="#cdb67c" /><Shore y={358} fill="#f1d9a4" />
      <Palm x={26} y={350} h={132} trunk="#8a5636" leaf="#2f7a52" /><Palm x={268} y={354} h={116} trunk="#8a5636" leaf="#3b8a5e" /><Cypress x={222} y={336} h={82} fill="#3f6b45" />
    </>),
  },
};
