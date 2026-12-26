/** Landmark scenes for popular cities in France, Britain, Ireland, central Europe, the Nordics and the Baltics. */

import { ArchBridge, Arches, Blocks, Boat, Columns, Dome, Ground, Hills, Houses, Palm, Peaks, Pines, Shore, Suspension, Tower, Trees, Water, Windows, type Scene } from "./sceneParts";

export const NORTHERN_EUROPE_CITIES: Record<string, Scene> = {
  NCE: {
    sky: ["#8fd8f2", "#ffeac9"], sun: { x: 70, y: 140, r: 28, fill: "#fffce9" },
    art: (<>
      <Hills y={312} height={62} width={420} fill="#9ab08a" />
      <Houses width={44} heights={[62, 78, 70]} base={322} colors={["#f3b27a", "#f7d998", "#e98f7c"]} roof="#c25e3e" window="#5f8f9c" />
      <path d="M96 322V226H214V322Z" fill="#fff8ec" /><path d="M168 322V226H214V322Z" fill="#e6d8cc" /><path d="M90 226H220V218H90Z" fill="#e6a0a0" /><Dome x={114} y={218} r={24} h={34} fill="#ee9c9c" shade="#cf7a80" />
      <Arches x={104} y={258} w={10} h={24} count={6} gap={8} fill="#7f9fb0" /><Arches x={104} y={300} w={10} h={24} count={6} gap={8} fill="#7f9fb0" />
      <path d="M-900 320H1200V420H-900Z" fill="#d9d3cc" /><Shore y={344} fill="#f3e3c0" /><Shore y={376} fill="#1f96c0" /><Palm x={42} y={350} h={112} trunk="#8a5636" leaf="#2f7a52" /><Palm x={256} y={352} h={126} trunk="#8a5636" leaf="#2f7a52" />
    </>),
  },
  MRS: {
    sky: ["#93d5f0", "#ffe8c6"], sun: { x: 236, y: 140, r: 28, fill: "#fffce9" },
    art: (<>
      <path d="M-60 322Q70 236 110 230H190Q240 240 380 322Z" fill="#cdb184" /><path d="M150 230H190Q240 240 380 322H200Z" fill="#b09367" />
      <path d="M110 232V196H196V232Z" fill="#fbeed8" /><path d="M150 232V196H196V232Z" fill="#dcc6a2" /><Tower x={116} w={26} top={136} base={232} fill="#fbeed8" shade="#dcc6a2" /><path d="M112 160H146V165H112ZM112 184H146V189H112Z" fill="#a87f68" />
      <path d="M126 136V112H132V136Z" fill="#f0bd3e" /><circle cx={129} cy={108} r={6} fill="#f0bd3e" /><Dome x={176} y={196} r={18} h={24} fill="#c9b08a" shade="#a88e66" finial={8} />
      <Houses width={38} heights={[36, 50, 42]} base={326} colors={["#f3c391", "#f7e0b4", "#e9a27c"]} roof="#bf6242" />
      <Water y={324} fill="#1e88b4" ripple="#93d0de" /><Boat x={70} y={352} hull="#2f5d82" sail="#fff" /><Boat x={222} y={362} hull="#c8402f" sail="#fffaf0" />
    </>),
  },
  LYS: {
    sky: ["#ffc6b0", "#fff0d4"], sun: { x: 60, y: 150, r: 26, fill: "#fffaf0" },
    art: (<>
      <path d="M-300 326Q20 220 160 226Q320 230 640 326Z" fill="#8aa574" />
      <path d="M96 236V184H204V236Z" fill="#fffaf2" /><path d="M150 236V184H204V236Z" fill="#dfd6d0" /><path d="M116 184L150 162L184 184Z" fill="#dfd6d0" />
      <Tower x={84} w={20} top={150} base={236} fill="#fffaf2" shade="#dfd6d0" cap="flat" capHeight={7} capFill="#c9bdb8" /><Tower x={196} w={20} top={150} base={236} fill="#fffaf2" shade="#dfd6d0" cap="flat" capHeight={7} capFill="#c9bdb8" /><Arches x={122} y={236} w={14} h={36} count={3} gap={7} fill="#8d7683" />
      <Houses width={36} heights={[60, 72, 52]} base={330} colors={["#f0a878", "#f5d08f", "#d97f68", "#f7e2bd"]} roof="#a9503c" /><Water y={328} fill="#4a86a0" ripple="#a9cfd6" /><ArchBridge top={344} base={378} arch={52} pier={10} rise={24} fill="#d3b48c" />
    </>),
  },
  BOD: {
    sky: ["#f4c9bd", "#fff1d8"], sun: { x: 236, y: 146, r: 26, fill: "#fffaf0" },
    art: (<>
      <path d="M-900 318V232H1200V318Z" fill="#f0dab2" /><path d="M-900 232L-880 206H1180L1200 232Z" fill="#6f7c94" /><Columns x={-890} y={248} w={9} h={24} count={95} step={22} fill="#9c8a7a" /><Arches x={-890} y={318} w={10} h={30} count={95} gap={12} fill="#9c8a7a" />
      <path d="M98 318V218H202V318Z" fill="#fbead0" /><path d="M150 318V218H202V318Z" fill="#dcc59e" /><path d="M92 218L150 184L208 218Z" fill="#dcc59e" /><path d="M110 200Q116 168 150 164Q184 168 190 200L150 184Z" fill="#56627c" />
      <Columns x={106} y={226} w={8} h={52} count={6} step={16} fill="#b39c78" /><Arches x={108} y={318} w={14} h={32} count={4} gap={9} fill="#7f6a5c" />
      <Water y={318} fill="#86b2c0" ripple="#dcebea" /><path d="M98 318H202V384H98Z" fill="#fbead0" opacity={0.45} /><path d="M92 384L150 410L208 384Z" fill="#dcc59e" opacity={0.45} />
    </>),
  },
  MAN: {
    sky: ["#bccbd8", "#f6e0cf"], sun: { x: 60, y: 146, r: 22, fill: "#fff8ee" },
    art: (<>
      <Blocks heights={[70, 100, 60, 130, 84]} width={44} fill="#a8b4c0" />
      <path d="M52 332V256H248V332Z" fill="#c98a5a" /><path d="M150 332V256H248V332Z" fill="#a86f45" />{[60, 104, 178, 222].map((x) => <path key={x} d={`M${x - 6} 258L${x + 8} 232L${x + 22} 258Z`} fill="#7a4e34" />)}
      <Tower x={130} w={40} top={164} fill="#d99c68" shade="#b0774a" /><path d="M128 164V152H172V164Z" fill="#8c5a3a" /><path d="M134 152L150 84L166 152Z" fill="#7a4e34" /><circle cx={150} cy={184} r={12} fill="#fff8e6" /><path d="M150 176V184L156 187" stroke="#3a2c2a" strokeWidth={2.5} fill="none" />
      <Arches x={140} y={250} w={8} h={34} count={2} gap={4} fill="#5f4032" /><Arches x={62} y={318} w={12} h={36} count={9} gap={9} fill="#5f4032" /><Ground fill="#7f8a94" /><path d="M-900 350H1200v8H-900Z" fill="#f2c14e" />
    </>),
  },
  EDI: {
    sky: ["#c7bfe6", "#ffdccb"], sun: { x: 64, y: 176, r: 26, fill: "#fff6ea" },
    art: (<>
      <Hills y={318} height={40} width={420} fill="#9d9ac0" />
      <path d="M22 334L52 262L96 244L120 220H236L262 258L292 334Z" fill="#6c6a78" /><path d="M180 220H236L262 258L292 334H200Z" fill="#53515f" />
      <path d="M92 246V196H108V204H122V180H146V190H160V166H192V186H216V200H238V230L120 226Z" fill="#b8a898" /><path d="M160 226V166H192V186H216V200H238V230Z" fill="#94857a" /><path d="M163 166L176 146L189 166ZM122 180L134 164L146 180Z" fill="#5a5566" />
      <Columns x={98} y={212} w={5} h={9} count={9} step={15} fill="#5a5566" /><Houses width={30} heights={[34, 48, 40]} base={340} colors={["#a89482", "#8f7f78", "#bfa991"]} roof="#4c4859" />
      <Ground y={338} fill="#5f8a5a" /><Trees y={360} step={40} r={12} fill="#44703f" trunk="#4a3a30" />
    </>),
  },
  LPL: {
    sky: ["#b7d3e6", "#fbe6cf"], sun: { x: 238, y: 146, r: 24, fill: "#fffaf0" },
    art: (<>
      <Blocks heights={[60, 86, 50, 74]} width={52} base={320} fill="#b3bcc8" />
      <path d="M76 320V194H224V320Z" fill="#e3d6c2" /><path d="M150 320V194H224V320Z" fill="#bfb09c" />{[[82, 140], [190, 140]].map(([x, t]) => <g key={x}><Tower x={x} w={28} top={t} base={194} fill="#e3d6c2" shade="#bfb09c" cap="dome" capHeight={18} capFill="#8d9a92" /><circle cx={x + 14} cy={t + 20} r={8} fill="#fffaf0" /><path d={`M${x + 4} ${t - 22}Q${x + 14} ${t - 12} ${x + 24} ${t - 26}L${x + 16} ${t - 14}H${x + 12}Z`} fill="#4f8d7c" /></g>)}
      <Windows x={86} y={208} cols={12} rows={5} fill="#6f6a72" /><Arches x={92} y={320} w={16} h={28} count={5} gap={9} fill="#5f5a66" />
      <Water y={320} fill="#53788e" ripple="#adc6cf" /><path d="M170 352H268L256 370H182Z" fill="#c8402f" /><path d="M190 352V336H244V352Z" fill="#fff" /><path d="M212 336V318H224V336Z" fill="#26313f" />
    </>),
  },
  BRS: {
    sky: ["#a9d8ef", "#ffe6cc"], sun: { x: 150, y: 150, r: 26, fill: "#fffce9" },
    art: (<>
      <path d="M-900 420V212H36L64 250L78 336L96 420ZM1200 420V212H264L236 250L222 336L204 420Z" fill="#a08a72" /><path d="M-900 226V204H34L46 226ZM1200 226V204H266L254 226Z" fill="#6f9a56" /><path d="M264 212L236 250L222 336L204 420H250Q240 320 290 226Z" fill="#84705c" />
      <Suspension deck={214} towers={[52, 248]} top={138} base={250} fill="#5d4f4a" w={16} /><Ground y={392} fill="#6f9a56" /><path d="M100 420Q130 376 150 372Q176 376 200 420Z" fill="#6fa6b4" />
      {[[104, 112, "#c8402f", "#f2c14e"], [196, 90, "#2f6fa0", "#fff3da"]].map(([x, y, a, c]) => <g key={x} transform={`translate(${x} ${y})`}><path d="M-20 0A20 20 0 0 1 20 0Q18 16 5 28H-5Q-18 16 -20 0Z" fill={String(a)} /><path d="M-7 -18Q0 -22 7 -18Q10 8 3 28H-3Q-10 8 -7 -18Z" fill={String(c)} /><rect x={-4} y={33} width={8} height={7} fill="#6f4526" /></g>)}
    </>),
  },
  NCL: {
    sky: ["#b9d6ea", "#ffe3cc"], sun: { x: 236, y: 130, r: 24, fill: "#fffaf0" },
    art: (<>
      <Blocks heights={[50, 74, 44, 62]} width={48} base={322} fill="#b5a79c" />
      <path d="M22 318Q150 40 278 318" stroke="#3f8a74" strokeWidth={13} fill="none" /><path d="M46 318Q150 84 254 318" stroke="#34735f" strokeWidth={5} fill="none" /><path d="M-900 244H1200" stroke="#3f8a74" strokeWidth={9} />
      <path d="M78 244V222M102 244V186M126 244V166M150 244V158M174 244V166M198 244V186M222 244V222" stroke="#34735f" strokeWidth={3} /><Tower x={2} w={34} top={222} base={330} fill="#d9c6ac" shade="#b39f86" /><Tower x={264} w={34} top={222} base={330} fill="#d9c6ac" shade="#b39f86" />
      <Water y={320} fill="#4f7f94" ripple="#aeccd4" /><Boat x={150} y={352} hull="#26313f" sail="#fff" />
    </>),
  },
  GLA: {
    sky: ["#c2cce0", "#f9e0d2"], sun: { x: 60, y: 150, r: 24, fill: "#fff8ee" },
    art: (<>
      <Hills y={320} height={48} width={380} fill="#93a78c" />
      <path d="M34 332V250H266V332Z" fill="#b98b72" /><path d="M150 332V250H266V332Z" fill="#966b57" /><Tower x={34} w={24} top={226} fill="#b98b72" shade="#966b57" cap="spire" capHeight={34} capFill="#5b5a6c" /><Tower x={242} w={24} top={226} fill="#b98b72" shade="#966b57" cap="spire" capHeight={34} capFill="#5b5a6c" />
      <Tower x={130} w={40} top={172} fill="#c99a80" shade="#9f745f" /><path d="M126 172L132 150L136 172ZM164 172L168 150L174 172Z" fill="#9f745f" /><path d="M134 172L150 84L166 172Z" fill="#7d6470" />
      <Arches x={66} y={290} w={8} h={24} count={6} gap={2} fill="#54404a" /><Arches x={178} y={290} w={8} h={24} count={6} gap={2} fill="#54404a" /><Arches x={142} y={222} w={7} h={34} count={2} gap={3} fill="#54404a" /><Arches x={138} y={332} w={24} h={42} count={1} gap={0} fill="#54404a" />
      <Ground fill="#5f8f56" /><Trees y={352} step={58} r={15} fill="#447243" trunk="#4a3a30" />
    </>),
  },
  BHX: {
    sky: ["#f6c5b6", "#fff0d6"], sun: { x: 62, y: 150, r: 26, fill: "#fffaf0" },
    art: (<>
      <Blocks heights={[64, 92, 54, 80]} width={50} fill="#c9a49c" /><Tower x={198} w={30} top={128} fill="#e9dccb" shade="#c4b3a0" /><Tower x={204} w={18} top={108} base={128} fill="#e9dccb" shade="#c4b3a0" cap="spire" capHeight={36} capFill="#6f9a86" />
      <path d="M62 332V262Q62 220 104 214Q150 204 176 226Q190 238 188 332Z" fill="#5f7fae" /><path d="M140 208Q168 214 176 226Q190 238 188 332H140Z" fill="#486592" />
      {[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4, 5, 6].map((c) => { const x = 76 + c * 16 + (r % 2) * 8; return x < 182 && (r > 0 || (c > 1 && c < 5)) ? <circle key={`${r}-${c}`} cx={x} cy={232 + r * 17} r={6} fill="#dbe6f2" /> : null; }))}
      <Water y={330} fill="#4f7486" ripple="#a5c3cc" /><path d="M30 358H214L206 374H38Z" fill="#a83232" /><path d="M58 358V342H190V358Z" fill="#2f5d4a" /><path d="M70 346h14v8h-14ZM100 346h14v8h-14ZM130 346h14v8h-14ZM160 346h14v8h-14Z" fill="#f2c14e" />
    </>),
  },
  BFS: {
    sky: ["#b5d2e2", "#f8e6d0"], sun: { x: 232, y: 140, r: 24, fill: "#fffaf0" },
    art: (<>
      <Hills y={320} height={58} width={460} fill="#87a585" />
      <path d="M44 322L76 214L112 236V322Z" fill="#dfe7ea" /><path d="M112 322V236L150 192L188 236V322Z" fill="#f4f7f8" /><path d="M150 192L188 236V322H150Z" fill="#c3d0d6" /><path d="M188 322V236L224 214L256 322Z" fill="#aebdc6" />
      <path d="M76 214L112 236V254L70 238ZM224 214L188 236V254L230 238Z" fill="#8fa3b0" /><path d="M130 322V272H170V322Z" fill="#4a6578" />
      <path d="M-60 318V188H-46V206H-10V188H4V318H-8V222H-48V318ZM278 318V176H292V196H340V176H354V318H342V212H290V318Z" fill="#f0b93a" /><Water y={320} fill="#4d7d94" ripple="#adccd4" /><path d="M150 322L188 322V360L150 384L112 360V322Z" fill="#f4f7f8" opacity={0.25} />
    </>),
  },
  DUB: {
    sky: ["#bcd9e6", "#ffe7c9"], sun: { x: 62, y: 140, r: 24, fill: "#fffaf0" },
    art: (<>
      <Houses width={40} heights={[82, 100, 90, 74]} base={312} colors={["#b5533f", "#e9c08a", "#4f7f7a", "#d98a5a"]} roof="#5a4650" />
      <Water y={312} fill="#4f7f72" ripple="#a5c9b8" /><path d="M-900 312H34V350H-900ZM266 312H1200V350H266Z" fill="#a89c8c" />
      <path d="M30 330Q150 226 270 330V318Q150 206 30 318Z" fill="#fffdf6" /><path d="M30 344Q150 252 270 344V330Q150 238 30 330Z" fill="#dfe0d8" />
      <path d="M40 310V286M66 294V268M94 280V254M122 272V246M150 270V240M178 272V246M206 280V254M234 294V268M260 310V286" stroke="#fffdf6" strokeWidth={4} /><path d="M34 292Q150 200 266 292" stroke="#fffdf6" strokeWidth={5} fill="none" />
      {[94, 150, 206].map((x) => { const y = x === 150 ? 206 : 218; return <g key={x}><path d={`M${x - 2} ${y + 40}V${y}h4v40Z`} fill="#fffdf6" /><path d={`M${x - 7} ${y}L${x - 5} ${y - 14}h10L${x + 7} ${y}Z`} fill="#f2c14e" /></g>; })}
    </>),
  },
  BER: {
    sky: ["#c3d3ee", "#ffe6cf"], sun: { x: 60, y: 140, r: 24, fill: "#fffaf0" },
    art: (<>
      <path d="M221 332L225 164H231L235 332Z" fill="#aab4c4" /><circle cx={228} cy={156} r={16} fill="#8f9bb0" /><path d="M226 142L228 74L230 142Z" fill="#c8402f" /><path d="M212 154H244V160H212Z" fill="#6f7c94" />
      <Trees y={334} step={52} r={24} fill="#8aa882" trunk="#6f5a48" />
      <path d="M56 238H244V214H56ZM70 214V196H230V214ZM50 244H250V236H50Z" fill="#f0d9ae" /><path d="M150 244V196H230V214H244V236H250V244Z" fill="#d3b680" />
      {[62, 94, 126, 162, 194, 226].map((x) => <g key={x}><rect x={x} y={244} width={14} height={88} fill="#f0d9ae" /><rect x={x + 8} y={244} width={6} height={88} fill="#c7a86f" /></g>)}
      <path d="M126 196V184H174V196ZM132 184Q134 166 142 170L146 184ZM146 184Q148 162 156 168L158 184ZM160 184Q162 166 170 170L172 184Z" fill="#4f8d7c" /><path d="M150 172V152M144 158H156" stroke="#4f8d7c" strokeWidth={4} /><Ground fill="#a9a29a" /><path d="M140 332H162L200 440H102Z" fill="#c9c2b8" />
    </>),
  },
  MUC: {
    sky: ["#a5d3f2", "#fff0d2"], sun: { x: 236, y: 140, r: 26, fill: "#fffce9" },
    art: (<>
      <Peaks y={312} heights={[110, 84, 128, 96]} width={120} fill="#9db3d2" snow="#fff" />
      <path d="M118 332V236L150 204L182 236V332Z" fill="#c4633f" /><path d="M150 204L182 236V332H150Z" fill="#a04b2e" />
      <Tower x={88} w={36} top={160} fill="#d0714a" shade="#a85336" cap="onion" capHeight={48} capFill="#5f9c8a" /><Tower x={176} w={36} top={160} fill="#d0714a" shade="#a85336" cap="onion" capHeight={48} capFill="#4a8272" />
      {[88, 176].map((x) => <g key={x}><circle cx={x + 18} cy={184} r={9} fill="#fff8e6" /><Arches x={x + 9} y={234} w={7} h={28} count={2} gap={4} fill="#6b3325" /><Arches x={x + 9} y={284} w={7} h={28} count={2} gap={4} fill="#6b3325" /></g>)}
      <Houses from={-880} count={24} width={40} heights={[46, 58]} colors={["#f7dfa8", "#e9b184"]} roof="#a8472e" /><Houses from={216} count={24} width={40} heights={[58, 46]} colors={["#f7dfa8", "#e9b184"]} roof="#a8472e" /><Ground fill="#6f9a5a" />
    </>),
  },
  FRA: {
    sky: ["#b0c8ea", "#ffdfca"], sun: { x: 62, y: 156, r: 26, fill: "#fff8ee" },
    art: (<>
      <Blocks heights={[70, 110, 84, 130, 60]} width={42} base={320} fill="#93a9c8" />
      <Tower x={108} w={34} top={104} base={320} fill="#5f7fae" shade="#466490" /><path d="M118 104V72H122V104Z" fill="#466490" /><Tower x={176} w={36} top={134} base={320} fill="#7d6f96" shade="#5f527a" cap="spire" capHeight={34} capFill="#5f527a" /><Tower x={144} w={26} top={166} base={320} fill="#4a5a80" shade="#364568" cap="dome" capHeight={10} />
      <Windows x={112} y={118} cols={3} rows={10} fill="#ffe59a" /><Windows x={182} y={146} cols={3} rows={8} fill="#ffe59a" />
      <Houses width={34} heights={[34, 42, 30]} base={322} colors={["#fbf0dc", "#e3a27c", "#f3d29a"]} roof="#7a4038" window="#7a4038" /><Water y={320} fill="#4d7f9c" ripple="#a9cad6" /><ArchBridge top={338} base={366} arch={58} pier={12} rise={20} fill="#b5604a" />
    </>),
  },
  HAM: {
    sky: ["#bcd3e6", "#fde4d0"], sun: { x: 60, y: 140, r: 24, fill: "#fffaf0" },
    art: (<>
      <Blocks heights={[40, 54, 36]} width={56} base={322} fill="#b9b5bd" />
      <path d="M58 322V244H240V322Z" fill="#9c4a38" /><path d="M150 322V244H240V322Z" fill="#7d382b" /><Columns x={68} y={258} w={7} h={9} count={12} step={14} fill="#e3b49a" /><Columns x={68} y={284} w={7} h={9} count={12} step={14} fill="#e3b49a" />
      <path d="M58 242V166Q74 196 98 170Q122 144 148 176Q176 198 204 152Q222 124 240 132V242Z" fill="#cfe4ec" /><path d="M150 242V178Q176 198 204 152Q222 124 240 132V242Z" fill="#9fc0cf" />
      <path d="M74 204h12v12h-12ZM98 190h12v12h-12ZM122 206h12v12h-12ZM170 212h12v12h-12ZM194 190h12v12h-12ZM216 172h12v12h-12ZM98 220h12v12h-12ZM216 206h12v12h-12Z" fill="#6f97ab" /><Water y={320} fill="#3f6f86" ripple="#a2c4cf" /><Boat x={104} y={352} hull="#26313f" sail="#fff" /><path d="M176 356H272L262 372H184Z" fill="#c8402f" /><path d="M196 356V342H240V356Z" fill="#fff" />
    </>),
  },
  DUS: {
    sky: ["#c9d2f0", "#ffe2ce"], sun: { x: 60, y: 150, r: 24, fill: "#fff8ee" },
    art: (<>
      <Blocks heights={[44, 62, 38, 54]} width={50} base={322} fill="#b0b6cc" />
      <path d="M196 322L201 138H209L214 322Z" fill="#cfd4de" /><path d="M186 156H224L216 134H194Z" fill="#7a86a0" /><path d="M203 134L205 74L207 134Z" fill="#c8402f" />
      <path d="M52 322V232L70 224V214L88 222V322Z" fill="#fffaf0" /><path d="M70 214L88 222V322H74Z" fill="#dcd8d4" /><path d="M94 322V204L110 196L126 208V322Z" fill="#c4cad4" /><path d="M110 196L126 208V322H112Z" fill="#98a2b2" /><path d="M132 322V240L146 230L166 242V322Z" fill="#b5533f" /><path d="M146 230L166 242V322H150Z" fill="#8f3e2e" />
      <path d="M60 242h8v8h-8ZM60 262h8v8h-8ZM60 282h8v8h-8ZM102 222h8v8h-8ZM102 244h8v8h-8ZM102 266h8v8h-8ZM102 288h8v8h-8ZM138 256h8v8h-8ZM138 278h8v8h-8ZM138 300h8v8h-8Z" fill="#4a5a72" /><Water y={320} fill="#4d7f98" ripple="#a9cad6" />
    </>),
  },
  LDY: {
    sky: ["#a9c8e6", "#fbe4cc"], sun: { x: 142, y: 108, r: 26, fill: "#fffaf0" },
    art: (<>
      <Hills y={300} height={56} width={420} fill="#9ab58f" />
      <Houses width={36} heights={[62, 74, 66, 80]} base={330} colors={["#f0d3a5", "#e6b8a0", "#fbeed5", "#c9d6d9"]} roof="#6f6a78" />
      <Tower x={62} w={30} top={170} base={300} fill="#b5b0a8" shade="#928c86" cap="spire" capHeight={86} capFill="#6f7a86" /><path d="M60 172V160L63 152L66 160V172ZM88 172V160L91 152L94 160V172Z" fill="#928c86" /><Arches x={71} y={208} w={12} h={26} count={1} gap={0} fill="#5f5a62" />
      <path d="M146 300V224H262V300Z" fill="#c9705a" /><path d="M204 300V224H262V300Z" fill="#a5523f" /><path d="M142 226L158 202H250L266 226Z" fill="#5f6a78" /><path d="M150 226L166 196L182 226ZM226 226L242 196L258 226Z" fill="#d98a70" /><Arches x={154} y={262} w={9} h={26} count={3} gap={5} fill="#fbe4b4" /><Arches x={222} y={262} w={9} h={26} count={3} gap={5} fill="#fbe4b4" />
      <path d="M190 300V146H218V300Z" fill="#d98a70" /><path d="M204 300V146H218V300Z" fill="#a5523f" /><path d="M186 150V142H222V150Z" fill="#8a4030" /><circle cx={204} cy={168} r={11} fill="#fffaf0" /><path d="M204 161V168L209 171" stroke="#2c2a33" strokeWidth={2} fill="none" /><path d="M188 142L198 120H210L220 142ZM198 120L204 92L210 120Z" fill="#4f8a7a" /><Arches x={195} y={214} w={7} h={26} count={2} gap={4} fill="#5a2f28" />
      <path d={`M-900 344V278${"h14v-10h16v10".repeat(70)}V344Z`} fill="#a89e90" /><path d="M-900 284H1200V290H-900Z" fill="#8a8074" />
      <path d="M-900 304H1200M-900 322H1200" stroke="#938979" strokeWidth={3} strokeDasharray="22 9" /><path d="M-886 313H1200M-880 332H1200" stroke="#938979" strokeWidth={3} strokeDasharray="15 13" />
      <path d="M88 346V262H172V346Z" fill="#c4baa8" /><path d="M130 346V262H172V346Z" fill="#a89e90" /><path d="M82 264V254H178V264Z" fill="#8a8074" /><path d="M92 254L130 236L168 254Z" fill="#c4baa8" /><path d="M106 348V308a24 24 0 0 1 48 0V348Z" fill="#5f6f7a" /><path d="M114 348V310a16 16 0 0 1 32 0V348Z" fill="#cfe0e6" /><path d="M114 348V334H146V348Z" fill="#d6c6aa" />
      {[[30, 1], [228, 1], [-120, 1], [420, 1]].map(([x]) => <g key={x} transform={`translate(${x} 268)`}><path d="M-20 -14L26 -21V-11L-18 -3Z" fill="#2c2f3a" /><path d="M24 -23H29V-9H24Z" fill="#2c2f3a" /><circle cx={-6} cy={2} r={9} fill="#7a4a34" /><circle cx={-6} cy={2} r={4} fill="#c49a6c" /></g>)}
      <Ground y={344} fill="#7fa565" /><path d="M110 344H150Q170 372 214 420H40Q96 372 110 344Z" fill="#d6c6aa" />
    </>),
  },
  VIE: {
    sky: ["#a9cdec", "#ffe9cf"], sun: { x: 226, y: 92, r: 26, fill: "#fffaf0" },
    art: (<>
      <Houses width={44} heights={[70, 84, 76]} base={332} colors={["#f3dcb4", "#f0c9b0", "#fbeed8"]} roof="#a9614a" window="#8f7a74" />
      <path d="M112 332V232H262V332Z" fill="#e6d8c0" /><path d="M112 318H262V332H112Z" fill="#c4b294" />
      <path d="M108 236L118 146H258L268 236Z" fill="#f2efe2" />
      {[["#2f7a5c", 158], ["#d9a62e", 174], ["#3a3f4a", 190], ["#2f7a5c", 206], ["#d9a62e", 222]].map(([color, y]) => <path key={y} d={`M116 ${y}${"l9 -9l9 9".repeat(8)}`} stroke={String(color)} strokeWidth={6} fill="none" />)}
      <path d="M116 142H260V149H116Z" fill="#4f5560" />
      {[122, 157, 192, 227].map((x) => <g key={x}><path d={`M${x - 2} 252L${x + 15} 206L${x + 32} 252Z`} fill="#d6c6a8" /><path d={`M${x + 15} 206L${x + 32} 252H${x + 15}Z`} fill="#b8a582" /><circle cx={x + 15} cy={238} r={5} fill="#6b6470" /><path d={`M${x + 8} 312V270Q${x + 8} 260 ${x + 15} 254Q${x + 22} 260 ${x + 22} 270V312Z`} fill="#6b6470" /><path d={`M${x + 15} 312V256`} stroke="#d6c6a8" strokeWidth={2} /></g>)}
      <Tower x={254} w={18} top={176} base={332} fill="#d6c6a8" shade="#b09c7a" cap="spire" capHeight={48} capFill="#5f7a70" />
      <path d="M62 332V214H112V332Z" fill="#e0d0b2" /><path d="M87 332V214H112V332Z" fill="#b8a582" />
      <path d="M67 214V150H107V214Z" fill="#e0d0b2" /><path d="M87 214V150H107V214Z" fill="#b8a582" />
      <path d="M60 218V196L65 178L70 196V218ZM104 218V196L109 178L114 196V218ZM64 154V136L69 118L74 136V154ZM100 154V136L105 118L110 136V154Z" fill="#c4b294" />
      <path d="M72 152L87 30L102 152Z" fill="#d6c6a8" /><path d="M87 30L102 152H87Z" fill="#a08c6a" /><path d="M78 118H96M81 92H93M83 70H91" stroke="#8a7656" strokeWidth={3} /><circle cx={87} cy={28} r={4} fill="#d9a62e" />
      <path d="M78 206V174Q78 166 87 160Q96 166 96 174V206ZM76 312V246Q76 236 87 228Q98 236 98 246V312Z" fill="#6b6470" /><path d="M87 206V162M87 312V230M76 272H98" stroke="#d6c6a8" strokeWidth={2} />
      <Ground fill="#c9b8a5" /><path d="M-900 350H1200M-900 374H1200" stroke="#b09c88" strokeWidth={3} strokeDasharray="26 8" />
    </>),
  },
  SZG: {
    sky: ["#a9d6f0", "#ffeed4"], sun: { x: 58, y: 130, r: 24, fill: "#fffce9" },
    art: (<>
      <Peaks y={318} heights={[150, 110, 168, 126]} width={130} fill="#8fa9cb" snow="#fff" /><path d="M10 326Q60 236 100 222H214Q258 238 300 326Z" fill="#5f8a5c" />
      <path d="M84 230V186H104V172H128V186H146V160H182V182H206V196H226V230Z" fill="#fff8ea" /><path d="M154 230V160H182V182H206V196H226V230Z" fill="#dccfbb" /><path d="M101 172L116 156L131 172ZM143 160L164 142L185 160ZM206 196L216 184L228 196Z" fill="#8f5a4c" /><Columns x={92} y={200} w={5} h={9} count={9} step={14} fill="#7f7280" />
      <Houses width={36} heights={[38, 48, 42]} base={334} colors={["#fbe3b4", "#f0b98c", "#fff5e2"]} roof="#6f7c86" /><Dome x={150} y={300} r={22} h={28} fill="#7fb0a0" shade="#5c8d7e" /><path d="M130 334V300H170V334Z" fill="#fff8ea" /><Water y={334} fill="#5a9ab0" ripple="#b5dbe0" />
    </>),
  },
  PRG: {
    sky: ["#d3c4ee", "#ffdcc6"], sun: { x: 62, y: 160, r: 26, fill: "#fff6ea" },
    art: (<>
      <path d="M-200 322Q0 226 160 236Q320 240 520 322Z" fill="#8fa57e" /><path d="M-10 246V222H214V246Z" fill="#f5dfb8" /><path d="M-14 222L-4 212H208L218 222Z" fill="#b5604a" />
      {[70, 92, 126].map((x, i) => <path key={x} d={`M${x} 214V${[150, 150, 128][i] + 24}L${x + 8} ${[150, 150, 128][i] - 14}L${x + 16} ${[150, 150, 128][i] + 24}V214Z`} fill="#5d5670" />)}
      <Houses width={34} heights={[40, 54, 46]} base={322} colors={["#f7d99a", "#e9a27c", "#fbecd0", "#c9d0a8"]} roof="#b34a34" /><Water y={318} fill="#4f7fa0" ripple="#a9cbd8" />
      <ArchBridge top={316} base={356} arch={56} pier={16} rise={28} fill="#c9a577" /><Tower x={196} w={44} top={186} base={344} fill="#a8875f" shade="#836646" /><path d="M192 186L206 136H230L244 186Z" fill="#3f3a4c" /><path d="M194 186L198 160L204 186ZM232 186L238 160L242 186Z" fill="#3f3a4c" /><Arches x={206} y={344} w={24} h={52} count={1} gap={0} fill="#4a3a30" /><Arches x={210} y={250} w={7} h={26} count={2} gap={3} fill="#4a3a30" />
    </>),
  },
  KRK: {
    sky: ["#bcdcf0", "#ffe4c8"], sun: { x: 236, y: 146, r: 26, fill: "#fffce9" },
    art: (<>
      <Houses width={42} heights={[56, 70, 62]} colors={["#f3cf8c", "#e9a48a", "#cfd9b8"]} roof="#a84a34" />
      <path d="M118 332V236L150 196L182 236V332Z" fill="#c1623e" /><path d="M150 196L182 236V332H150Z" fill="#9c492d" /><path d="M142 332V252Q150 240 158 252V332Z" fill="#5d3a34" />
      <Tower x={88} w={36} top={146} fill="#d0744c" shade="#a85536" /><path d="M86 146L96 118L92 118L106 62L120 118H116L126 146Z" fill="#4f5a70" /><path d="M94 126H118V131H94Z" fill="#f0bd3e" /><Tower x={176} w={34} top={176} fill="#d0744c" shade="#a85536" cap="dome" capHeight={30} capFill="#4f5a70" /><path d="M189 148V134H197V148Z" fill="#4f5a70" />
      <Arches x={98} y={196} w={6} h={30} count={2} gap={4} fill="#5d3a34" /><Arches x={98} y={246} w={6} h={30} count={2} gap={4} fill="#5d3a34" /><Arches x={186} y={222} w={6} h={28} count={2} gap={3} fill="#5d3a34" /><Ground fill="#b8a58c" /><path d="M-900 360H1200v6H-900Z" fill="#a08c74" />
    </>),
  },
  WAW: {
    sky: ["#c4d0ee", "#ffe0c8"], sun: { x: 60, y: 146, r: 26, fill: "#fff8ee" },
    art: (<>
      <Blocks heights={[80, 120, 64, 140, 96]} width={46} fill="#a5b4d0" />
      <path d="M60 332V274H240V332Z" fill="#dcc3a0" /><path d="M150 332V274H240V332Z" fill="#b89c78" /><path d="M96 274V240H204V274Z" fill="#e6d0b0" /><path d="M150 274V240H204V274Z" fill="#c0a582" />
      <Tower x={118} w={64} top={150} fill="#ecd9bc" shade="#c4aa88" /><Tower x={128} w={44} top={124} base={150} fill="#ecd9bc" shade="#c4aa88" /><path d="M136 124V110H164V124Z" fill="#c4aa88" /><path d="M144 110L150 44L156 110Z" fill="#8f7a66" />
      <Columns x={126} y={164} w={4} h={100} count={7} step={7.6} fill="#a48a6c" /><circle cx={150} cy={138} r={8} fill="#fff8e6" /><Ground fill="#7a9a68" /><Trees y={350} step={50} r={14} fill="#557a4c" trunk="#4a3a30" />
    </>),
  },
  GDN: {
    sky: ["#a9d3e6", "#ffe6ca"], sun: { x: 62, y: 140, r: 24, fill: "#fffaf0" },
    art: (<>
      <Houses width={36} heights={[92, 108, 84, 100]} base={324} colors={["#d98a62", "#f3d29a", "#8fa8a0", "#c25e4a", "#fbeed4"]} roof="#8f4032" />
      <path d="M112 324V206H188V324Z" fill="#6f4434" /><path d="M112 206L122 170H178L188 206ZM126 170V134L150 112L174 134V170Z" fill="#4c3028" /><path d="M150 324V206H188V324ZM150 170V112L174 134V170Z" fill="#3c2520" opacity={0.5} /><path d="M174 142L206 154V162H174Z" fill="#4c3028" /><path d="M202 160V196" stroke="#4c3028" strokeWidth={3} />
      <Tower x={98} w={22} top={214} base={324} fill="#b5604a" shade="#8f4536" /><Tower x={180} w={22} top={214} base={324} fill="#b5604a" shade="#8f4536" /><Arches x={136} y={324} w={28} h={56} count={1} gap={0} fill="#24181a" /><Water y={322} fill="#3f7488" ripple="#a2c7cf" /><Boat x={62} y={354} hull="#5a2f20" sail="#fff3da" />
    </>),
  },
  ZRH: {
    sky: ["#a5d5f2", "#fff0d8"], sun: { x: 60, y: 126, r: 24, fill: "#fffce9" },
    art: (<>
      <Peaks y={306} heights={[124, 90, 146, 104]} width={130} fill="#9ab2d4" snow="#fff" /><Hills y={318} height={30} width={280} fill="#7fa57a" />
      <Houses width={36} heights={[46, 58, 50]} base={326} colors={["#fbeccd", "#f0c89c", "#dfe0c8", "#e9ab8a"]} roof="#8c4f42" />
      <path d="M120 326V230H180V326Z" fill="#dccfb8" /><path d="M150 326V230H180V326Z" fill="#b9aa92" /><Tower x={96} w={34} top={158} base={326} fill="#ece0c8" shade="#c4b498" cap="onion" capHeight={52} capFill="#5a6c84" /><Tower x={170} w={34} top={158} base={326} fill="#ece0c8" shade="#c4b498" cap="onion" capHeight={52} capFill="#465670" />
      {[96, 170].map((x) => <g key={x}><Arches x={x + 9} y={196} w={6} h={24} count={2} gap={4} fill="#6f6270" /><Arches x={x + 9} y={240} w={6} h={24} count={2} gap={4} fill="#6f6270" /></g>)}<Water y={324} fill="#2f8fb0" ripple="#a5dbe2" /><Boat x={226} y={354} hull="#c8402f" sail="#fff" />
    </>),
  },
  GVA: {
    sky: ["#93cdf2", "#fff0d6"], sun: { x: 60, y: 120, r: 24, fill: "#fffce9" },
    art: (<>
      <Peaks y={312} heights={[96, 160, 118]} width={190} fill="#9ab4d8" snow="#fff" /><Blocks heights={[40, 52, 46, 36]} width={44} base={322} fill="#f3dcb8" /><path d="M-900 282H1200v5H-900Z" fill="#b98f6c" />
      <Water y={320} fill="#1f84b8" ripple="#a2d8e6" /><path d="M146 330Q142 180 150 74Q196 96 204 300Q178 190 160 150Q158 240 158 330Z" fill="#ffffff" /><path d="M150 74Q196 96 204 300Q186 180 150 74Z" fill="#dcecf4" /><path d="M128 330Q152 316 178 330Z" fill="#fff" /><Boat x={62} y={356} hull="#c8402f" sail="#fff" /><Boat x={248} y={350} hull="#26466a" sail="#fff3da" />
    </>),
  },
  BRU: {
    sky: ["#c3dcee", "#ffe6c9"], sun: { x: 60, y: 140, r: 24, fill: "#fffaf0" },
    art: (<>
      <Trees y={334} step={44} r={24} fill="#8fae84" trunk="#6f5a48" />
      <g stroke="#8794a8" strokeWidth={8}><path d="M150 104L82 146V228L150 272L218 228V146ZM150 104V272M82 146L218 228M218 146L82 228M150 272V332" fill="none" /></g>
      {[[150, 104, 24], [82, 146, 21], [218, 146, 21], [82, 228, 21], [218, 228, 21], [150, 186, 25], [150, 272, 26]].map(([x, y, r]) => <g key={`${x}-${y}`}><circle cx={x} cy={y} r={r} fill="#b9c4d2" /><path d={`M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}Q${x + r * 0.7} ${y} ${x} ${y - r}Z`} fill="#8592a8" /><circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.25} fill="#f0f5f8" /></g>)}
      <path d="M132 334V318H168V334Z" fill="#6f7c92" /><Ground fill="#5f9056" /><path d="M138 332H162L190 440H110Z" fill="#dcd3c0" />
    </>),
  },
  CPH: {
    sky: ["#a5d8ec", "#ffeccf"], sun: { x: 236, y: 128, r: 24, fill: "#fffce9" },
    art: (<>
      <Houses width={42} heights={[104, 124, 112, 96, 118]} base={322} colors={["#e9a23a", "#c8503f", "#2f7f98", "#f3d07a", "#e98a72"]} roof="#6b3b34" window="#fffaf0" /><path d="M-900 312H1200V326H-900Z" fill="#a8937c" />
      <Water y={324} fill="#2c6f88" ripple="#96c4cf" />
      <path d="M44 344H238L222 366H62Z" fill="#7a3a28" /><path d="M44 344H238L235 349H47Z" fill="#f3dcb4" /><path d="M104 344V204M176 344V188" stroke="#4a2a20" strokeWidth={5} /><path d="M238 344L266 330" stroke="#4a2a20" strokeWidth={4} /><path d="M110 224V330H158ZM182 208V330H240Z" fill="#fffaf0" /><path d="M98 226V330H60Z" fill="#eadfce" />
    </>),
  },
  ARN: {
    sky: ["#b5d3f0", "#ffe2c6"], sun: { x: 60, y: 160, r: 26, fill: "#fff8ea" },
    art: (<>
      <Houses width={38} heights={[50, 64, 56]} base={322} colors={["#e9a05a", "#f3cf8c", "#d9765a"]} roof="#6f4a44" />
      <path d="M36 324V262H176V324Z" fill="#a9492f" /><path d="M36 262L46 248H176V262Z" fill="#5f9c8a" /><Arches x={44} y={324} w={12} h={34} count={7} gap={6} fill="#4f2520" />
      <Tower x={168} w={52} top={138} base={324} fill="#b8543a" shade="#8f3d29" /><path d="M172 138V126H216V138Z" fill="#8f3d29" /><Tower x={180} w={28} top={106} base={126} fill="#5f9c8a" shade="#467c6c" cap="dome" capHeight={14} capFill="#467c6c" /><path d="M192 92V74H196V92ZM184 74H188V66H200V74H204V80H184Z" fill="#f0bd3e" /><Arches x={178} y={176} w={7} h={26} count={3} gap={5} fill="#4f2520" />
      <Water y={322} fill="#2f6f98" ripple="#9cc6da" /><Boat x={88} y={352} hull="#fff" sail="#fff" />
    </>),
  },
  OSL: {
    sky: ["#a9cdf0", "#ffe9da"], sun: { x: 232, y: 150, r: 24, fill: "#fffaf0" },
    art: (<>
      <Hills y={316} height={74} width={440} fill="#7f9fae" /><Pines y={318} step={26} heights={[26, 34, 22]} fill="#4f7a78" />
      <path d="M-10 326L112 254L262 218L300 326Z" fill="#ffffff" /><path d="M262 218L300 326H196Z" fill="#d3dde6" /><path d="M118 262V210L206 196V240Z" fill="#8fb5c9" /><path d="M118 262V210L162 203V251Z" fill="#b5d3e0" /><path d="M104 212L112 196L218 180L214 197Z" fill="#fff" /><path d="M134 256V208M150 252V206M166 249V203M182 246V200" stroke="#fff" strokeWidth={2} />
      <path d="M-60 326L40 296H300L340 326Z" fill="#eef3f6" /><Water y={324} fill="#2f6f92" ripple="#a5cbdc" /><Boat x={70} y={354} hull="#c8402f" sail="#fff" />
    </>),
  },
  HEL: {
    sky: ["#a3cdf0", "#f8ebe0"], sun: { x: 62, y: 150, r: 24, fill: "#ffffff" },
    art: (<>
      <Blocks heights={[40, 52, 44]} width={54} fill="#f0cf8f" />
      <path d="M52 312V244H248V312Z" fill="#ffffff" /><path d="M150 312V244H248V312Z" fill="#d6dfe8" /><path d="M96 244L150 214L204 244Z" fill="#e4eaf0" /><path d="M112 236V192H188V236Z" fill="#ffffff" /><path d="M150 236V192H188V236Z" fill="#d6dfe8" />
      <Dome x={150} y={192} r={36} h={46} fill="#5fa08a" shade="#437f6c" finial={22} /><Dome x={74} y={244} r={18} h={24} fill="#5fa08a" shade="#437f6c" /><Dome x={226} y={244} r={18} h={24} fill="#5fa08a" shade="#437f6c" />
      <Columns x={104} y={250} w={8} h={62} count={6} step={17} fill="#a9b8c8" /><Arches x={122} y={228} w={7} h={24} count={5} gap={5} fill="#8fa3b8" /><path d="M20 332L44 312H256L280 332Z" fill="#c9d3dc" /><path d="M30 324H270M38 317H262" stroke="#a3b1c0" strokeWidth={2} /><Ground fill="#a9b0ba" />
    </>),
  },
  RIX: {
    sky: ["#b9d6ec", "#ffe5cc"], sun: { x: 238, y: 130, r: 24, fill: "#fffaf0" },
    art: (<>
      <Tower x={36} w={28} top={186} fill="#c98a6a" shade="#a56a4e" /><path d="M34 186L40 160H60L66 186ZM42 160L50 84L58 160Z" fill="#4f7f78" />
      <Houses width={44} heights={[72, 88]} colors={["#f0cf98", "#a9bfa8"]} roof="#7d4238" />
      <path d="M88 332V214H98V198H108V180H118V162H128V142H140V122H152V142H164V162H174V180H184V198H194V214H204V332Z" fill="#c8503a" /><path d="M146 332V122H152V142H164V162H174V180H184V198H194V214H204V332Z" fill="#a43c2b" /><path d="M88 214h116v5H88ZM108 180h76v5h-76ZM88 262h116v5H88Z" fill="#fff3da" /><circle cx={146} cy={194} r={11} fill="#3f6fa8" /><circle cx={146} cy={194} r={5} fill="#f0bd3e" />
      <Arches x={100} y={256} w={14} h={30} count={4} gap={12} fill="#fff3da" /><Arches x={134} y={332} w={24} h={48} count={1} gap={0} fill="#4f2520" /><Arches x={100} y={318} w={14} h={36} count={1} gap={0} fill="#fff3da" /><Arches x={178} y={318} w={14} h={36} count={1} gap={0} fill="#fff3da" /><path d="M146 122V100H148V122Z" fill="#f0bd3e" /><Ground fill="#a89c90" />
    </>),
  },
  TLL: {
    sky: ["#b3d3ee", "#ffe2cf"], sun: { x: 232, y: 150, r: 24, fill: "#fffaf0" },
    art: (<>
      <Tower x={136} w={28} top={176} fill="#f5efe4" shade="#d0c8bc" cap="spire" capHeight={110} capFill="#54707c" />
      <Houses width={40} heights={[58, 70, 50]} colors={["#f7e3b8", "#e9b08a", "#cfdcc8"]} roof="#c25a3c" />
      <path d="M-900 336V276H1200V336Z" fill="#b8ab98" /><Columns x={-896} y={268} w={9} h={9} count={132} step={16} fill="#b8ab98" />
      {[[46, 204], [92, 220], [210, 204]].map(([x, t]) => <Tower key={x} x={x} w={40} top={t} base={336} fill="#cfc3b0" shade="#a89a86" cap="spire" capHeight={52} capFill="#c8503a" />)}<Columns x={60} y={226} w={5} h={12} count={2} step={9} fill="#5f554e" /><Columns x={224} y={226} w={5} h={12} count={2} step={9} fill="#5f554e" /><Ground fill="#6f9a5c" /><Trees y={356} step={52} r={14} fill="#4c7a48" trunk="#4a3a30" />
    </>),
  },
  VNO: {
    sky: ["#bfd9f0", "#ffe6cc"], sun: { x: 60, y: 136, r: 24, fill: "#fffce9" },
    art: (<>
      <path d="M130 324Q180 226 228 220Q276 226 330 324Z" fill="#7fa870" /><Tower x={208} w={42} top={160} base={228} fill="#c4633f" shade="#9c4a2e" /><path d="M229 160V130H252L246 136L252 142H229" fill="#f2c14e" stroke="#6f4526" strokeWidth={2} />
      <path d="M66 332V258H186V332Z" fill="#fffdf8" /><path d="M126 332V258H186V332Z" fill="#dcdfe4" /><path d="M58 258L126 224L194 258Z" fill="#fffdf8" /><path d="M126 224L194 258H126Z" fill="#dcdfe4" /><Columns x={72} y={264} w={9} h={68} count={6} step={19.6} fill="#a9b1bf" />
      <Tower x={14} w={30} top={176} fill="#fffdf8" shade="#d3d8e0" /><Tower x={18} w={22} top={150} base={176} fill="#fffdf8" shade="#d3d8e0" cap="dome" capHeight={18} capFill="#7a8698" /><Arches x={20} y={214} w={6} h={24} count={2} gap={6} fill="#8794a8" /><Arches x={20} y={262} w={6} h={24} count={2} gap={6} fill="#8794a8" /><Ground fill="#c3bcb0" /><Trees y={344} from={236} count={20} step={48} r={18} fill="#5a8a52" trunk="#4a3a30" />
    </>),
  },
};
