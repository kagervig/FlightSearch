/** Regional scenes for the United States, Canada and Mexico, for airports whose city has no landmark scene. */

import { Arches, Cactus, Columns, Dome, Ground, Hills, Houses, Lighthouse, Palm, Peaks, Pines, Shore, Tower, Trees, Water, type Scene } from "./sceneParts";

/** Red barn with a white-trimmed door. */
function Barn({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-40 0V-44L-28 -66L0 -80L28 -66L40 -44V0Z" fill="#b5402f" />
      <path d="M0 0V-80L28 -66L40 -44V0Z" fill="#8f3024" />
      <path d="M-46 -42L-32 -70L0 -86L32 -70L46 -42L38 -44L26 -64L0 -76L-26 -64L-38 -44Z" fill="#5a4a50" />
      <path d="M-16 0V-34H16V0Z" fill="#fff6e6" /><path d="M-12 0V-30H12V0Z" fill="#8f3024" /><path d="M-12 -30L12 0M12 -30L-12 0" stroke="#fff6e6" strokeWidth={3} />
      <path d="M-7 -60h14v12h-14Z" fill="#fff6e6" />
    </g>
  );
}

/** Flat-topped sandstone butte. */
function Mesa({ x, y, w, h, fill, shade }: { x: number; y: number; w: number; h: number; fill: string; shade: string }) {
  return (
    <g>
      <path d={`M${x} ${y}L${x + w * 0.2} ${y - h * 0.4}L${x + w * 0.24} ${y - h}H${x + w * 0.76}L${x + w * 0.8} ${y - h * 0.4}L${x + w} ${y}Z`} fill={fill} />
      <path d={`M${x + w * 0.56} ${y}L${x + w * 0.6} ${y - h}H${x + w * 0.76}L${x + w * 0.8} ${y - h * 0.4}L${x + w} ${y}Z`} fill={shade} />
      <path d={`M${x + w * 0.23} ${y - h * 0.76}h${w * 0.54}v${h * 0.07}h${-w * 0.54}Z`} fill={shade} opacity={0.6} />
    </g>
  );
}

export const NORTH_AMERICA_COUNTRIES: Record<string, Scene> = {
  "usa-new-england": {
    sky: ["#a5cbe8", "#ffe4c9"], sun: { x: 60, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      <Hills y={302} height={76} width={400} fill="#c98a4f" /><Trees y={308} step={30} r={22} fill="#d9653a" trunk="#5a4030" /><Trees y={318} from={-885} step={42} r={18} fill="#eaa53f" trunk="#5a4030" /><path d="M150 332V276L190 248L230 276V332Z" fill="#fffdf8" /><path d="M190 248L230 276V332H190Z" fill="#dcd9d6" /><Tower x={174} w={32} top={206} base={280} fill="#fffdf8" shade="#dcd9d6" cap="spire" capHeight={72} capFill="#e9e6e2" /><path d="M182 332v-34h16v34Z" fill="#8f3a30" /><Arches x={158} y={312} w={9} h={24} count={1} gap={0} fill="#5f6f80" /><Arches x={212} y={312} w={9} h={24} count={1} gap={0} fill="#5f6f80" /><Houses from={52} count={2} width={42} heights={[34, 30]} base={332} colors={["#b5402f", "#fffaf0"]} roof="#5a5564" /><Ground fill="#7f9f55" /><Water y={366} fill="#4f84a0" ripple="#f3c49c" />
    </>),
  },
  "usa-great-lakes": {
    sky: ["#a5d0ec", "#ffe9d0"], sun: { x: 60, y: 130, r: 26, fill: "#fffce9" },
    art: (<>
      <Water y={284} fill="#2f80ad" ripple="#b5d8e8" /><path d="M40 296H142L132 308H52Z" fill="#8f3a30" /><path d="M118 296V282H136V296Z" fill="#fffaf0" /><path d="M-900 420V346Q-300 330 90 340T1200 326V420Z" fill="#ecd8a5" /><path d="M150 346Q180 318 240 316T1200 306V350Z" fill="#7f9f55" /><Lighthouse x={206} y={330} h={168} fill="#c8402f" band="#fffaf0" /><Houses from={222} count={1} width={52} heights={[36]} base={330} colors={["#fffaf0"]} roof="#8f3a30" window="#5f7f94" /><Pines y={330} from={286} count={30} step={30} heights={[60, 80, 48]} fill="#3f6b52" /><path d="M-900 344Q-300 326 90 336" stroke="#fff" strokeWidth={5} fill="none" />
    </>),
  },
  "usa-midwest": {
    sky: ["#93c9f0", "#ffecc4"], sun: { x: 236, y: 130, r: 28, fill: "#fffce9" },
    art: (<>
      <Hills y={308} height={30} width={420} fill="#a5b85a" /><Ground y={306} fill="#c9b04a" /><path d="M176 318V214Q176 200 192 200Q208 200 208 214V318Z" fill="#d6dbe0" /><path d="M192 200Q208 200 208 214V318H192Z" fill="#a9b3bd" /><path d="M176 236h32v3h-32ZM176 262h32v3h-32ZM176 288h32v3h-32Z" fill="#8a96a3" /><Barn x={126} y={322} s={1.05} />{Array.from({ length: 60 }, (_, i) => <path key={i} d={`M${-890 + i * 36} 420V340M${-890 + i * 36} 372q-14 -6 -18 -22M${-890 + i * 36} 384q14 -8 18 -24M${-890 + i * 36} 356q10 -6 12 -16`} stroke={i % 2 ? "#4f8a3c" : "#5f9a45"} strokeWidth={6} fill="none" />)}{Array.from({ length: 60 }, (_, i) => <ellipse key={i} cx={-890 + i * 36} cy={338} rx={4} ry={9} fill="#f2c93e" />)}
    </>),
  },
  "usa-plains": {
    sky: ["#a9c4ee", "#ffdcae"], sun: { x: 60, y: 200, r: 34, fill: "#fff6da" },
    art: (<>
      <Ground y={300} fill="#e0b24f" /><path d="M196 304L206 200H218L228 304M200 262L224 236M224 262L200 236M197 296L227 268M227 296L197 268" stroke="#7a5a48" strokeWidth={4} fill="none" />{Array.from({ length: 10 }, (_, i) => <path key={i} d="M211 194L205 160H217Z" fill="#8f5a40" transform={`rotate(${i * 36} 212 194)`} />)}<circle cx={212} cy={194} r={5} fill="#5a3a30" /><Shore y={326} fill="#cf9c3a" /><g transform="translate(108 372)"><path d="M-44 0V-28Q-52 -44 -34 -56Q-14 -76 14 -62L34 -52Q52 -50 52 -34Q52 -22 40 -18Q32 -22 24 -18L22 0H12V-18H-22V0Z" fill="#5a3826" /><path d="M8 -66Q34 -62 40 -48L52 -34Q52 -22 40 -18Q24 -10 14 -22Q0 -44 8 -66Z" fill="#3a2418" /><path d="M38 -50q8 -4 6 -12" stroke="#f3e6d3" strokeWidth={4} fill="none" /></g><Shore y={376} fill="#b58430" />
    </>),
  },
  "usa-southwest": {
    sky: ["#ff9f7c", "#ffe6b0"], sun: { x: 150, y: 190, r: 36, fill: "#fff3cc" },
    art: (<>
      <Mesa x={-20} y={318} w={130} h={128} fill="#c8603a" shade="#9c4430" /><Mesa x={196} y={318} w={150} h={112} fill="#c8603a" shade="#9c4430" /><Mesa x={-420} y={318} w={220} h={100} fill="#c8603a" shade="#9c4430" /><Mesa x={520} y={318} w={240} h={130} fill="#c8603a" shade="#9c4430" /><Ground y={314} fill="#dc8a50" /><path d="M146 314H156L200 420H102Z" fill="#5a4a50" /><path d="M150 322v8M150 340v12M150 364v16M150 394v20" stroke="#f2c14e" strokeWidth={4} /><Cactus x={54} y={384} h={74} fill="#4f7f5a" /><Cactus x={250} y={374} h={56} fill="#4f7f5a" />
    </>),
  },
  "usa-rockies": {
    sky: ["#8fc4f0", "#ffe9d6"], sun: { x: 236, y: 116, r: 26, fill: "#fffce9" },
    art: (<>
      <Peaks y={304} heights={[190, 150, 210, 164]} width={130} fill="#7f8fb8" snow="#fff" /><Pines y={316} step={26} heights={[56, 74, 44]} fill="#3f6b58" /><Water y={312} fill="#3a8fb0" ripple="#b5dfea" /><path d="M60 332V300H124V332Z" fill="#8a5a3a" /><path d="M50 304L92 270L134 304Z" fill="#5a4038" /><path d="M60 310H124M60 321H124" stroke="#6b4228" strokeWidth={2} /><path d="M84 332v-20h14v20Z" fill="#ffd98a" /><path d="M-900 420V330Q-200 322 130 334T260 420Z" fill="#6f9a52" /><g transform="translate(212 384)" fill="#6b4632"><path d="M-22 0V-30H18L28 -46L40 -44L38 -34L28 -26L22 -20V0H16V-16H-14V0Z" /><path d="M30 -44Q18 -56 24 -70M34 -44Q46 -56 42 -70M24 -58l-8 -4M40 -58l10 -4" stroke="#8a6648" strokeWidth={3} fill="none" /></g>
    </>),
  },
  "usa-northwest": {
    sky: ["#b0c9d9", "#f7e6d6"], sun: { x: 236, y: 130, r: 24, fill: "#fffaf0" },
    art: (<>
      <path d="M-120 306Q60 250 130 140H168Q240 250 440 306Z" fill="#93a5bd" /><path d="M130 140H168L200 190L180 184L164 200L146 182L128 198L104 190Z" fill="#fff" /><Pines y={312} step={30} heights={[70, 96, 58]} fill="#6f9488" /><path d="M-900 262Q-300 250 100 264T1200 256V272Q400 284 60 276T-900 282Z" fill="#fff" opacity={0.65} /><Pines y={338} step={42} heights={[110, 84, 130]} fill="#3f6b5c" /><path d="M-900 336H1200V420H-900Z" fill="#3f6b4c" /><path d="M120 336Q160 356 130 376T160 420H230Q190 396 206 376T160 336Z" fill="#5f9ab0" /><path d="M96 372H232V380H96Z" fill="#8a5a3a" /><path d="M104 372V352M136 372V352M168 372V352M200 372V352M228 372V352M100 354H232" stroke="#8a5a3a" strokeWidth={4} />
    </>),
  },
  "usa-california": {
    sky: ["#93cdf0", "#ffe2b8"], sun: { x: 60, y: 150, r: 32, fill: "#fff8e2" },
    art: (<>
      <Water y={296} fill="#2a86ad" ripple="#b5dbe8" /><path d="M196 420L206 300Q214 236 268 214Q360 190 1200 176V420Z" fill="#d9ae5a" /><path d="M196 420L206 300Q214 236 268 214Q248 300 262 420Z" fill="#b5863f" /><path d="M-900 420V268Q-200 262 40 282L74 300L88 420Z" fill="#d9ae5a" /><path d="M20 280L74 300L88 420H36Z" fill="#b5863f" /><path d="M70 392A72 96 0 0 1 212 392H200A60 84 0 0 0 82 392Z" fill="#fff6e6" /><path d="M66 290H74V360H66ZM92 290H98V326H92ZM116 290H122V306H116ZM160 290H166V306H160ZM184 290H190V326H184ZM206 290H214V360H206Z" fill="#fff6e6" /><path d="M-900 282H1200V292H-900Z" fill="#fff6e6" /><path d="M-900 282H1200V285H-900Z" fill="#5a5560" /><path d="M112 281Q114 273 122 273L127 266H142L149 273Q156 274 156 281Z" fill="#c8402f" /><circle cx={122} cy={281} r={4} fill="#26262e" /><circle cx={147} cy={281} r={4} fill="#26262e" /><path d="M88 402Q140 388 198 404" stroke="#fff" strokeWidth={5} fill="none" /><path d="M250 224V186Q240 170 222 168Q238 146 266 152Q300 146 316 164Q296 178 264 174L260 222Z" fill="#4f6b48" />
    </>),
  },
  "usa-gulf-beach": {
    sky: ["#9adff0", "#ffe3d0"], sun: { x: 236, y: 140, r: 32, fill: "#fffaf0" },
    art: (<>
      <Water y={288} fill="#1fa8b8" ripple="#baf0ee" /><Shore y={336} fill="#fdeecb" /><path d="M-900 332Q-300 314 60 338T640 330T1200 336" stroke="#fff" strokeWidth={6} fill="none" /><path d="M100 378V340M164 378V340M108 356L156 378M156 356L108 378" stroke="#8a5a3c" strokeWidth={4} /><path d="M92 342V302H172V342Z" fill="#5fc0c0" /><path d="M132 342V302H172V342Z" fill="#42a0a3" /><path d="M84 304L98 284H166L180 304Z" fill="#ee7f7a" /><path d="M102 312h22v18h-22ZM140 312h22v18h-22Z" fill="#fffaf0" /><path d="M172 342L204 378" stroke="#8a5a3c" strokeWidth={6} /><Palm x={38} y={384} h={176} trunk="#8a5636" leaf="#2f7a52" /><Palm x={262} y={390} h={140} trunk="#8a5636" leaf="#2f7a52" /><g fill="#fff"><path d="M206 330q-2 -14 10 -14q10 0 10 8q8 -2 14 4q-10 8 -22 8q-10 0 -12 -6Z" /></g><path d="M224 320l14 6l-14 0Z" fill="#f2a03f" />
    </>),
  },
  "usa-deep-south": {
    sky: ["#c4c4ea", "#ffdcc0"], sun: { x: 60, y: 160, r: 30, fill: "#fff6e2" },
    art: (<>
      <Trees y={306} step={48} r={28} fill="#7f9a68" trunk="#5a4030" /><Water y={302} fill="#6f8a8f" ripple="#f3d9c0" /><path d="M40 340H236V356Q140 368 52 356Z" fill="#fffaf0" /><path d="M52 340V316H222V340ZM64 316V294H206V316ZM98 294V280H160V294Z" fill="#fffaf0" /><path d="M52 328H222V331H52ZM64 304H206V307H64Z" fill="#c8402f" /><Columns x={58} y={318} w={3} h={22} count={12} step={14.4} fill="#b5a9a0" /><Columns x={70} y={296} w={3} h={20} count={10} step={14.4} fill="#b5a9a0" /><path d="M110 280V232H118V280ZM138 280V232H146V280Z" fill="#3a3440" /><path d="M107 236L105 224H123L121 236ZM135 236L133 224H151L149 236Z" fill="#3a3440" /><path d="M222 300H264V356H222Z" fill="#c8402f" /><path d="M222 312H264M222 326H264M222 340H264" stroke="#8f2c24" strokeWidth={5} /><path d="M118 222Q128 200 116 186Q136 170 128 152" stroke="#fff" strokeWidth={8} opacity={0.6} fill="none" strokeLinecap="round" /><Shore y={380} fill="#5f8248" />
    </>),
  },
  "usa-appalachia": {
    sky: ["#b9c4ea", "#ffd9b8"], sun: { x: 226, y: 160, r: 30, fill: "#fff6e2" },
    art: (<>
      <Hills y={250} height={40} width={420} fill="#a5b0d6" /><Hills y={276} height={44} width={360} fill="#8497c4" /><Hills y={304} height={46} width={460} fill="#6a82a8" /><Hills y={328} height={34} width={320} fill="#5a7a78" /><Ground y={326} fill="#c4703a" /><Trees y={340} step={32} r={18} fill="#d98a3a" trunk="#5a4030" /><Trees y={366} from={-880} step={44} r={21} fill="#c4503a" trunk="#5a4030" /><path d="M118 420Q112 392 158 380T190 344H204Q214 384 178 396T170 420Z" fill="#6b6068" />
    </>),
  },
  "usa-texas": {
    sky: ["#ffb48f", "#fff0c4"], sun: { x: 60, y: 180, r: 36, fill: "#fff8dc" },
    art: (<>
      <Hills y={306} height={26} width={420} fill="#c9945a" /><path d="M176 318L200 190H212L236 318M182 290H230M188 258H224M194 226H218M184 288L222 260M228 288L190 260M190 256L216 228M222 256L196 228" stroke="#5a4450" strokeWidth={4} fill="none" /><Ground y={312} fill="#d9a052" /><path d="M60 340L84 296L96 340M52 340H128" stroke="#5a3a34" strokeWidth={6} fill="none" /><path d="M46 306L118 280L122 290L50 316Z" fill="#8a4a3a" /><path d="M40 304Q28 316 40 332L54 326V300Z" fill="#8a4a3a" /><circle cx={118} cy={312} r={12} fill="#6b3a34" /><path d="M-900 364H1200M-900 380H1200" stroke="#7a5238" strokeWidth={5} />{Array.from({ length: 36 }, (_, i) => <path key={i} d={`M${-890 + i * 60} 396V352`} stroke="#7a5238" strokeWidth={8} />)}{[20, 160, 258].map((x) => <g key={x}>{[0, 1, 2].map((k) => <path key={k} d={`M${x + k * 10} 412v-14`} stroke="#4f7a45" strokeWidth={3} />)}{[0, 1, 2].map((k) => <circle key={k} cx={x + k * 10} cy={396} r={5} fill="#4f6fc4" />)}</g>)}
    </>),
  },
  "usa-alaska": {
    sky: ["#a5c4ee", "#f3dfe6"], sun: { x: 60, y: 120, r: 22, fill: "#fffaf0" },
    art: (<>
      <Peaks y={300} heights={[190, 140, 220]} width={150} fill="#7f93c0" snow="#fff" /><path d="M100 300Q130 260 128 220H160Q166 262 214 300Z" fill="#d3eaf5" /><path d="M118 290L136 250M140 292L146 246M166 292L156 250" stroke="#a5cfe3" strokeWidth={4} /><Water y={298} fill="#3f7fa5" ripple="#c4e2ee" /><path d="M20 326L40 306L66 312L80 328ZM216 340L236 322L262 330L274 342Z" fill="#eaf6fb" /><path d="M150 392Q150 356 166 342Q144 340 132 322Q156 322 170 334Q184 322 208 322Q196 340 174 342Q190 356 186 392Z" fill="#2f4a68" /><path d="M170 342Q190 356 186 392H172Q178 362 168 344Z" fill="#fff" opacity={0.25} /><path d="M134 390H204" stroke="#fff" strokeWidth={6} /><Pines y={420} from={-890} count={24} step={40} heights={[90, 120, 74]} fill="#3f6460" /><Pines y={420} from={262} count={24} step={40} heights={[80, 110, 66]} fill="#3f6460" />
    </>),
  },
  "canada-maritimes": {
    sky: ["#a5d0ec", "#ffe6d3"], sun: { x: 236, y: 130, r: 26, fill: "#fffaf0" },
    art: (<>
      <Hills y={300} height={50} width={380} fill="#7fa87a" /><Houses from={-880} count={52} width={40} heights={[42, 56, 48]} base={322} colors={["#d9442f", "#f2b84a", "#3f86b5", "#fffaf0", "#4f9a6c", "#8f5a9c"]} roof="#4a4a5a" window="#fffaf0" /><path d="M-900 320H1200V330H-900Z" fill="#8a6a50" /><path d="M-60 330V350M-20 330V350M20 330V350M60 330V350M100 330V350M140 330V350M180 330V350M220 330V350M260 330V350M300 330V350" stroke="#8a6a50" strokeWidth={6} /><Water y={336} fill="#2f7a9f" ripple="#a5d0e0" /><path d="M60 360H166L150 378H74Z" fill="#c8402f" /><path d="M84 360V338H120V360Z" fill="#fffaf0" /><path d="M90 343h10v9h-10ZM106 343h10v9h-10Z" fill="#4a6a80" /><path d="M210 384h40v14h-40ZM218 370h40v14h-40Z" fill="#d9a04f" /><path d="M210 391h40M218 377h40M224 384v14M238 384v14M232 370v14M246 370v14" stroke="#8a5a30" strokeWidth={2} />
    </>),
  },
  "canada-prairies": {
    sky: ["#7fbcf0", "#ffecc0"], sun: { x: 60, y: 140, r: 30, fill: "#fffce9" },
    art: (<>
      <Ground y={304} fill="#e6bf52" /><path d="M160 312V220H174V186L196 170L218 186V220H240V312Z" fill="#c4503a" /><path d="M200 312V172L218 186V220H240V312Z" fill="#963a2c" /><path d="M156 222H178V214H156ZM214 222H244V214H214ZM168 188L196 164L224 188L218 190L196 174L174 190Z" fill="#5a4450" /><path d="M180 236h26v12h-26Z" fill="#fff3da" /><path d="M88 312V262H140V312Z" fill="#d6dbe0" /><path d="M84 264Q114 236 144 264Z" fill="#a9b3bd" /><path d="M-900 316H1200" stroke="#6b5a54" strokeWidth={6} /><Ground y={320} fill="#d9a83a" />{Array.from({ length: 70 }, (_, i) => <path key={i} d={`M${-895 + i * 30} 420V${360 + (i % 3) * 8}m0 0q-7 6 -6 14m6 -14q7 6 6 14m-6 -24q-5 6 0 12q5 -6 0 -12`} stroke="#b57f1f" strokeWidth={3} fill="#f2cf6a" />)}<path d="M20 230q-8 -12 6 -20q10 -20 34 -12q22 -8 28 12q16 4 10 20ZM196 126q-6 -10 6 -16q10 -14 28 -8q18 -6 22 10q12 4 8 14Z" fill="#fff" opacity={0.85} />
    </>),
  },
  "canada-rockies": {
    sky: ["#8fc4ee", "#ffe6da"], sun: { x: 60, y: 116, r: 24, fill: "#fffce9" },
    art: (<>
      <Peaks y={300} heights={[180, 130, 206, 150]} width={150} fill="#8a96b5" snow="#fff" /><path d="M-900 302V240L-40 220L60 302ZM1200 302V230L330 214L236 302Z" fill="#5f7a72" /><Pines y={306} step={24} heights={[36, 50, 30]} fill="#3f6b5a" /><Water y={302} fill="#2fb5b5" ripple="#c4f3ee" /><path d="M62 356Q150 378 238 352Q228 374 210 376H92Q72 372 62 356Z" fill="#c8402f" /><path d="M62 356Q150 378 238 352L236 358Q150 382 66 362Z" fill="#f3dcb0" /><path d="M140 362V342Q140 334 148 334Q156 334 156 342V362Z" fill="#26466a" /><circle cx={148} cy={326} r={7} fill="#e0b08c" /><path d="M156 344L186 384" stroke="#8a5a3a" strokeWidth={4} /><Shore y={398} fill="#4f7a58" />
    </>),
  },
  "canada-north": {
    sky: ["#1b2756", "#4f7f9c"], sun: { x: 60, y: 90, r: 15, fill: "#f3f0dc" },
    art: (<>
      <path d="M-900 190Q-420 70 -120 160T200 100T560 150T1200 90V130Q760 230 500 200T190 170T-180 220T-900 240Z" fill="#62e0a8" opacity={0.55} /><path d="M-900 120Q-400 60 -60 100T320 60T760 100T1200 60V80Q760 140 470 120T140 130T-900 160Z" fill="#a98fe6" opacity={0.4} /><Pines y={318} step={26} heights={[60, 84, 46]} fill="#1f3a50" /><Ground y={314} fill="#dfe9f5" /><Shore y={356} fill="#c4d4e9" /><path d="M150 360V322H164V360ZM186 360V322H200V360ZM140 322V308H210V322ZM158 308V290H192V308ZM128 290V278H222V290ZM162 278V260H188V278Z" fill="#6b7080" /><path d="M186 360V322H200V360ZM176 322V308H210V322ZM176 308V290H192V308ZM176 290V278H222V290ZM176 278V260H188V278Z" fill="#505668" />{[[30, 40], [120, 30], [210, 50], [270, 120], [90, 190]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={2} fill="#fff" />)}
    </>),
  },
  "canada-autumn-lake": {
    sky: ["#b5cbea", "#ffdcba"], sun: { x: 236, y: 150, r: 28, fill: "#fff8e6" },
    art: (<>
      <Hills y={300} height={70} width={420} fill="#c4783f" /><Trees y={306} step={30} r={20} fill="#d9542f" trunk="#5a4030" /><Trees y={312} from={-886} step={44} r={16} fill="#f0a53a" trunk="#5a4030" /><Water y={308} fill="#5f86a8" ripple="#f3cfae" /><path d="M150 348H1200V358H150Z" fill="#a5784f" /><path d="M168 358V396M230 358V396M290 358V396" stroke="#7a5238" strokeWidth={7} />{[[186, "#c8402f"], [234, "#c8402f"]].map(([x, f]) => <path key={x} d={`M${x} 350V326L${+x + 6} 304H${+x + 26}L${+x + 32} 326V350H${+x + 26}V334H${+x + 6}V350Z`} fill={String(f)} />)}<path d="M44 366Q50 356 66 360L78 344Q74 334 84 332L98 338L86 342Q92 356 104 366Q80 378 44 366Z" fill="#26262e" /><path d="M56 364q14 -4 30 2" stroke="#fff" strokeWidth={3} strokeDasharray="3 3" fill="none" /><path d="M110 40L118 58L134 50L130 72L148 72L132 86L138 94L116 94L114 110H108L106 94L84 94L90 86L74 72L92 72L88 50L104 58Z" fill="#d9442f" transform="translate(-54 0) rotate(-12 110 76)" />
    </>),
  },
  "mexico-desert": {
    sky: ["#ffa07c", "#ffe3a5"], sun: { x: 226, y: 170, r: 38, fill: "#fff3c4" },
    art: (<>
      <Peaks y={312} heights={[100, 140, 76]} width={170} fill="#a5586a" /><Ground y={308} fill="#d98a4a" /><Cactus x={96} y={372} h={180} fill="#3f7f5c" /><Cactus x={214} y={352} h={96} fill="#4f8f68" /><Cactus x={-40} y={360} h={120} fill="#4f8f68" /><Shore y={360} fill="#c4703a" />{[34, 160, 256].map((x) => <path key={x} d={`M${x} 404L${x - 24} 382L${x - 8} 392L${x - 14} 366L${x - 2} 388L${x} 360L${x + 2} 388L${x + 14} 366L${x + 8} 392L${x + 24} 382Z`} fill="#4f9a8a" />)}
    </>),
  },
  "mexico-maya": {
    sky: ["#93dbea", "#ffeec4"], sun: { x: 236, y: 130, r: 30, fill: "#fffce9" },
    art: (<>
      <Trees y={322} step={36} r={30} fill="#4f9460" trunk="#5a4030" />{[0, 1, 2, 3, 4, 5, 6].map((i) => <g key={i}><path d={`M${36 + i * 13} ${330 - i * 20}H${264 - i * 13}V${310 - i * 20}H${36 + i * 13}Z`} fill="#d9cbaa" /><path d={`M150 ${330 - i * 20}H${264 - i * 13}V${310 - i * 20}H150Z`} fill="#b5a47f" /><path d={`M${36 + i * 13} ${312 - i * 20}H${264 - i * 13}V${310 - i * 20}H${36 + i * 13}Z`} fill="#8f8060" /></g>)}<path d="M126 330L134 190H166L174 330Z" fill="#efe4c9" /><path d={Array.from({ length: 13 }, (_, i) => `M128 ${324 - i * 10}H172`).join("")} stroke="#c4b48f" strokeWidth={2} /><path d="M122 190V160H178V190Z" fill="#d9cbaa" /><path d="M150 190V160H178V190Z" fill="#b5a47f" /><path d="M116 160H184V152H116Z" fill="#efe4c9" /><path d="M142 190V168H158V190Z" fill="#5a4a38" /><Ground y={328} fill="#7fae52" /><Palm x={34} y={360} h={110} trunk="#6b4630" leaf="#2f7a48" /><Palm x={268} y={364} h={92} trunk="#6b4630" leaf="#2f7a48" />
    </>),
  },
  "mexico-colonial": {
    sky: ["#a5cdf0", "#ffe3c4"], sun: { x: 60, y: 130, r: 28, fill: "#fffaf0" },
    art: (<>
      <Hills y={306} height={70} width={400} fill="#a58fa5" /><path d="M112 324V210H206V324Z" fill="#ee9a5f" /><path d="M160 324V210H206V324Z" fill="#cf7840" /><Tower x={96} w={30} top={174} base={324} fill="#f3ae78" shade="#cf7840" cap="dome" capHeight={24} capFill="#c8503a" /><Tower x={192} w={30} top={174} base={324} fill="#f3ae78" shade="#cf7840" cap="dome" capHeight={24} capFill="#c8503a" /><Dome x={159} y={210} r={28} h={34} fill="#4f9ab0" shade="#37788c" /><Arches x={105} y={210} w={11} h={24} count={1} gap={0} fill="#6b3a30" /><Arches x={202} y={210} w={11} h={24} count={1} gap={0} fill="#6b3a30" /><Arches x={146} y={324} w={26} h={52} count={1} gap={0} fill="#6b3a30" />{Array.from({ length: 52 }, (_, i) => { const x = -880 + i * 42; return x > 80 && x < 200 ? null : <g key={i}><rect x={x} y={262 + (i % 3) * 8} width={42} height={80} fill={["#e0608a", "#3fa5b0", "#f2b83a", "#7f6fc4", "#e6704a"][i % 5]} /><path d={`M${x} ${262 + (i % 3) * 8}h42v5h-42Z`} fill="#fffaf0" /><path d={`M${x + 13} 338v-30h16v30ZM${x + 14} ${278 + (i % 3) * 8}h14v14h-14Z`} fill="#fffaf0" /></g>; })}<Ground fill="#b59c88" /><path d="M-900 206Q-600 236 -300 206T300 206T900 206T1200 206" stroke="#7a5a50" strokeWidth={1.5} fill="none" />{Array.from({ length: 70 }, (_, i) => { const x = -890 + i * 30; return <path key={i} d={`M${x} ${212 + (i % 4) * 2}h20v18l-5 -4l-5 4l-5 -4l-5 4Z`} fill={["#e0486a", "#f2c14e", "#3fa58c", "#8f6fc4"][i % 4]} />; })}
    </>),
  },
  "mexico-pacific": {
    sky: ["#ffa98f", "#ffeab8"], sun: { x: 150, y: 222, r: 46, fill: "#fff3cc" },
    art: (<>
      <Water y={280} fill="#2a94a8" ripple="#ffdcae" /><path d="M200 300Q196 240 226 220Q262 214 276 250L286 300Z" fill="#8a6a68" /><path d="M224 300V276Q236 254 250 276V300Z" fill="#ffd9a0" /><Shore y={344} fill="#f3d098" /><path d="M-900 340Q-300 322 60 344T640 338T1200 342" stroke="#fff" strokeWidth={6} fill="none" /><path d="M88 386V350M164 386V350" stroke="#7a4a2a" strokeWidth={5} /><path d="M66 354Q100 318 126 306Q152 318 186 354Z" fill="#a5783f" /><path d="M126 306Q152 318 186 354H132Z" fill="#83592a" /><path d="M94 382Q126 398 160 382" stroke="#e0486a" strokeWidth={8} fill="none" /><Palm x={38} y={390} h={190} trunk="#5f3a28" leaf="#2f6b48" /><Palm x={266} y={392} h={156} trunk="#5f3a28" leaf="#2f6b48" />
    </>),
  },
};
