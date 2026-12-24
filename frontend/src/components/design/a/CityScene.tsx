"use client";

/**
 * Flat travel-poster illustration for each sample city.
 *
 * Scenes are drawn in a 300x400 box with the ground at y=330. Ground and
 * horizon shapes run far past both sides, so a panel of any width is filled
 * without stretching the landmark.
 */

import type { ReactNode } from "react";
import { useIsNight } from "@/components/design/shared/DesignShell";
import { cn } from "@/lib/utils";

const LEFT = -900;
const SPAN = 2100;

interface Scene {
  sky: [top: string, horizon: string];
  sun: { x: number; y: number; r: number; fill: string };
  art: ReactNode;
}

function Ground({ y = 330, fill }: { y?: number; fill: string }) {
  return <rect x={LEFT} y={y} width={SPAN} height={400} fill={fill} />;
}

/** Repeating soft hills along the horizon. */
function Hills({ y, height, width, fill }: { y: number; height: number; width: number; fill: string }) {
  const count = Math.ceil(SPAN / width);
  const humps = Array.from({ length: count }, () => `q${width / 2} ${-height * 2} ${width} 0`).join("");
  return <path d={`M${LEFT} ${y}${humps}V420H${LEFT}Z`} fill={fill} />;
}

/** Row of flat-roofed blocks; heights repeat across the full width. */
function Blocks({ heights, width, base = 332, fill }: { heights: number[]; width: number; base?: number; fill: string }) {
  const count = Math.ceil(SPAN / width);
  return (
    <g fill={fill}>
      {Array.from({ length: count }, (_, i) => {
        const height = heights[i % heights.length];
        return <rect key={i} x={LEFT + i * width} y={base - height} width={width - 3} height={height} />;
      })}
    </g>
  );
}

function Windows({ x, y, cols, rows, fill }: { x: number; y: number; cols: number; rows: number; fill: string }) {
  return (
    <g fill={fill}>
      {Array.from({ length: cols * rows }, (_, i) => (
        <rect key={i} x={x + (i % cols) * 11} y={y + Math.floor(i / cols) * 16} width={5} height={8} />
      ))}
    </g>
  );
}

function Palm({ x, y, h, trunk, leaf }: { x: number; y: number; h: number; trunk: string; leaf: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M-4 0Q4 ${-h / 2} -2 ${-h}L3 ${-h}Q10 ${-h / 2} 5 0Z`} fill={trunk} />
      <g transform={`translate(0 ${-h})`} fill={leaf}>
        <path d="M0 0Q-26 -26 -50 4Q-24 -10 0 4Z" />
        <path d="M0 0Q26 -26 50 4Q24 -10 0 4Z" />
        <path d="M0 0Q-34 -2 -38 34Q-20 8 0 4Z" />
        <path d="M0 0Q34 -2 38 34Q20 8 0 4Z" />
        <path d="M0 2Q-14 -34 -30 -30Q-8 -20 0 2Q8 -28 28 -32Q14 -36 0 2Z" />
      </g>
    </g>
  );
}

function Boat({ x, y, hull, sail }: { x: number; y: number; hull: string; sail: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-26 0H26L16 13H-18Z" fill={hull} />
      <path d="M0 -4V-52L24 -6Z" fill={sail} />
      <path d="M-4 -4V-40L-20 -6Z" fill={sail} opacity={0.75} />
    </g>
  );
}

const SCENES: Record<string, Scene> = {
  LGW: {
    sky: ["#a9d8ee", "#fbe3c0"], sun: { x: 70, y: 190, r: 26, fill: "#fff3d6" },
    art: (<>
      <Blocks heights={[40, 62, 34, 78, 50]} width={44} fill="#9db7c9" />
      <path d="M128 332V150H172V332Z" fill="#b8792f" />
      <path d="M150 332V150H172V332Z" fill="#96601f" />
      <path d="M124 150H176V138H124ZM130 138L150 84L170 138Z" fill="#5f3c17" />
      <circle cx={150} cy={172} r={16} fill="#fff8e6" />
      <path d="M150 162V172L157 176" stroke="#2c2a33" strokeWidth={3} fill="none" />
      <Ground fill="#3f7f8c" />
      <path d={`M${LEFT} 318H1200V332H${LEFT}Z`} fill="#6b4a27" />
    </>),
  },
  CDG: {
    sky: ["#f7b7a8", "#ffe7b8"], sun: { x: 222, y: 210, r: 34, fill: "#fff4cf" },
    art: (<>
      <Blocks heights={[36, 44, 38, 50, 40]} width={52} fill="#d99a8d" />
      <path d="M96 332Q138 240 145 112H155Q162 240 204 332H176Q168 286 150 286Q132 286 124 332Z" fill="#7a3345" />
      <path d="M150 112H155Q162 240 204 332H176Q168 286 150 286Z" fill="#5a2234" />
      <path d="M147 112L150 70L153 112ZM137 192H163V201H137ZM122 252H178V263H122Z" fill="#46182a" />
      <Ground fill="#4c8a5b" />
      <Hills y={338} height={16} width={46} fill="#2f6b48" />
    </>),
  },
  FCO: {
    sky: ["#ffc27a", "#ffe9bd"], sun: { x: 60, y: 180, r: 30, fill: "#fff6dc" },
    art: (<>
      <Hills y={322} height={36} width={260} fill="#e79a62" />
      <path d="M52 332V236Q52 214 80 210L196 190Q250 196 250 228V332Z" fill="#c9683c" />
      <path d="M170 332V194L196 190Q250 196 250 228V332Z" fill="#a34e2c" />
      <g fill="#6f2d1d">
        {[66, 92, 118, 144, 170, 196, 222].map((x) => (
          <g key={x}>
            <path d={`M${x} 332V306a8 9 0 0 1 16 0V332Z`} />
            <path d={`M${x} 284V262a8 9 0 0 1 16 0V284Z`} />
          </g>
        ))}
        {[118, 144, 170, 196, 222].map((x) => <path key={x} d={`M${x} 242V226a8 8 0 0 1 16 0V242Z`} />)}
      </g>
      <g fill="#2f5b3c">
        <path d="M20 332L23 250H29L31 332Z" fill="#5a3420" /><ellipse cx={26} cy={244} rx={44} ry={16} />
        <path d="M274 332L277 268H283L285 332Z" fill="#5a3420" /><ellipse cx={280} cy={262} rx={38} ry={14} />
      </g>
      <Ground fill="#8d8a3e" />
    </>),
  },
  BUD: {
    sky: ["#c9b8ee", "#ffd6cf"], sun: { x: 236, y: 170, r: 24, fill: "#fff3ea" },
    art: (<>
      <Hills y={318} height={40} width={340} fill="#a48fce" />
      <path d="M20 322V262H280V322Z" fill="#f3e4d5" />
      <path d="M150 322V262H280V322Z" fill="#dcc3b4" />
      <path d="M112 262V218Q150 150 188 218V262Z" fill="#9c3d3d" />
      <path d="M150 262V184Q172 184 188 218V262Z" fill="#7c2b2f" />
      <path d="M147 186L150 132L153 186Z" fill="#5a1d24" />
      <g fill="#9c3d3d">
        {[24, 58, 92, 200, 234, 268].map((x) => <path key={x} d={`M${x} 262L${x + 4} 216L${x + 8} 262Z`} />)}
      </g>
      <Windows x={32} y={274} cols={22} rows={2} fill="#8a6a72" />
      <Ground y={322} fill="#4a63a8" />
      <path d="M40 336H260M80 348H230M110 360H196" stroke="#f3c9c4" strokeWidth={4} opacity={0.6} />
    </>),
  },
  IBZ: {
    sky: ["#8fdcf0", "#fdf0c8"], sun: { x: 74, y: 172, r: 28, fill: "#fff8de" },
    art: (<>
      <Ground y={300} fill="#1f9fb5" />
      <g transform="translate(-64 0)"><path d="M96 332Q120 214 200 196Q300 180 420 250Q700 210 1200 260H1400V420H96Z" fill="#d8a35c" />
      <path d="M200 196Q300 180 420 250Q700 210 1200 260H1400V420H250Q190 300 200 196Z" fill="#b98143" />
      <g fill="#ffffff">
        <rect x={176} y={226} width={34} height={28} /><rect x={206} y={206} width={40} height={36} /><rect x={240} y={222} width={34} height={30} />
        <path d="M218 206V186a8 8 0 0 1 16 0V206Z" />
      </g>
      <g fill="#cfdbe2">
        <rect x={198} y={226} width={12} height={28} /><rect x={234} y={206} width={12} height={36} /><rect x={262} y={222} width={12} height={30} />
      </g></g>
      <Boat x={236} y={346} hull="#c8321f" sail="#fffaf0" />
      <path d={`M${LEFT} 362Q0 344 130 368T1200 356V420H${LEFT}Z`} fill="#f6dfa6" />
    </>),
  },
  LIS: {
    sky: ["#ffd36e", "#fff0c9"], sun: { x: 218, y: 190, r: 30, fill: "#fffbe8" },
    art: (<>
      <Hills y={318} height={30} width={220} fill="#e2a35a" />
      <g stroke="#c0392b" fill="none">
        <path d={`M${LEFT} 262H1200`} strokeWidth={8} />
        <path d="M84 324V150M216 324V150" strokeWidth={12} />
        <path d="M-120 262Q0 250 84 154Q150 268 216 154Q300 250 420 262" strokeWidth={4} />
        <path d="M112 262V190M138 262V210M162 262V210M188 262V190M56 262V190M28 262V216M244 262V190M272 262V216" strokeWidth={2} />
      </g>
      <Ground y={318} fill="#2c7fa3" />
      <Boat x={150} y={344} hull="#7b2d20" sail="#fff7e2" />
    </>),
  },
  AMS: {
    sky: ["#b9e3dc", "#fff0d2"], sun: { x: 240, y: 140, r: 22, fill: "#fffbea" },
    art: (<>
      {Array.from({ length: 34 }, (_, i) => {
        const x = -870 + i * 60;
        const fill = ["#8f3b2e", "#e0a13a", "#2f5d62", "#c65f3c", "#6d3a4b"][i % 5];
        const top = 206 + (i % 3) * 14;
        return (
          <g key={i}>
            <path d={`M${x} 332V${top}H${x + 12}V${top - 18}H${x + 20}V${top - 34}H${x + 36}V${top - 18}H${x + 44}V${top}H${x + 56}V332Z`} fill={fill} />
            <g fill="#fff3da">
              {[0, 1, 2].flatMap((row) => [10, 24, 38].map((dx) => (
                <rect key={`${row}-${dx}`} x={x + dx} y={top + 12 + row * 30} width={8} height={18} />
              )))}
            </g>
          </g>
        );
      })}
      <Ground fill="#35727a" />
      <path d="M20 350H130M150 362H280" stroke="#8fc7c1" strokeWidth={4} />
    </>),
  },
  ATH: {
    sky: ["#9ed4f5", "#fff1d6"], sun: { x: 60, y: 160, r: 26, fill: "#fffbe9" },
    art: (<>
      <path d="M-80 340L40 262H262L390 340Z" fill="#c99a63" />
      <path d="M150 262H262L390 340H200Z" fill="#ab7c49" />
      <path d="M62 186L150 148L238 186V198H62ZM58 250H242V264H58Z" fill="#fff6e2" />
      <path d="M150 148L238 186V198H150Z" fill="#e4d2b2" />
      {[70, 95, 120, 145, 170, 195, 220].map((x) => (
        <g key={x}><rect x={x} y={198} width={12} height={52} fill="#fff6e2" /><rect x={x + 8} y={198} width={4} height={52} fill="#d9c39d" /></g>
      ))}
      <Ground fill="#6f8c4a" />
      <Hills y={340} height={14} width={60} fill="#4f6d38" />
    </>),
  },
  IST: {
    sky: ["#ffb59b", "#ffe5c4"], sun: { x: 232, y: 196, r: 32, fill: "#fff1d8" },
    art: (<>
      <g fill="#3c6e8f">
        <path d="M92 320V250Q150 160 208 250V320Z" />
        <path d="M50 320V284Q78 244 106 284V320ZM194 320V284Q222 244 250 284V320Z" />
        {[30, 262].map((x) => <path key={x} d={`M${x} 320V164L${x + 5} 130L${x + 10} 164V320Z`} />)}
      </g>
      <path d="M150 320V205Q184 212 208 250V320Z" fill="#2a5371" />
      <path d="M149 205V182H151V205Z" fill="#f2c14e" />
      <Ground y={318} fill="#1f5c75" />
      <Boat x={226} y={350} hull="#8f2f22" sail="#fff4e0" />
    </>),
  },
  RAK: {
    sky: ["#ffab85", "#ffe0ae"], sun: { x: 70, y: 180, r: 34, fill: "#fff0cf" },
    art: (<>
      <path d={`M${LEFT} 320L-600 230L-300 300L-60 214L60 290L210 206L380 300L640 220L1200 310V420H${LEFT}Z`} fill="#c98a8f" />
      <path d="M122 332V160H178V332Z" fill="#b5502c" /><path d="M150 332V160H178V332Z" fill="#8f3a1f" />
      <path d="M134 160V130H166V160ZM140 130Q150 108 160 130Z" fill="#8f3a1f" />
      <g fill="#5e2413"><path d="M140 206V190a10 10 0 0 1 20 0V206ZM140 256V240a10 10 0 0 1 20 0V256Z" /></g>
      <Palm x={62} y={336} h={92} trunk="#7a4524" leaf="#2f6b48" />
      <Palm x={240} y={336} h={70} trunk="#7a4524" leaf="#3b7d55" />
      <Hills y={340} height={18} width={300} fill="#d9803f" />
    </>),
  },
  KEF: {
    sky: ["#a7c8f2", "#e6f4ee"], sun: { x: 236, y: 150, r: 22, fill: "#ffffff" },
    art: (<>
      <path d={`M${LEFT} 320L-500 220L-200 310L40 200L190 312L420 210L700 310L1200 240V420H${LEFT}Z`} fill="#7f9cc4" />
      <path d="M40 200L74 226L52 234L30 222L12 226ZM420 210L450 224L424 236L396 222Z" fill="#fff" />
      <g fill="#f4f1ea">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${140 - i * 13} 332V${150 + i * i * 6}H${160 + i * 13}V332Z`} opacity={1 - i * 0.04} />
        ))}
      </g>
      <path d="M150 332V150H160V156H173V174H186V204H199V246H212V300H225V332Z" fill="#cfd3d6" />
      <path d="M138 150L150 96L162 150Z" fill="#4a6078" /><path d="M140 332V296a10 12 0 0 1 20 0V332Z" fill="#4a6078" />
      <Ground fill="#3d5b52" />
    </>),
  },
  YYZ: {
    sky: ["#a6dcf0", "#ffe2cf"], sun: { x: 226, y: 176, r: 28, fill: "#fff6e6" },
    art: (<>
      <Blocks heights={[80, 124, 66, 140, 96, 110]} width={40} fill="#6f9ab5" />
      <path d="M143 332L147 150H153L157 332Z" fill="#f1ede6" />
      <path d="M124 176H176L166 192H134ZM149 150L150 70L151 150Z" fill="#c8321f" />
      <Blocks heights={[40, 58, 34, 70]} width={52} fill="#3c6985" />
      <Ground fill="#1f7f9c" />
      <Boat x={70} y={356} hull="#fff" sail="#fff" />
    </>),
  },
  JFK: {
    sky: ["#ffc9a3", "#ffeccb"], sun: { x: 66, y: 200, r: 34, fill: "#fff7e0" },
    art: (<>
      <Blocks heights={[110, 150, 84, 170, 122, 96]} width={38} fill="#d38f7b" />
      <path d="M118 332V196H128V170H138V146H162V170H172V196H182V332Z" fill="#5f5a86" />
      <path d="M150 332V146H162V170H172V196H182V332Z" fill="#454069" />
      <path d="M147 146L150 84L153 146Z" fill="#454069" />
      <Windows x={126} y={206} cols={5} rows={7} fill="#ffe08a" />
      <Blocks heights={[54, 76, 44, 62]} width={58} fill="#3a3558" />
      <Ground fill="#2f6f86" />
    </>),
  },
  MIA: {
    sky: ["#ffb3c1", "#ffeec2"], sun: { x: 150, y: 206, r: 46, fill: "#fff4d2" },
    art: (<>
      <Ground y={288} fill="#27a9b8" />
      <path d={`M${LEFT} 330Q100 312 300 330T1200 326V420H${LEFT}Z`} fill="#fbe0ab" />
      <g><rect x={186} y={232} width={74} height={98} fill="#7fd1c0" /><rect x={226} y={232} width={34} height={98} fill="#5fb3a4" /><rect x={180} y={226} width={86} height={8} fill="#fff" /><path d="M186 256H260M186 280H260M186 304H260" stroke="#fff" strokeWidth={7} /></g>
      <Palm x={78} y={342} h={138} trunk="#8a5636" leaf="#1f6b57" />
      <Palm x={136} y={346} h={92} trunk="#8a5636" leaf="#2d8268" />
    </>),
  },
  MEX: {
    sky: ["#ffd08a", "#ffeed0"], sun: { x: 226, y: 160, r: 32, fill: "#fffbe6" },
    art: (<>
      <path d={`M${LEFT} 320L-420 210L-120 300L70 190L240 300L560 204L1200 310V420H${LEFT}Z`} fill="#b6a5c9" />
      <g fill="#c4703b">
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={20 + i * 24} y={306 - i * 26} width={260 - i * 48} height={27} />)}
        <rect x={130} y={178} width={40} height={26} />
      </g>
      <g fill="#9b4f27">
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={170} y={306 - i * 26} width={110 - i * 24} height={27} />)}
      </g>
      <path d="M134 332L140 204H160L166 332Z" fill="#ecc07f" />
      <Ground fill="#6f9a4b" />
    </>),
  },
  LAX: {
    sky: ["#ffb08f", "#ffe3a8"], sun: { x: 150, y: 224, r: 54, fill: "#fff0bf" },
    art: (<>
      <Hills y={322} height={44} width={380} fill="#a8577a" />
      <Hills y={334} height={22} width={240} fill="#7a3a66" />
      <Palm x={52} y={344} h={190} trunk="#42203f" leaf="#42203f" />
      <Palm x={104} y={344} h={140} trunk="#42203f" leaf="#42203f" />
      <Palm x={238} y={344} h={168} trunk="#42203f" leaf="#42203f" />
      <Ground y={338} fill="#42203f" />
    </>),
  },
  ICN: {
    sky: ["#c3d9f5", "#ffe6dc"], sun: { x: 64, y: 164, r: 24, fill: "#fff" },
    art: (<>
      <Hills y={320} height={64} width={330} fill="#8fb3a1" />
      <path d="M232 268L235 190H239L242 268Z" fill="#e8ecef" /><rect x={228} y={206} width={18} height={12} fill="#c8321f" />
      <path d="M30 222Q80 218 94 186H206Q220 218 270 222L262 236H38Z" fill="#2f5866" />
      <path d="M58 270Q70 266 74 236H226Q230 266 242 270L236 282H64Z" fill="#3f7484" />
      <g fill="#c4422f">{[80, 118, 172, 210].map((x) => <rect key={x} x={x} y={282} width={11} height={50} />)}<rect x={84} y={236} width={132} height={14} /></g>
      <path d="M46 332V312H254V332Z" fill="#cfc6bb" />
      <Ground fill="#6f8f5c" />
    </>),
  },
  BKK: {
    sky: ["#ffcf70", "#ffeecb"], sun: { x: 232, y: 200, r: 32, fill: "#fffbe7" },
    art: (<>
      <Blocks heights={[56, 90, 48, 72]} width={56} fill="#e6a96a" />
      <path d="M96 332Q100 280 128 262Q144 236 148 110H152Q156 236 172 262Q200 280 204 332Z" fill="#d18b16" />
      <path d="M150 110H152Q156 236 172 262Q200 280 204 332H150Z" fill="#a9690c" />
      <g fill="#c8321f"><path d="M20 332V296L58 256L96 296V332ZM204 332V296L242 256L280 296V332Z" /></g>
      <g fill="#fff2d2"><rect x={34} y={300} width={48} height={32} /><rect x={218} y={300} width={48} height={32} /></g>
      <Ground fill="#3f7d64" />
    </>),
  },
  DPS: {
    sky: ["#ffc0a8", "#fff0c4"], sun: { x: 150, y: 212, r: 40, fill: "#fff8dd" },
    art: (<>
      <path d={`M${LEFT} 322L-300 290L-60 306L150 190L360 306L700 280L1200 316V420H${LEFT}Z`} fill="#8d86b5" />
      <g fill="#6b4536">
        <path d="M134 334V160L122 176V200L108 210V238L94 248V280L78 290V334Z" />
        <path d="M166 334V160L178 176V200L192 210V238L206 248V280L222 290V334Z" fill="#523227" />
      </g>
      <Hills y={338} height={12} width={420} fill="#7fae4d" />
      <Hills y={358} height={12} width={300} fill="#5f9440" />
      <Hills y={380} height={12} width={380} fill="#437a35" />
    </>),
  },
  HKG: {
    sky: ["#a9e0dc", "#ffe9c9"], sun: { x: 238, y: 150, r: 24, fill: "#fffdf0" },
    art: (<>
      <Hills y={316} height={70} width={420} fill="#7fb59c" />
      <Blocks heights={[120, 88, 164, 104, 142, 76]} width={34} base={318} fill="#5b8ca3" />
      <path d="M196 318V126L214 100L232 126V318Z" fill="#35627c" />
      <Windows x={200} y={136} cols={3} rows={11} fill="#ffe59a" />
      <Ground y={316} fill="#1d7f8c" />
      <g transform="translate(104 346)"><path d="M-40 0H44L32 16H-30Z" fill="#5a2a1c" /><path d="M-6 -4V-72Q30 -58 34 -4ZM-12 -4V-54Q-34 -40 -36 -4Z" fill="#c8321f" /></g>
    </>),
  },
  CEB: {
    sky: ["#93dff0", "#fff3cc"], sun: { x: 70, y: 170, r: 28, fill: "#fffbe6" },
    art: (<>
      <Ground y={296} fill="#18a6b2" />
      <path d="M150 304Q156 196 206 182Q262 186 274 304Z" fill="#4c9360" /><path d="M206 182Q262 186 274 304H220Z" fill="#35744b" />
      <path d="M-40 304Q-30 232 14 226Q52 236 58 304Z" fill="#5fa673" />
      <g transform="translate(110 336)"><path d="M-44 0Q0 14 44 0L34 12H-34Z" fill="#fff" /><path d="M-52 16H52M-24 4V16M24 4V16" stroke="#7a4a2a" strokeWidth={3} /><path d="M0 -2V-50L30 -4Z" fill="#ffb02e" /></g>
      <path d={`M${LEFT} 372Q60 352 220 374T1200 364V420H${LEFT}Z`} fill="#fbe6b3" />
    </>),
  },
};

/** Cities with their own illustration. */
export const SCENE_CODES = new Set(Object.keys(SCENES));

const NIGHT_WASH = "#0a1c3d";

export function CityScene({ code, className }: { code: string; className?: string }) {
  const isNight = useIsNight();
  const { sky, sun, art } = SCENES[code];
  return (
    <div
      aria-hidden="true"
      className={cn("overflow-hidden", className)}
      style={{ background: `linear-gradient(${sky[0]}, ${sky[1]} 80%)` }}
    >
      <svg viewBox="0 0 300 400" className="absolute bottom-0 left-1/2 h-full -translate-x-1/2 overflow-visible">
        <circle cx={sun.x} cy={sun.y} r={sun.r} fill={sun.fill} />
        {art}
        {isNight && <rect x={LEFT} y={-800} width={SPAN} height={1600} fill={NIGHT_WASH} opacity={0.62} />}
      </svg>
    </div>
  );
}
