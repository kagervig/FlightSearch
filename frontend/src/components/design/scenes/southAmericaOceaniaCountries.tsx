/** Country scenes for airports in Central and South America, the Caribbean, Australia and New Zealand whose city has no landmark scene. */

import { Arches, Boat, Cactus, Dome, Ground, Hills, Houses, Palm, Peaks, Pines, Shore, Tower, Trees, Water, type Scene } from "./sceneParts";

export const SOUTH_AMERICA_OCEANIA_COUNTRIES: Record<string, Scene> = {
  "brazil-amazon": {
    sky: ["#b5e0d3", "#fff0c4"], sun: { x: 236, y: 130, r: 30, fill: "#fffce9" },
    art: (<>
      <Trees y={290} step={34} r={30} fill="#6fae78" trunk="#5a4030" /><Trees y={312} from={-880} step={46} r={32} fill="#4a9058" trunk="#4a3a30" /><Ground y={300} fill="#3f7f4c" /><path d="M120 300Q180 330 120 356T160 420H290Q220 388 236 356T170 300Z" fill="#a58a5a" /><path d="M138 372Q176 388 220 368L208 382H150Z" fill="#5a3826" /><path d="M-900 0V76Q-300 110 -40 64Q40 60 96 0Z" fill="#2f6b42" /><path d="M20 60Q26 140 14 210" stroke="#5a4030" strokeWidth={7} fill="none" /><g transform="translate(66 172)"><path d="M-16 0Q-18 -34 4 -40Q26 -40 24 -14Q22 14 4 26L-4 62L-14 60L-8 24Q-16 14 -16 0Z" fill="#d9402f" /><path d="M-14 -4Q-2 -14 8 4Q8 20 -4 40L-10 38Q-16 14 -14 -4Z" fill="#2f7fc4" /><path d="M-14 -4Q-4 -12 4 -2L-12 10Z" fill="#f2c93e" /><path d="M20 -34Q36 -32 30 -14Q26 -20 18 -20Z" fill="#2a2430" /><circle cx={12} cy={-28} r={5} fill="#fff" /><circle cx={13} cy={-28} r={2} fill="#2a2430" /></g><path d="M-40 188H110" stroke="#5a4030" strokeWidth={9} /><Palm x={274} y={400} h={130} trunk="#5a4030" leaf="#2f7a4a" />
    </>),
  },
  "brazil-falls": {
    sky: ["#8fd3ec", "#fff0d0"], sun: { x: 232, y: 74, r: 26, fill: "#fffce9" },
    art: (<>
      <Trees y={176} step={30} r={18} fill="#6fae6c" trunk="#4f7a4c" /><Trees y={184} from={-886} step={38} r={14} fill="#4f945a" trunk="#3f6b45" />
      <path d="M-900 172H1200V330H-900Z" fill="#5a4a40" />
      <path d="M-900 172H1200V182H-900Z" fill="#5fb0be" />
      {[[-420, 150], [-240, 110], [-100, 100], [22, 62], [92, 116], [216, 60], [300, 110], [440, 140], [610, 120]].map(([x, w]) => <g key={x}><path d={`M${x} 180Q${x + w / 2} 172 ${x + w} 180L${x + w + 5} 326H${x - 5}Z`} fill="#fff" /><path d={[0.14, 0.32, 0.52, 0.7, 0.88].map((t, i) => `M${x + w * t} ${186 + (i % 3) * 8}V${296 - (i % 2) * 24}`).join("")} stroke="#b5deea" strokeWidth={5} strokeLinecap="round" /></g>)}
      <path d="M-900 262Q-400 238 -60 256Q30 262 74 330H-900ZM1200 262Q600 236 340 254Q256 262 226 330H1200Z" fill="#3f8a50" />
      {[[-150, 60], [-60, 50], [4, 36], [262, 40], [330, 54], [420, 50]].map(([x, w]) => <path key={x} d={`M${x} 268Q${x + w / 2} 260 ${x + w} 268L${x + w + 4} 342H${x - 4}Z`} fill="#f4fbfc" />)}
      <path d="M-20 330A128 128 0 0 1 236 330" stroke="#ee6f6a" strokeWidth={6} fill="none" opacity={0.7} transform="translate(42 6)" /><path d="M-14 330A122 122 0 0 1 230 330" stroke="#f5cf4a" strokeWidth={6} fill="none" opacity={0.7} transform="translate(42 6)" /><path d="M-8 330A116 116 0 0 1 224 330" stroke="#5fb5d9" strokeWidth={6} fill="none" opacity={0.7} transform="translate(42 6)" />
      <Water y={330} fill="#3f9cae" ripple="#d6f0f4" /><g fill="#fff" opacity={0.85}><ellipse cx={150} cy={328} rx={92} ry={18} /><ellipse cx={104} cy={314} rx={34} ry={16} /><ellipse cx={184} cy={312} rx={40} ry={18} /><ellipse cx={-60} cy={336} rx={90} ry={12} /><ellipse cx={360} cy={336} rx={100} ry={12} /></g>
      <path d="M340 376Q240 356 150 372L150 379Q240 366 340 388Z" fill="#5a4030" />
      <g transform="translate(214 330)"><path d="M10 30L26 74L34 70L24 26Z" fill="#1f1f28" /><path d="M-14 -4Q-18 28 6 38Q28 38 26 14Q22 -14 4 -24Z" fill="#23232e" /><circle cx={-2} cy={-20} r={16} fill="#23232e" /><path d="M-14 -12Q-16 8 -4 10Q8 6 8 -10Q0 -20 -14 -12Z" fill="#fffaf0" /><path d="M-12 -30Q-46 -38 -56 -8Q-38 -18 -12 -12Z" fill="#f59a23" /><path d="M-56 -8Q-54 -20 -47 -26Q-46 -18 -48 -12Z" fill="#23232e" /><circle cx={-3} cy={-23} r={5} fill="#5fb5d9" /><circle cx={-3} cy={-23} r={2.5} fill="#16161e" /><path d="M0 38V46M8 38V46" stroke="#f59a23" strokeWidth={4} /></g>
      <path d="M-40 420Q-20 350 34 344Q16 372 24 420ZM10 420Q30 372 80 372Q56 390 60 420ZM330 420Q312 372 262 384Q288 396 284 420Z" fill="#2f7a48" />
    </>),
  },
  "brazil-beach": {
    sky: ["#93e0ec", "#ffebc4"], sun: { x: 60, y: 130, r: 30, fill: "#fffce9" },
    art: (<>
      <path d="M150 296Q220 250 300 252T560 296Z" fill="#6fa878" /><Water y={290} fill="#18a8b0" ripple="#baf0ea" /><path d="M56 334H172L160 344H68Z" fill="#a5703f" /><path d="M112 334V244Q168 280 178 326Q142 320 112 330Z" fill="#f2803f" /><path d="M112 262Q148 284 160 304L112 306Z" fill="#fff3da" /><Shore y={352} fill="#fbe3ae" /><path d="M-900 348Q-300 332 60 352T640 346T1200 350" stroke="#fff" strokeWidth={5} fill="none" /><Palm x={238} y={392} h={190} trunk="#7a4a2a" leaf="#2f7a4c" /><Palm x={274} y={396} h={130} trunk="#7a4a2a" leaf="#3b8a5e" />
    </>),
  },
  "brazil-highlands": {
    sky: ["#ffc99a", "#fff0c4"], sun: { x: 236, y: 160, r: 32, fill: "#fff8e0" },
    art: (<>
      <path d="M-900 306V230H-120L-90 210H40L66 236V306ZM180 306V250L200 226H360L380 246H1200V306Z" fill="#c4754f" /><path d="M20 210H40L66 236V306H30ZM200 226L180 250V306H216Z" fill="#9c5539" /><Ground y={302} fill="#a8a84a" /><path d="M150 306Q196 326 150 346T180 420H250Q210 380 226 350T176 306Z" fill="#5fa5b0" />{[[60, 350, 100], [104, 340, 70], [268, 356, 110], [-40, 346, 90]].map(([x, y, h]) => <g key={x}><path d={`M${x - 3} ${y}V${y - h}h6V${y}Z`} fill="#7a5a40" />{[-70, -35, 0, 35, 70].map((a) => <path key={a} d={`M${x} ${y - h}q-9 -16 0 -32q9 16 0 32Z`} fill="#4f8a48" transform={`rotate(${a} ${x} ${y - h})`} />)}</g>)}<path d="M148 372q-4 -8 6 -12l24 -2q12 -12 22 -10l-4 6q-6 8 -12 12l2 14h-4l-4 -12h-16l-2 12h-4Z" fill="#8a5a34" />
    </>),
  },
  "argentina-patagonia": {
    sky: ["#a5c9f0", "#ffd9cc"], sun: { x: 60, y: 120, r: 24, fill: "#fff6ea" },
    art: (<>
      <path d="M-300 300L-60 210L20 240L70 176L92 196L118 110L140 84L160 124L182 104L202 176L226 156L262 226L420 200L700 300Z" fill="#8a86a8" /><path d="M140 84L160 124L182 104L202 176L226 156L262 226L420 200L700 300H200Q190 200 140 84Z" fill="#6b6890" /><path d="M118 110L140 84L160 124L150 140L138 122L124 146ZM182 104L202 176L190 164L178 136ZM70 176L92 196L84 212L70 202L56 212Z" fill="#fff" /><path d="M-900 300V268H-40L-20 256L10 266L40 252L70 268L104 254L140 268L176 254L210 268L240 256L270 268H1200V300Z" fill="#e6f5fb" /><path d="M-10 268V300M30 262V300M72 268V300M118 262V300M160 262V300M206 268V300M248 262V300" stroke="#a5d3e8" strokeWidth={5} /><Water y={298} fill="#3f9ab8" ripple="#d3f0f5" /><path d="M60 334L74 318L100 322L110 336ZM196 346L212 332L236 338L244 348Z" fill="#fff" /><Shore y={368} fill="#c98a3f" /><path d="M150 392q-2 -26 6 -28h26q8 -22 12 -36l8 -2l4 8l-8 2q-4 30 -10 38v18h-5v-16h-22v16Z" fill="#a5663a" />
    </>),
  },
  "argentina-pampas": {
    sky: ["#93c9f0", "#ffe6b8"], sun: { x: 60, y: 170, r: 34, fill: "#fff8e0" },
    art: (<>
      <Ground y={302} fill="#b5b052" /><path d="M208 302Q206 252 214 238H226Q234 252 232 302Z" fill="#7a5a40" /><ellipse cx={220} cy={226} rx={66} ry={30} fill="#5f8a48" /><Shore y={330} fill="#93a044" /><g transform="translate(110 380)"><path d="M-46 0V-30Q-48 -46 -30 -46H20L36 -68L50 -64L56 -52L42 -48L32 -28V0H25V-22H-32V0Z" fill="#6b3f28" /><path d="M-46 -40Q-60 -30 -54 -8L-48 -10Q-50 -28 -42 -32Z" fill="#3a2418" /><path d="M36 -68L20 -46L26 -42L42 -62Z" fill="#3a2418" /><path d="M-10 -44Q-14 -76 0 -80Q16 -76 12 -44Z" fill="#c8402f" /><path d="M-8 -46V-24H0V-46Z" fill="#26364a" /><circle cx={1} cy={-88} r={8} fill="#e0b08c" /><path d="M-16 -92H18L12 -96L8 -104H-6L-8 -96Z" fill="#26262e" /></g><Shore y={386} fill="#7a8a38" />
    </>),
  },
  "argentina-salta": {
    sky: ["#93c4f0", "#ffe3c4"], sun: { x: 236, y: 120, r: 28, fill: "#fffce9" },
    art: (<>
      <path d="M-900 320V220L-300 180L-60 230L60 150L150 200L250 130L400 200L800 170L1200 230V320Z" fill="#c4604a" /><path d="M-900 320V256L-300 216L-60 266L60 186L150 236L250 166L400 236L800 206L1200 266V320Z" fill="#e6a55f" /><path d="M-900 320V286L-300 246L-60 290L60 216L150 266L250 200L400 266L800 240L1200 290V320Z" fill="#a5a578" /><path d="M-900 320V310L-300 276L-60 312L60 246L150 296L250 234L400 296L800 272L1200 312V330Z" fill="#8f5a78" /><Ground y={318} fill="#d9a868" /><path d="M112 332V296H152V278L160 264L168 278V296H190V332Z" fill="#fffaf0" /><path d="M160 332V264L168 278V296H190V332Z" fill="#dcd0c0" /><path d="M126 332v-18h12v18Z" fill="#7a4a34" /><Cactus x={50} y={374} h={90} fill="#4f8060" /><Cactus x={246} y={380} h={120} fill="#4f8060" />
    </>),
  },
  "chile-moai": {
    sky: ["#ffb89a", "#ffeec4"], sun: { x: 60, y: 190, r: 34, fill: "#fff6d8" },
    art: (<>
      <Water y={290} fill="#3f86a5" ripple="#f3d3b5" /><path d="M-900 420V326Q-200 312 100 320T1200 306V420Z" fill="#8a9a4a" /><path d="M10 336H290V324H10Z" fill="#6b6060" />{[[46, 0.86], [106, 1.04], [170, 0.94], [234, 1.12]].map(([x, s]) => <g key={x} transform={`translate(${x} 326) scale(${s})`}><path d="M-24 0V-46L-18 -58L-22 -76L-18 -124Q0 -134 20 -124L22 -88L18 -58L24 -46V0Z" fill="#8a7a72" /><path d="M4 0V-129Q14 -128 20 -124L22 -88L18 -58L24 -46V0Z" fill="#6b5c58" /><path d="M-18 -104H22V-98L6 -96L10 -72H-6L-4 -96L-18 -98Z" fill="#54464a" /><path d="M-10 -64H12V-59H-10Z" fill="#54464a" /></g>)}<Shore y={360} fill="#6f8538" />
    </>),
  },
  "chile-atacama": {
    sky: ["#7fb0ee", "#ffd3b0"], sun: { x: 236, y: 120, r: 26, fill: "#fffce9" },
    art: (<>
      <path d="M-160 310Q50 250 126 160H164Q236 250 440 310Z" fill="#a5708a" /><path d="M126 160H164L184 188L160 184L146 194L130 184L108 190Z" fill="#fff" /><path d="M260 310Q320 260 352 220H376Q420 270 520 310Z" fill="#b5829a" /><Ground y={304} fill="#d98f5c" /><Shore y={322} fill="#c4754a" /><path d="M20 350Q150 330 290 348Q240 372 150 370T20 350Z" fill="#7fc4d0" /><path d="M20 350Q150 330 290 348" stroke="#fff" strokeWidth={5} fill="none" />{[[100, 362], [140, 372], [210, 360]].map(([x, y]) => <g key={x}><path d={`M${x} ${y}V${y - 26}M${x + 5} ${y}V${y - 26}`} stroke="#c8607a" strokeWidth={2} /><path d={`M${x - 10} ${y - 26}Q${x} ${y - 42} ${x + 14} ${y - 30}Q${x + 20} ${y - 44} ${x + 12} ${y - 52}Q${x + 16} ${y - 60} ${x + 24} ${y - 54}Q${x + 26} ${y - 36} ${x + 14} ${y - 24}Z`} fill="#f28aa5" /></g>)}
    </>),
  },
  "chile-patagonia": {
    sky: ["#b0c4e9", "#ffd6c4"], sun: { x: 44, y: 116, r: 24, fill: "#fff6ea" },
    art: (<>
      <Peaks y={296} heights={[96, 128, 84]} width={190} fill="#b5a9c0" snow="#fff" />
      <path d="M-300 304L-40 236L56 250L78 132L88 122L102 134L112 226L132 104L146 92L158 106L172 222L188 144L200 134L210 148L228 246L340 226L600 304Z" fill="#a5909c" /><path d="M88 122L102 134L112 226L104 252ZM146 92L158 106L172 222L160 252ZM200 134L210 148L228 246L340 226L600 304H214Z" fill="#84707f" />
      <path d="M78 132L88 122L102 134L104 154L97 146L91 162L84 150L74 158ZM132 104L146 92L158 106L161 130L152 120L146 142L138 126L128 132ZM188 144L200 134L210 148L213 166L206 158L200 174L193 162L184 166Z" fill="#fff" /><path d="M88 122L102 134L104 154L97 146L92 160ZM146 92L158 106L161 130L152 120L147 140ZM200 134L210 148L213 166L206 158L201 172Z" fill="#dfe6f2" />
      <path d="M-40 236L56 250L62 222L74 240L88 226L100 244L112 226L124 242L140 224L156 244L172 222L188 242L206 230L228 246L340 226L400 244L330 250L290 246L262 262L226 258L196 268L164 256L136 268L104 258L70 268L30 256L-10 260L-90 249Z" fill="#fff" />
      <Hills y={308} height={26} width={280} fill="#7f8a64" /><Water y={302} fill="#3f94b0" ripple="#c4e6ee" /><Shore y={352} fill="#c49a44" />{[[96, 384, 1], [196, 376, 0.8]].map(([x, y, s]) => <path key={x} transform={`translate(${x} ${y}) scale(${s})`} d="M-20 0q-2 -28 6 -30h28q8 -20 12 -36l8 -4l6 8l-8 4q-4 30 -12 38v20h-5v-18h-25v18Z" fill="#b5703f" />)}
    </>),
  },
  "colombia-coffee": {
    sky: ["#a5d9e2", "#ffecc4"], sun: { x: 60, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Hills y={286} height={100} width={360} fill="#8fb8a5" /><Hills y={306} height={84} width={420} fill="#5f9a62" />{[[42, 336, 150], [92, 326, 120], [246, 336, 164], [-50, 330, 130], [340, 334, 140]].map(([x, y, h]) => <g key={x}><path d={`M${x - 2} ${y}V${y - h}h5V${y}Z`} fill="#d9d0bd" /><g transform={`translate(${x} ${y - h}) scale(.55)`} fill="#3f8050"><path d="M0 0Q-26 -26 -50 4Q-24 -10 0 4ZM0 0Q26 -26 50 4Q24 -10 0 4ZM0 0Q-34 -2 -38 34Q-20 8 0 4ZM0 0Q34 -2 38 34Q20 8 0 4Z" /></g></g>)}<path d="M136 330V292H214V330Z" fill="#fffaf0" /><path d="M126 294L142 270H208L224 294Z" fill="#c4503a" /><path d="M136 306H214V310H136ZM148 312h12v18h-12ZM184 312h14v10h-14Z" fill="#2f8f7a" /><Ground y={328} fill="#5f9a48" />{Array.from({ length: 48 }, (_, i) => <g key={i}><circle cx={-890 + i * 44} cy={372} r={24} fill="#3f7f42" /><circle cx={-898 + i * 44} cy={366} r={4} fill="#d9402f" /><circle cx={-882 + i * 44} cy={376} r={4} fill="#d9402f" /><circle cx={-890 + i * 44} cy={358} r={4} fill="#d9402f" /></g>)}
    </>),
  },
  "colombia-caribbean": {
    sky: ["#93dcf0", "#ffe3cc"], sun: { x: 236, y: 120, r: 28, fill: "#fffce9" },
    art: (<>
      <Tower x={140} w={36} top={176} base={320} fill="#f7c95a" shade="#d9a238" /><path d="M136 176H180V168H136Z" fill="#fffaf0" /><Dome x={158} y={168} r={19} h={34} fill="#e0705a" shade="#bf503f" finial={16} /><Arches x={148} y={212} w={20} h={28} count={1} gap={0} fill="#fffaf0" />{Array.from({ length: 46 }, (_, i) => { const x = -890 + i * 46; const t = 246 + (i % 2) * 14; return <g key={i}><rect x={x} y={t} width={45} height={90} fill={["#f2a03f", "#3f9ac4", "#ee7a8a", "#f7d25a", "#6fbf9a"][i % 5]} /><path d={`M${x - 2} ${t}h49v-7h-49Z`} fill="#a8503a" /><path d={`M${x + 5} ${t + 34}h35v5h-35ZM${x + 8} ${t + 24}h29v3h-29Z`} fill="#7a4a34" /><path d={`M${x + 14} ${t + 34}v-22h17v22ZM${x + 14} 336v-28h17v28Z`} fill="#fffaf0" /><path d={`M${x + 4} ${t + 36}q6 10 12 0q6 12 12 0q6 10 12 0Z`} fill="#e0488a" /></g>; })}<path d="M-900 350V326H1200V350Z" fill="#d9c49a" /><Water y={348} fill="#1f9ab5" ripple="#b5ecee" /><Palm x={36} y={352} h={130} trunk="#7a4a2a" leaf="#2f7a4c" />
    </>),
  },
  "peru-machu-picchu": {
    sky: ["#9fcfe6", "#ffeccb"], sun: { x: 52, y: 104, r: 26, fill: "#fffce9" },
    art: (<>
      <Peaks y={290} heights={[130, 170, 110]} width={210} fill="#a3c0bd" />
      <path d="M52 300Q82 262 98 222Q108 196 118 200Q132 210 142 246Q150 280 176 300Z" fill="#6a9a72" />
      <path d="M100 304Q142 250 158 176Q168 106 192 78Q200 72 208 84Q226 116 232 176Q246 262 300 304Z" fill="#4f8a5a" /><path d="M200 75Q226 100 232 176Q246 262 300 304H222Q226 200 200 75Z" fill="#35633f" /><path d="M192 104L184 150L192 184M172 176L166 220L176 250M206 150L210 200" stroke="#8aa58c" strokeWidth={4} fill="none" strokeLinecap="round" />
      <g fill="#fff" opacity={0.8}><ellipse cx={70} cy={268} rx={64} ry={9} /><ellipse cx={256} cy={256} rx={58} ry={9} /><ellipse cx={-160} cy={262} rx={120} ry={10} /><ellipse cx={460} cy={262} rx={130} ry={10} /></g>
      <path d="M-900 330Q-300 300 20 286Q150 270 290 290Q600 310 1200 330V420H-900Z" fill="#86b35c" />
      {[[62, 296, 1], [94, 292, 1], [126, 289, 1], [170, 289, 1], [202, 291, 1], [234, 295, 1], [40, 322, 1.3], [82, 319, 1.3], [186, 317, 1.3], [228, 321, 1.3]].map(([x, y, s]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0V-14L7 -25L14 -14V0Z" fill="#d6cab5" /><path d="M14 0V-14L18 -14V-12H27V0Z" fill="#a89a85" /><path d="M4 0V-9L5 -11H9L10 -9V0Z" fill="#5f5548" /><path d="M18 -3V-8H22V-3Z" fill="#5f5548" /></g>
      ))}
      <path d="M118 322Q150 312 178 322L172 334H124Z" fill="#a5cc74" />
      {[0, 1, 2, 3, 4].map((i) => <g key={i}><path d={`M-900 ${338 + i * 15}Q-100 ${326 + i * 15} 60 ${330 + i * 15}Q170 ${344 + i * 15} 300 ${326 + i * 15}T1200 ${334 + i * 15}V420H-900Z`} fill="#b8aa94" /><path d={`M-900 ${345 + i * 15}Q-100 ${333 + i * 15} 60 ${337 + i * 15}Q170 ${351 + i * 15} 300 ${333 + i * 15}T1200 ${341 + i * 15}V420H-900Z`} fill={i % 2 ? "#79a952" : "#8dbd62"} /></g>)}
      <g transform="translate(88 384)"><path d="M-24 2V-22H-17V2ZM-14 2V-20H-8V2ZM12 2V-20H18V2ZM21 2V-22H28V2Z" fill="#d9c9b0" /><path d="M-30 -34Q-30 -50 -12 -50H14Q18 -76 20 -84L22 -96L27 -88H31L35 -96L36 -86Q46 -82 47 -76Q44 -71 35 -72Q36 -50 31 -32Q28 -16 14 -16H-16Q-30 -16 -30 -34Z" fill="#fffaf0" /><path d="M-30 -36Q-38 -36 -36 -26Q-32 -22 -29 -26Z" fill="#fffaf0" /><circle cx={34} cy={-80} r={2.2} fill="#2a2a34" /><path d="M-14 -50H8V-30H-14Z" fill="#c8402f" /><path d="M-14 -44H8M-14 -36H8" stroke="#f5c02e" strokeWidth={3} /><path d="M17 -62L35 -60" stroke="#c8402f" strokeWidth={4} /></g>
    </>),
  },
  "peru-amazon": {
    sky: ["#b5e0cf", "#fff0c4"], sun: { x: 60, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Trees y={296} step={38} r={30} fill="#6faa74" trunk="#5a4030" /><Trees y={312} from={-880} step={50} r={28} fill="#4f8f58" trunk="#5a4030" /><Water y={306} fill="#a58f5f" ripple="#e6d6a5" /><g transform="translate(150 340)"><path d="M-56 0V-14H56V0Z" fill="#7a5238" /><path d="M-44 -14V-44H44V-14Z" fill="#c4935c" /><path d="M-62 -40L0 -84L62 -40Z" fill="#8a6b38" /><path d="M0 -84L62 -40H0Z" fill="#6b5028" /><path d="M-10 -14v-22h20v22Z" fill="#4a3424" /></g><path d="M44 380Q92 394 146 376L132 390H58Z" fill="#5a3826" />{[[210, 374], [252, 390], [20, 398]].map(([x, y]) => <g key={x}><ellipse cx={x} cy={y} rx={24} ry={8} fill="#5fa85a" /><ellipse cx={x} cy={y - 2} rx={20} ry={5} fill="#7fc46f" /></g>)}<Palm x={266} y={350} h={150} trunk="#5a4030" leaf="#2f7a4a" /><Palm x={24} y={344} h={110} trunk="#5a4030" leaf="#2f7a4a" />
    </>),
  },
  "peru-andes": {
    sky: ["#8fc0f0", "#ffe3cc"], sun: { x: 236, y: 120, r: 26, fill: "#fffce9" },
    art: (<>
      <path d="M-160 312Q60 260 130 130H160Q230 260 460 312Z" fill="#8f93b8" /><path d="M130 130H160L188 180L168 174L152 190L136 172L116 188L104 180Z" fill="#fff" /><Hills y={318} height={30} width={300} fill="#a8a070" /><path d="M70 332V268H230V332Z" fill="#fffaf2" /><path d="M150 332V268H230V332Z" fill="#dfd6cc" /><Tower x={66} w={30} top={218} base={332} fill="#fffaf2" shade="#dfd6cc" cap="dome" capHeight={20} /><Tower x={204} w={30} top={218} base={332} fill="#fffaf2" shade="#dfd6cc" cap="dome" capHeight={20} /><Arches x={75} y={250} w={12} h={22} count={1} gap={0} fill="#7a6a72" /><Arches x={213} y={250} w={12} h={22} count={1} gap={0} fill="#7a6a72" /><Arches x={106} y={332} w={18} h={44} count={4} gap={6} fill="#7a6a72" /><Ground fill="#a5a05c" /><Palm x={36} y={352} h={96} trunk="#6b4630" leaf="#3f7a48" /><Palm x={266} y={354} h={86} trunk="#6b4630" leaf="#3f7a48" />
    </>),
  },
  "ecuador-volcano": {
    sky: ["#8fc9ee", "#ffe9c9"], sun: { x: 60, y: 120, r: 26, fill: "#fffce9" },
    art: (<>
      <path d="M-160 312Q60 240 136 120H166Q240 240 460 312Z" fill="#7f8fae" /><path d="M136 120H166L206 184L188 178L172 200L154 180L136 204L118 182L98 190Z" fill="#fff" /><Hills y={318} height={50} width={340} fill="#7fa860" />{Array.from({ length: 5 }, (_, i) => <path key={i} d={`M-900 ${320 + i * 20}Q0 ${312 + i * 20} 150 ${322 + i * 20}T1200 ${318 + i * 20}V420H-900Z`} fill={["#93bf62", "#b5c95a", "#7fae52", "#a5c266", "#6fa048"][i]} />)}{[[96, 366, 1, "#8a5a3c"], [190, 382, 1.1, "#fffaf0"]].map(([x, y, s, f]) => <g key={+x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-22 0V-24Q-24 -34 -14 -34H12Q16 -56 18 -66L24 -70L26 -64L36 -60L34 -52L28 -52Q30 -30 22 -20V0H17V-16H-16V0Z" fill={String(f)} /><path d="M-12 -36H8V-20H-12Z" fill="#d9486a" /><path d="M-12 -30H8V-26H-12Z" fill="#f2c14e" /></g>)}
    </>),
  },
  "ecuador-coast": {
    sky: ["#9adff0", "#ffecd0"], sun: { x: 236, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <path d="M170 292Q210 230 246 222L262 226L276 222Q320 250 370 292Z" fill="#8a7a6c" /><Water y={288} fill="#1f9fb8" ripple="#baf0ea" /><Shore y={336} fill="#f3dcaa" /><path d="M-900 420V384Q0 368 90 384T260 376T1200 386V420Z" fill="#4f464c" /><path d="M84 380Q80 330 130 322Q184 322 188 380Z" fill="#6b7a4c" /><path d="M130 322Q184 322 188 380H140Q160 350 130 322Z" fill="#54613a" /><path d="M104 352L120 338L142 340L154 356L140 370H116ZM96 376L116 370M140 370L160 378M154 356L176 350M120 338L114 326M142 340L148 326" stroke="#3f4a2c" strokeWidth={3} fill="none" /><path d="M186 370Q204 368 208 346L226 342L234 352L222 360Q216 384 190 386Z" fill="#8a9460" /><circle cx={224} cy={349} r={2} fill="#26262e" /><path d="M94 380h18v14h-18ZM156 380h18v14h-18Z" fill="#8a9460" /><Cactus x={40} y={386} h={84} fill="#4f8a5c" />
    </>),
  },
  "bolivia-salt-flats": {
    sky: ["#7fb0f0", "#ffd3cc"], sun: { x: 150, y: 170, r: 30, fill: "#fffaf0" },
    art: (<>
      <path d="M-300 270L-60 220L40 244L110 196L190 236L280 206L420 240L700 270Z" fill="#8f8ac4" /><Ground y={268} fill="#f3e2ea" /><path d="M-300 270L-60 310L40 292L110 328L190 298L280 322L420 296L700 270Z" fill="#c4bce0" /><circle cx={150} cy={344} r={28} fill="#fffaf0" opacity={0.8} />{Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${-880 + i * 96} 420l30 -40l50 -4l30 44M${-850 + i * 96} 380l-10 -28l34 -18l30 14l-4 28M${-826 + i * 96} 334l4 -22`} stroke="#d3bccf" strokeWidth={2.5} fill="none" />)}{[[60, 300, 18], [232, 304, 22]].map(([x, y, s]) => <g key={x}><path d={`M${x - s} ${y}L${x} ${y - s * 1.3}L${x + s} ${y}Z`} fill="#fff" /><path d={`M${x} ${y - s * 1.3}L${x + s} ${y}H${x}Z`} fill="#d3c9e0" /></g>)}
    </>),
  },
  "costa-rica-rainforest": {
    sky: ["#a5e0e2", "#ffecc4"], sun: { x: 236, y: 120, r: 28, fill: "#fffce9" },
    art: (<>
      <path d="M-120 306Q60 250 140 130H168Q240 250 420 306Z" fill="#5f9480" /><path d="M168 130Q240 250 420 306H210Q200 220 154 130Z" fill="#487866" /><path d="M150 126Q140 106 158 98Q156 82 176 78" stroke="#fff" strokeWidth={8} opacity={0.7} fill="none" strokeLinecap="round" /><Trees y={322} step={38} r={28} fill="#4f9a5c" trunk="#5a4030" /><Ground y={316} fill="#3f8048" /><path d="M-900 352H150Q170 350 176 344" stroke="#6b4a34" strokeWidth={12} fill="none" /><g transform="translate(104 344)"><path d="M-14 0Q-20 -34 2 -46Q22 -46 22 -26Q18 -2 0 6L-8 40H-18Z" fill="#26262e" /><path d="M6 -44Q22 -44 20 -26Q12 -14 2 -20Q-2 -36 6 -44Z" fill="#f2d03e" /><path d="M18 -44Q54 -50 62 -20Q44 -30 20 -26Z" fill="#f2a03f" /><path d="M50 -36Q60 -32 62 -20Q54 -26 46 -28Z" fill="#c8402f" /><circle cx={12} cy={-36} r={3} fill="#26262e" /></g><Palm x={256} y={390} h={140} trunk="#5a4030" leaf="#2f8a50" />{[30, 210].map((x) => <g key={x}><path d={`M${x} 412V376`} stroke="#4f8a48" strokeWidth={4} /><path d={`M${x} 384l-14 -10l14 -4l14 4ZM${x} 372l-11 -10l11 -5l11 5ZM${x} 360l-7 -10l7 -8l7 8Z`} fill="#e0402f" /></g>)}
    </>),
  },
  "panama-highlands": {
    sky: ["#a5d9e6", "#ffecca"], sun: { x: 60, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Hills y={296} height={120} width={420} fill="#7fae94" /><Hills y={314} height={60} width={300} fill="#5a9464" /><path d="M-900 256Q-300 244 100 258T1200 250V268Q400 276 60 270T-900 276Z" fill="#fff" opacity={0.6} /><Ground y={312} fill="#6fa552" />{[[70, 340], [214, 332]].map(([x, y]) => <g key={x}><path d={`M${x} ${y}V${y - 34}H${x + 52}V${y}Z`} fill="#e6a55a" /><path d={`M${x - 8} ${y - 32}L${x + 26} ${y - 58}L${x + 60} ${y - 32}Z`} fill="#4f7a80" /><path d={`M${x + 20} ${y}v-22h13v22Z`} fill="#7a4a34" /></g>)}{Array.from({ length: 48 }, (_, i) => <g key={i}><path d={`M${-890 + i * 44} 412V384`} stroke="#4f8a45" strokeWidth={4} />{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={-890 + i * 44} cy={370} rx={5} ry={9} fill={["#ee8ab5", "#fffaf0", "#b58ae0"][i % 3]} transform={`rotate(${a} ${-890 + i * 44} 378)`} />)}<circle cx={-890 + i * 44} cy={378} r={4} fill="#f2c14e" /></g>)}
    </>),
  },
  "caribbean-dominican-republic": {
    sky: ["#8fe0f0", "#fff0cf"], sun: { x: 60, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Water y={284} fill="#12b0c0" ripple="#c4f7f2" /><path d="M-900 316Q-300 300 60 320T640 312T1200 318V340H-900Z" fill="#6fdcd3" /><Shore y={334} fill="#fff3d6" /><path d="M150 386L164 366H232L250 386Z" fill="#fff" /><path d="M168 366L160 344L172 342L180 366Z" fill="#fff" /><path d="M208 392V312" stroke="#8a5a3a" strokeWidth={4} /><path d="M160 322Q208 272 256 322Q232 312 208 320Q184 312 160 322Z" fill="#e0503f" /><path d="M208 286Q190 296 184 318Q196 314 208 320Q220 314 232 318Q226 296 208 286Z" fill="#fff6e4" /><Palm x={48} y={388} h={200} trunk="#8a5636" leaf="#2f8a52" /><Palm x={98} y={394} h={138} trunk="#8a5636" leaf="#3f9a62" />
    </>),
  },
  "caribbean-jamaica": {
    sky: ["#ffc46f", "#fff0b5"], sun: { x: 236, y: 180, r: 34, fill: "#fffbe0" },
    art: (<>
      <Peaks y={294} heights={[120, 150, 90]} width={170} fill="#5f8aa5" /><Hills y={304} height={50} width={320} fill="#3f8a58" /><Water y={300} fill="#1fa5a8" ripple="#c4f5e6" /><Shore y={346} fill="#fbe3a5" /><path d="M98 372V318H202V372Z" fill="#3f9a62" /><path d="M150 372V318H202V372Z" fill="#2f7a4c" /><path d="M86 320L104 294H196L214 320Z" fill="#c8402f" /><path d="M98 340H202V346H98Z" fill="#f2c93e" /><path d="M108 326h36v14h-36ZM158 326h36v14h-36Z" fill="#26262e" /><path d="M108 372v-18h84v18Z" fill="#f2c93e" /><Palm x={46} y={388} h={180} trunk="#6b4630" leaf="#2f7a4a" /><Palm x={258} y={390} h={156} trunk="#6b4630" leaf="#2f7a4a" />
    </>),
  },
  "caribbean-virgin-islands": {
    sky: ["#93d9f0", "#ffeed8"], sun: { x: 60, y: 120, r: 26, fill: "#fffce9" },
    art: (<>
      <path d="M-300 290Q-100 220 0 226Q80 236 130 290ZM140 290Q200 210 270 200Q380 210 520 290Z" fill="#5f9f70" /><path d="M270 200Q380 210 520 290H300Q310 240 270 200Z" fill="#487f58" />{[[196, 262], [226, 246], [250, 268], [20, 262]].map(([x, y]) => <g key={x}><rect x={x} y={y} width={18} height={13} fill="#fffaf0" /><path d={`M${x - 3} ${y}l12 -10l12 10Z`} fill="#d9503a" /></g>)}<Water y={286} fill="#14a5c0" ripple="#c4f3f3" /><Boat x={70} y={312} hull="#fff" sail="#fff" /><Boat x={232} y={318} hull="#26466a" sail="#fff" /><g transform="translate(150 350) scale(1.5)"><Boat x={0} y={0} hull="#c8402f" sail="#fffaf0" /></g><path d="M-900 386Q-200 374 100 388T1200 382V420H-900Z" fill="#fff3d9" />
    </>),
  },
  "caribbean-aruba": {
    sky: ["#86dcf0", "#fff0cc"], sun: { x: 60, y: 130, r: 30, fill: "#fffce9" },
    art: (<>
      <Water y={284} fill="#14b0c4" ripple="#c4f7f5" /><path d="M-900 318Q-300 304 60 320T1200 314V340H-900Z" fill="#74e0d6" /><Shore y={336} fill="#fffaf0" /><path d="M140 388Q150 350 138 318Q126 292 136 266L148 262Q144 290 156 314Q170 350 164 388Z" fill="#7a4e34" /><path d="M136 270Q90 262 40 236Q28 210 70 204Q110 178 158 208Q172 240 148 266Z" fill="#4f9a55" /><path d="M136 270Q90 262 40 236Q90 240 152 236Q160 254 148 266Z" fill="#3a7a42" /><g transform="translate(232 392)"><path d="M0 0V-34M5 0V-34" stroke="#d9607a" strokeWidth={3} /><path d="M-14 -34Q-4 -58 18 -42Q26 -60 14 -72Q18 -84 30 -76Q34 -50 18 -34Q2 -24 -14 -34Z" fill="#f2809c" /><path d="M28 -78l10 6l-9 2Z" fill="#26262e" /></g><Cactus x={34} y={388} h={56} fill="#4f9a62" />
    </>),
  },
  "caribbean-dominica": {
    sky: ["#a5dfe0", "#ffeecb"], sun: { x: 60, y: 120, r: 26, fill: "#fffce9" },
    art: (<>
      <path d="M-300 420V240L-60 200L40 120L120 170L180 110L250 180L420 220L1200 260V420Z" fill="#4f9468" /><path d="M180 110L250 180L420 220L1200 260V420H240Z" fill="#3a7550" /><path d="M-900 420V260L-300 240V420Z" fill="#4f9468" /><path d="M136 190H166L172 350H130Z" fill="#fff" /><path d="M154 190H166L172 350H158Z" fill="#d3edf0" /><Trees y={350} from={-890} count={22} step={46} r={28} fill="#3f8050" trunk="#4a3a30" /><Trees y={350} from={210} count={22} step={46} r={28} fill="#3f8050" trunk="#4a3a30" /><Water y={346} fill="#3fb0ac" ripple="#d3f5ee" /><path d="M100 350Q150 330 202 350Q150 362 100 350Z" fill="#fff" opacity={0.8} /><Palm x={36} y={404} h={120} trunk="#5a4030" leaf="#5fbf6a" /><Palm x={266} y={406} h={104} trunk="#5a4030" leaf="#5fbf6a" />
    </>),
  },
  "el-salvador-surf": {
    sky: ["#ffab8a", "#ffeab5"], sun: { x: 226, y: 170, r: 36, fill: "#fff6d4" },
    art: (<>
      <path d="M-160 296Q20 240 84 160H112Q176 240 360 296Z" fill="#8a6a8f" /><path d="M112 160Q176 240 360 296H150Q150 220 98 160Z" fill="#6f5276" /><Water y={290} fill="#2a8fa5" ripple="#ffdcae" /><path d="M-900 372V330Q-300 330 40 330Q120 268 210 290Q256 304 248 336Q226 312 196 322Q170 334 176 372Z" fill="#1f7f98" /><path d="M40 330Q120 268 210 290Q256 304 248 336Q240 304 196 300Q130 292 40 330Z" fill="#fff" /><g transform="translate(130 330) rotate(-8)"><path d="M-28 6Q0 14 30 2Q2 0 -28 6Z" fill="#f2c14e" /><path d="M-8 4L-2 -14L-6 -30L6 -32L10 -14L16 2L8 3L3 -10L-2 5Z" fill="#26364a" /><circle cx={2} cy={-38} r={6} fill="#8a5a3c" /><path d="M-4 -28L-24 -22M6 -28L22 -36" stroke="#8a5a3c" strokeWidth={4} /></g><Shore y={372} fill="#4a4048" /><Palm x={26} y={396} h={150} trunk="#5a3a28" leaf="#2f6b48" />
    </>),
  },
  "guatemala-lake": {
    sky: ["#a5c9ee", "#ffe0c4"], sun: { x: 60, y: 120, r: 26, fill: "#fffaf0" },
    art: (<>
      <path d="M-200 300Q0 230 60 140H84Q140 230 260 300Z" fill="#7f8fb5" /><path d="M100 300Q190 230 226 160H248Q300 230 480 300Z" fill="#6a7ba5" /><Water y={296} fill="#3f86ad" ripple="#b5d9e8" /><path d="M56 334Q104 348 158 332L146 344H68Z" fill="#8a5a38" /><path d="M96 334V314L90 310Q98 298 108 310L112 334Z" fill="#d9486a" /><circle cx={99} cy={302} r={6} fill="#8a5a3c" /><path d="M-900 420V366H1200V420Z" fill="#6f9a52" />{Array.from({ length: 22 }, (_, i) => { const x = -890 + i * 98; return <g key={i}><path d={`M${x} 374h76v46h-76Z`} fill={["#d9486a", "#3f8fb0", "#f2b03f", "#6f5ab0"][i % 4]} /><path d={`M${x} 384l9.5 -8l9.5 8l9.5 -8l9.5 8l9.5 -8l9.5 8l9.5 -8l9.5 8v8l-9.5 -8l-9.5 8l-9.5 -8l-9.5 8l-9.5 -8l-9.5 8l-9.5 -8l-9.5 8ZM${x} 402h76v5h-76Z`} fill="#fff3da" /></g>; })}<path d="M-900 370H1200" stroke="#7a4a34" strokeWidth={5} />
    </>),
  },
  "australia-outback": {
    sky: ["#ff9c74", "#ffe0a5"], sun: { x: 60, y: 170, r: 34, fill: "#fff3cc" },
    art: (<>
      <path d="M10 316Q14 252 44 230Q90 212 150 214Q220 212 262 232Q292 250 300 316Z" fill="#c8502f" /><path d="M200 216Q240 218 262 232Q292 250 300 316H220Q236 260 200 216Z" fill="#9c3a26" /><path d="M60 236Q66 270 58 314M96 226Q104 266 98 314M136 222Q144 266 140 314M178 222Q188 266 184 314" stroke="#a5422a" strokeWidth={5} fill="none" /><Ground y={312} fill="#d9763f" /><Shore y={342} fill="#b5562f" />{Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${-890 + i * 54} ${340 + (i % 3) * 24}q-8 -14 -14 -16M${-890 + i * 54} ${340 + (i % 3) * 24}v-20M${-890 + i * 54} ${340 + (i % 3) * 24}q8 -14 14 -16`} stroke="#a5a04a" strokeWidth={4} fill="none" />)}<path d="M176 396Q168 374 180 356Q190 342 192 322L188 312L192 302L197 310L208 314L206 322L200 324Q206 344 200 360L210 366L206 370L198 366Q200 380 194 388L212 392V396H184Q160 398 140 390Q162 390 176 380Z" fill="#7a4028" />
    </>),
  },
  "australia-reef": {
    sky: ["#86dcf0", "#fff0d2"], sun: { x: 236, y: 110, r: 26, fill: "#fffce9" },
    art: (<>
      <path d="M150 250Q200 214 260 218T420 250Z" fill="#5f9f78" /><Ground y={246} fill="#1fb8c4" /><Ground y={286} fill="#1596b0" /><Ground y={336} fill="#107a98" /><path d="M-900 246H1200v5H-900Z" fill="#d3f9f5" /><path d="M34 238H128L116 254H46Z" fill="#fff" /><path d="M84 238V182L118 232Z" fill="#fff6e4" /><g transform="translate(150 330)"><path d="M-44 0Q-30 -30 6 -28Q34 -24 44 0Q30 22 0 22Q-30 22 -44 0Z" fill="#7a9a4f" /><path d="M-24 -8L-8 -20L12 -18L22 -4L8 10H-14ZM-24 -8L-40 -4M22 -4L40 -2M-8 -20L-12 -28M12 -18L16 -26M8 10L12 20M-14 10L-18 18" stroke="#5a7838" strokeWidth={3} fill="none" /><circle cx={56} cy={-4} r={11} fill="#a5b86a" /><circle cx={60} cy={-7} r={2} fill="#26262e" /><path d="M26 10Q46 24 44 44Q26 36 14 20ZM-26 12Q-40 26 -54 26Q-46 12 -36 6ZM22 -20Q34 -40 50 -44Q46 -26 34 -14Z" fill="#a5b86a" /></g>{[[40, 300, "#f28a3f"], [236, 300, "#f2d04e"], [250, 376, "#f28a3f"], [-60, 320, "#f2d04e"], [360, 330, "#f28a3f"]].map(([x, y, c]) => <path key={+x} d={`M${x} ${y}q14 -14 30 0l12 -9v18l-12 -9q-16 14 -30 0Z`} fill={String(c)} />)}{Array.from({ length: 30 }, (_, i) => { const x = -885 + i * 70; return i % 2 ? <path key={i} d={`M${x} 420v-30M${x} 402l-13 -18M${x} 398l13 -20`} stroke="#ee6f90" strokeWidth={8} strokeLinecap="round" /> : <path key={i} d={`M${x - 26} 420Q${x - 24} 386 ${x} 386Q${x + 24} 386 ${x + 26} 420Z`} fill="#b58ad9" />; })}
    </>),
  },
  "australia-tropics": {
    sky: ["#ffb07c", "#fff0b5"], sun: { x: 226, y: 200, r: 42, fill: "#fff8d8" },
    art: (<>
      <path d="M-900 300V226H-60L-30 206H70L96 240V300Z" fill="#c4704a" /><path d="M50 206H70L96 240V300H60Z" fill="#9c5236" /><Trees y={304} step={50} r={18} fill="#7f9a52" trunk="#6b4a34" /><Water y={300} fill="#5f94a0" ripple="#ffe0b5" /><path d="M50 368Q60 354 90 352L104 344L112 350L150 350L190 356Q230 352 262 362Q222 366 196 368H60Z" fill="#5a6b48" /><path d="M118 350l6 -8l6 8l6 -8l6 8l6 -8l6 8l6 -8l6 8Z" fill="#46553a" /><circle cx={104} cy={350} r={3} fill="#f2c14e" />{[[30, 392], [150, 398], [240, 390]].map(([x, y]) => <g key={x}><ellipse cx={x} cy={y} rx={22} ry={6} fill="#5f9a55" /><path d={`M${x - 9} ${y - 2}q3 -18 9 -20q8 4 9 20Z`} fill="#f3a5c4" /></g>)}{Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${-890 + i * 88} 420q-4 -30 -10 -46M${-884 + i * 88} 420V366M${-878 + i * 88} 420q4 -28 12 -42`} stroke="#7f8f3f" strokeWidth={4} fill="none" />)}
    </>),
  },
  "australia-bush": {
    sky: ["#a9d0ee", "#ffe0b4"], sun: { x: 176, y: 150, r: 30, fill: "#fffce9" },
    art: (<>
      <Hills y={296} height={56} width={400} fill="#93a9b0" /><Hills y={306} height={30} width={280} fill="#93a578" /><Ground y={302} fill="#d9b968" />
      <Trees y={308} step={64} r={14} fill="#7f9a68" trunk="#8a6a50" />
      <path d="M76 336L90 176H94L108 336M80 296H104L83 256H101L86 216H98" stroke="#5f6a74" strokeWidth={4} fill="none" strokeLinejoin="round" />
      <path d="M92 172L136 160V186Z" fill="#c8503a" />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M89 164L85 132H99L95 164Z" fill={i % 2 ? "#e4e8ea" : "#b9c3ca"} transform={`rotate(${i * 30} 92 172)`} />)}<circle cx={92} cy={172} r={7} fill="#5f6a74" />
      <path d="M26 338V300H70V338Z" fill="#a9b5bc" /><path d="M48 338V300H70V338Z" fill="#8896a0" /><path d="M26 310H70M26 319H70M26 328H70" stroke="#6f7d88" strokeWidth={2} />
      <path d="M246 352Q256 280 246 214L214 172L221 167L250 200L254 140H262L262 200L292 160L298 165L268 216Q272 290 284 352Z" fill="#f4ecdf" /><path d="M264 352Q270 280 259 206L262 200L292 160L298 165L268 216Q272 290 284 352Z" fill="#cfc0ac" />
      <g fill="#6f946c"><ellipse cx={212} cy={160} rx={32} ry={17} /><ellipse cx={258} cy={128} rx={42} ry={23} /><ellipse cx={304} cy={152} rx={34} ry={18} /></g><g fill="#8aae80"><ellipse cx={204} cy={154} rx={20} ry={9} /><ellipse cx={248} cy={119} rx={26} ry={11} /></g>
      <Shore y={346} fill="#b8703c" />
      {[[128, 334, 1], [226, 330, 0.8], [-60, 332, 1], [372, 334, 1]].map(([x, y, s]) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-9 6V16M-3 8V16M5 8V16M10 6V16" stroke="#3a3038" strokeWidth={3} /><ellipse cx={0} cy={0} rx={17} ry={11} fill="#fffaf0" /><ellipse cx={-18} cy={-4} rx={7} ry={5} fill="#3a3038" /></g>)}
      <path d="M173 396V300H179V396Z" fill="#7a6a60" /><path d="M176 226L222 272L176 318L130 272Z" fill="#2c2a33" /><path d="M176 232L216 272L176 312L136 272Z" fill="#f5c02e" />
      <path transform="translate(176 273) scale(1.05)" d="M23 -14L17 -19L14 -26L11 -19Q9 -12 4 -8Q-9 -8 -14 3Q-18 10 -30 9Q-18 17 -9 11L-10 17L4 21L5 18L-3 14Q6 11 8 3L14 7L16 4L12 -2Q13 -8 16 -11L22 -11Z" fill="#2c2a33" />
    </>),
  },
  "australia-tasmania": {
    sky: ["#a5c9e6", "#ffe3cf"], sun: { x: 236, y: 120, r: 24, fill: "#fffaf0" },
    art: (<>
      <path d="M-500 296Q-160 210 20 180Q130 164 200 186Q340 230 700 296Z" fill="#7f93ad" /><path d="M20 180Q130 164 200 186L186 200L150 190L110 206L70 188L36 200Z" fill="#fff" /><Hills y={304} height={30} width={280} fill="#6f9470" /><Houses from={-880} count={52} width={40} heights={[40, 34, 46]} base={322} colors={["#d9a86c", "#c98a5a", "#e6c08a"]} roof="#7a4038" /><path d="M-900 320H1200V332H-900Z" fill="#8a7564" /><Water y={330} fill="#2f7a9c" ripple="#a9d3e2" /><path d="M60 356Q126 372 196 350L182 370H78Z" fill="#fffaf0" /><path d="M126 358V256M126 262L184 346Q152 340 130 350ZM122 270V350Q96 344 74 350Z" fill="#fffaf0" stroke="#6b4a38" strokeWidth={2.5} /><Boat x={250} y={348} hull="#c8402f" sail="#f3dcb0" />
    </>),
  },
  "new-zealand-fiords": {
    sky: ["#9fc9ea", "#ffe6da"], sun: { x: 60, y: 120, r: 24, fill: "#fffaf0" },
    art: (<>
      <Peaks y={306} heights={[120, 96]} width={210} fill="#a5b5cf" snow="#fff" /><path d="M76 312Q120 240 146 130L158 92L176 130Q200 236 252 312Z" fill="#5f7f7c" /><path d="M158 92L176 130Q200 236 252 312H170Q180 200 158 92Z" fill="#476462" /><path d="M146 130L158 92L176 130L168 142L158 130L150 146Z" fill="#fff" /><path d="M-900 312V200L-60 180L20 240L70 312ZM1200 312V190L330 176L262 246L230 312Z" fill="#4f7565" /><path d="M14 236L22 312H14Z" fill="#fff" /><Water y={308} fill="#2f6f8c" ripple="#b5d9e2" /><path d="M96 312Q150 360 158 396Q176 352 232 312Z" fill="#476462" opacity={0.35} /><path d="M50 370H130L122 380H58Z" fill="#fff" /><path d="M62 370V360H112V370Z" fill="#c8402f" /><Shore y={398} fill="#3f6048" />
    </>),
  },
  "new-zealand-hills": {
    sky: ["#9ad3f0", "#fff0cf"], sun: { x: 236, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <path d="M-160 296Q20 250 90 176H124Q190 250 400 296Z" fill="#93a5c4" /><path d="M90 176H124L144 200L124 196L110 206L94 196L74 200Z" fill="#fff" /><Hills y={306} height={50} width={280} fill="#8fc060" /><Hills y={330} height={50} width={360} fill="#74ad4c" /><Ground y={328} fill="#5f9a40" /><circle cx={192} cy={350} r={20} fill="#3f8f6a" stroke="#d9b05f" strokeWidth={6} /><path d="M148 372Q150 316 192 312Q236 316 238 372H214A22 22 0 1 0 170 372Z" fill="#7ab552" /><circle cx={200} cy={350} r={3} fill="#f2c14e" /><path d="M206 316V300H216V318Z" fill="#a5604a" />{[[40, 352], [84, 372], [110, 344], [262, 392], [20, 392], [-60, 360], [330, 370]].map(([x, y]) => <g key={x}><ellipse cx={x} cy={y} rx={14} ry={10} fill="#fffaf0" /><circle cx={x - 13} cy={y - 4} r={5} fill="#e6dccf" /><path d={`M${x - 6} ${y + 8}v7M${x + 6} ${y + 8}v7`} stroke="#6b5a50" strokeWidth={3} /></g>)}<Pines y={330} from={-890} count={20} step={46} heights={[40, 52, 32]} fill="#3f7048" />
    </>),
  },
};
