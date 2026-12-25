import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { EASE_OUT } from "../../lib/motion";
import { Logo, emblem } from "../Brand";

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */
function ptAt(cx: number, cy: number, r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return {
    x: Number((cx + r * Math.cos(a)).toFixed(2)),
    y: Number((cy + r * Math.sin(a)).toFixed(2)),
  };
}

function arcAt(cx: number, cy: number, r: number, from: number, to: number) {
  const start = ptAt(cx, cy, r, from);
  const end = ptAt(cx, cy, r, to);
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${large} 1 ${end.x} ${end.y}`;
}

const SVG_PROPS = {
  viewBox: "0 0 800 560",
  preserveAspectRatio: "xMidYMid slice" as const,
  className: "service-visual",
  "aria-hidden": true,
  focusable: "false" as const,
};

const CORNER_MARKS = (
  <g stroke="rgba(255,255,255,0.22)" strokeWidth="1.1" fill="none">
    <path d="M74 92V74h18" />
    <path d="M726 92V74h-18" />
    <path d="M74 468v18h18" />
    <path d="M726 468v18h-18" />
  </g>
);

/* ================================================================== */
/* 01 / PC REPAIRS                                                     */
/* ================================================================== */
const CHIP_PIN_Y = [228, 254, 280, 306, 332];
const CHIP_PIN_X = [350, 375, 400, 425, 450];

export function RepairVisual() {
  return (
    <svg {...SVG_PROPS}>
      <defs>
        <radialGradient id="rgGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3b7dff" stopOpacity="0.2" />
          <stop offset="55%" stopColor="#3b7dff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#3b7dff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rgChip" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1a1f28" />
          <stop offset="56%" stopColor="#0b0e13" />
          <stop offset="100%" stopColor="#111722" />
        </linearGradient>
        <linearGradient id="rgBlue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8bb0ff" stopOpacity="0.2" />
          <stop offset="50%" stopColor="#c7daff" stopOpacity="1" />
          <stop offset="100%" stopColor="#8bb0ff" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id="rgScan" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3b7dff" stopOpacity="0" />
          <stop offset="72%" stopColor="#3b7dff" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#c7daff" stopOpacity="0.26" />
        </linearGradient>
        <pattern id="rgDots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.9" fill="#ffffff" fillOpacity="0.13" />
        </pattern>
      </defs>

      <rect width="800" height="560" fill="#080a0e" />
      <rect width="800" height="560" fill="url(#rgDots)" opacity="0.6" />
      <circle cx="400" cy="280" r="252" fill="url(#rgGlow)" />

      {/* measuring grid */}
      <g fill="none" stroke="rgba(255,255,255,0.055)" strokeWidth="1">
        <path d="M84 148H716" />
        <path d="M84 412H716" />
        <path d="M150 66V494" />
        <path d="M650 66V494" />
      </g>
      <circle cx="400" cy="280" r="242" fill="none" stroke="rgba(255,255,255,0.06)" />
      <circle
        cx="400"
        cy="280"
        r="214"
        fill="none"
        stroke="rgba(255,255,255,0.11)"
        strokeDasharray="2 10"
      />

      {/* copper traces */}
      <g
        fill="none"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M306 254H254L214 214H88" />
        <path d="M306 280H236L204 248H118" />
        <path d="M306 332H262L228 366H96" />
        <path d="M494 228H556L594 190H720" />
        <path d="M494 280H562L596 314H706" />
        <path d="M494 332H544L572 360H700" />
        <path d="M350 186V140H300V72" />
        <path d="M400 186V96" />
        <path d="M450 186V150H512V106" />
        <path d="M350 376V420H300V486" />
        <path d="M450 376V430H500V486" />
      </g>

      {/* live signals */}
      <g
        fill="none"
        stroke="url(#rgBlue)"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          className="rg-flow"
          d="M306 280H236L204 248H150"
          pathLength={420}
          strokeDasharray="16 404"
        />
        <path
          className="rg-flow rg-flow--2"
          d="M494 228H556L594 190H676"
          pathLength={420}
          strokeDasharray="16 404"
        />
        <path
          className="rg-flow rg-flow--3"
          d="M350 186V140H300V108"
          pathLength={420}
          strokeDasharray="16 404"
        />
      </g>

      {/* pads */}
      <g fill="#0a0c10" stroke="rgba(255,255,255,0.32)" strokeWidth="1.2">
        <circle cx="88" cy="214" r="3.6" />
        <circle cx="118" cy="248" r="3.6" />
        <circle cx="96" cy="366" r="3.6" />
        <circle cx="720" cy="190" r="3.6" />
        <circle cx="706" cy="314" r="3.6" />
        <circle cx="700" cy="360" r="3.6" />
        <circle cx="300" cy="72" r="3.6" />
        <circle cx="400" cy="96" r="3.6" />
        <circle cx="512" cy="106" r="3.6" />
        <circle cx="300" cy="486" r="3.6" />
        <circle cx="500" cy="486" r="3.6" />
        <circle cx="150" cy="248" r="3.6" fill="#8bb0ff" stroke="none" />
      </g>

      {/* chip pins */}
      <g stroke="rgba(255,255,255,0.24)" strokeWidth="1.2" strokeLinecap="round">
        {CHIP_PIN_Y.map((y) => (
          <g key={y}>
            <line x1={325} y1={y} x2={307} y2={y} />
            <line x1={475} y1={y} x2={493} y2={y} />
          </g>
        ))}
        {CHIP_PIN_X.map((x) => (
          <g key={x}>
            <line x1={x} y1={205} x2={x} y2={186} />
            <line x1={x} y1={355} x2={x} y2={374} />
          </g>
        ))}
      </g>

      {/* chip */}
      <rect
        x="325"
        y="205"
        width="150"
        height="150"
        rx="28"
        fill="url(#rgChip)"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1.2"
      />
      <rect
        x="339"
        y="219"
        width="122"
        height="122"
        rx="20"
        fill="none"
        stroke="rgba(255,255,255,0.065)"
      />
      <path d={emblem} transform="translate(353 255) scale(.255)" fill="white" className="brand-lit" />
      <g fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1">
        <circle cx="346" cy="226" r="3" />
        <circle cx="454" cy="334" r="3" />
      </g>

      {/* diagnostic scan band */}
      <g clipPath="url(#rgClip)">
        <g className="rg-scan">
          <rect x="-180" y="0" width="160" height="560" fill="url(#rgScan)" />
          <line
            x1="-100"
            y1="0"
            x2="-100"
            y2="560"
            stroke="rgba(139,176,255,0.38)"
            strokeWidth="1"
          />
        </g>
      </g>
      <defs>
        <clipPath id="rgClip">
          <rect width="800" height="560" />
        </clipPath>
      </defs>

      {CORNER_MARKS}
      <text x="72" y="46" className="svg-label">
        Diagnostic view
      </text>
      <text x="728" y="46" textAnchor="end" className="svg-label svg-label--dim">
        Fig. 01 / PC repairs
      </text>
      <text x="72" y="532" className="svg-label svg-label--dim">
        Input / Logic / Output
      </text>
      <text x="728" y="532" textAnchor="end" className="svg-label svg-label--dim">
        Concept illustration
      </text>
    </svg>
  );
}

/* ================================================================== */
/* 02 / CUSTOM PC BUILDS                                               */
/* ================================================================== */
const BUILD_LAYERS = [
  { id: "03", offset: 84, start: 46, delay: 0.06, label: "BUDGET" },
  { id: "02", offset: 42, start: 24, delay: 0.18, label: "INTENDED USE" },
  { id: "01", offset: 0, start: 0, delay: 0.3, label: "REQUIREMENTS" },
];

export function CustomBuildVisual() {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const reduce = !!useReducedMotion();

  return (
    <svg ref={ref} {...SVG_PROPS}>
      <defs>
        <radialGradient id="cbGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3b7dff" stopOpacity="0.2" />
          <stop offset="60%" stopColor="#3b7dff" stopOpacity="0.055" />
          <stop offset="100%" stopColor="#3b7dff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cbTop" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#3b7dff" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="cbBlue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8bb0ff" stopOpacity="0.1" />
          <stop offset="50%" stopColor="#c7daff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#8bb0ff" stopOpacity="0.15" />
        </linearGradient>
        <pattern id="cbDots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.9" fill="#ffffff" fillOpacity="0.13" />
        </pattern>
        <clipPath id="cbClip">
          <rect width="800" height="560" />
        </clipPath>
      </defs>

      <rect width="800" height="560" fill="#080a0e" />
      <rect width="800" height="560" fill="url(#cbDots)" opacity="0.55" />
      <circle cx="400" cy="280" r="252" fill="url(#cbGlow)" />

      {/* blueprint construction lines */}
      <g fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1">
        <path d="M118 280H682" strokeDasharray="2 9" />
        <path d="M400 76V486" strokeDasharray="2 9" />
      </g>
      <circle cx="400" cy="280" r="186" fill="none" stroke="rgba(255,255,255,0.1)" />
      <circle
        cx="400"
        cy="280"
        r="158"
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        strokeDasharray="3 8"
      />
      <path
        d={arcAt(400, 280, 226, 202, 248)}
        fill="none"
        stroke="rgba(139,176,255,0.38)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d={arcAt(400, 280, 226, 22, 66)}
        fill="none"
        stroke="rgba(139,176,255,0.25)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* slowly orbiting reference point */}
      <g className="core-spin--fast origin-cb">
        <circle cx="586" cy="280" r="3.6" fill="#8bb0ff" />
        <circle cx="586" cy="280" r="11" fill="#3b7dff" opacity="0.2" />
      </g>

      {/* isometric layers */}
      {BUILD_LAYERS.map((layer) => (
        <motion.g
          key={layer.id}
          initial={reduce ? false : { y: layer.start, opacity: 0 }}
          animate={
            inView
              ? { y: 0, opacity: 1 }
              : { y: reduce ? 0 : layer.start, opacity: reduce ? 1 : 0 }
          }
          transition={{
            duration: reduce ? 0 : 1.05,
            ease: EASE_OUT,
            delay: reduce ? 0 : layer.delay,
          }}
        >
          <g transform={`translate(0 ${layer.offset})`}>
            <path
              d="M280 240L400 300V316L280 256Z"
              fill="#090c11"
              stroke="rgba(255,255,255,0.12)"
              strokeLinejoin="round"
            />
            <path
              d="M400 300L520 240V256L400 316Z"
              fill="#111621"
              stroke="rgba(255,255,255,0.14)"
              strokeLinejoin="round"
            />
            <path
              d="M400 180L520 240L400 300L280 240Z"
              fill="url(#cbTop)"
              stroke="rgba(255,255,255,0.22)"
              strokeLinejoin="round"
            />
            <path
              d="M400 180L520 240"
              fill="none"
              stroke="url(#cbBlue)"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <path
              d="M280 240H400"
              fill="none"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1"
            />

            {layer.id === "01" && <path d={emblem} transform="translate(369 223) scale(.17)" fill="white" className="brand-lit" />}
            <path
              d="M528 240H606"
              fill="none"
              stroke="rgba(255,255,255,0.24)"
              strokeWidth="1"
              strokeDasharray="2 4"
            />
            <circle cx="528" cy="240" r="2.4" fill="#8bb0ff" />
            <text x="614" y="244" className="svg-label">
              {layer.label}
            </text>

            <path
              d="M272 240H210"
              fill="none"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="1"
              strokeDasharray="2 4"
            />
            <text
              x="202"
              y="244"
              textAnchor="end"
              className="svg-label svg-label--blue"
            >
              {layer.id}
            </text>
          </g>
        </motion.g>
      ))}

      {CORNER_MARKS}
      <text x="72" y="46" className="svg-label">
        Build blueprint
      </text>
      <text x="728" y="46" textAnchor="end" className="svg-label svg-label--dim">
        Fig. 02 / Custom builds
      </text>
      <text x="72" y="532" className="svg-label svg-label--dim">
        Requirements / system
      </text>
      <text x="728" y="532" textAnchor="end" className="svg-label svg-label--dim">
        Concept illustration
      </text>
    </svg>
  );
}

/* ================================================================== */
/* 03 / SECOND-HAND COMPUTERS                                          */
/* ================================================================== */
const PO_ARC_A = arcAt(400, 270, 188, -88, -14);
const PO_ARC_B = arcAt(400, 270, 188, 96, 166);
const PO_DOT_A = ptAt(400, 270, 188, -14);
const PO_DOT_B = ptAt(400, 270, 188, 96);

export function PreOwnedVisual() {
  return (
    <svg {...SVG_PROPS}>
      <defs>
        <radialGradient id="poGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3b7dff" stopOpacity="0.18" />
          <stop offset="58%" stopColor="#3b7dff" stopOpacity="0.055" />
          <stop offset="100%" stopColor="#3b7dff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="poBlue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8bb0ff" stopOpacity="0.15" />
          <stop offset="50%" stopColor="#c7daff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#8bb0ff" stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id="poDevice" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#171c25" />
          <stop offset="55%" stopColor="#0c0f14" />
          <stop offset="100%" stopColor="#111722" />
        </linearGradient>
        <linearGradient id="poGlass" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22304a" stopOpacity="0.9" />
          <stop offset="48%" stopColor="#101825" />
          <stop offset="100%" stopColor="#0a0e15" />
        </linearGradient>
        <pattern id="poDots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.9" fill="#ffffff" fillOpacity="0.13" />
        </pattern>
        <clipPath id="poScreenClip">
          <rect x="287" y="185" width="142" height="78" rx="6" />
        </clipPath>
      </defs>

      <rect width="800" height="560" fill="#080a0e" />
      <rect width="800" height="560" fill="url(#poDots)" opacity="0.55" />
      <circle cx="400" cy="270" r="268" fill="url(#poGlow)" />

      {/* cycle rings */}
      <circle cx="400" cy="270" r="212" fill="none" stroke="rgba(255,255,255,0.05)" />
      <g className="po-spin--slow origin-po">
        <circle
          cx="400"
          cy="270"
          r="214"
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeDasharray="1 8"
        />
      </g>
      <g className="po-spin origin-po">
        <circle cx="400" cy="270" r="188" fill="none" stroke="rgba(255,255,255,0.085)" />
        <path
          d={PO_ARC_A}
          fill="none"
          stroke="url(#poBlue)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d={PO_ARC_B}
          fill="none"
          stroke="url(#poBlue)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx={PO_DOT_A.x} cy={PO_DOT_A.y} r="4.4" fill="#c7daff" />
        <circle cx={PO_DOT_B.x} cy={PO_DOT_B.y} r="4.4" fill="#c7daff" />
        <circle cx={PO_DOT_A.x} cy={PO_DOT_A.y} r="12" fill="#3b7dff" opacity="0.22" />
        <circle cx={PO_DOT_B.x} cy={PO_DOT_B.y} r="12" fill="#3b7dff" opacity="0.22" />
      </g>
      <path
        d={arcAt(400, 270, 236, 198, 252)}
        fill="none"
        stroke="rgba(255,255,255,0.1)"
        strokeDasharray="2 9"
      />
      <path
        d={arcAt(400, 270, 236, 18, 74)}
        fill="none"
        stroke="rgba(139,176,255,0.28)"
        strokeWidth="1.1"
        strokeLinecap="round"
      />

      {/* baseline */}
      <path d="M214 304H586" stroke="rgba(255,255,255,0.07)" />

      {/* generic computer schematic */}
      <g className="po-float">
        {/* monitor */}
        <rect
          x="278"
          y="176"
          width="160"
          height="102"
          rx="11"
          fill="url(#poDevice)"
          stroke="rgba(255,255,255,0.42)"
          strokeWidth="1.4"
        />
        <rect
          x="287"
          y="185"
          width="142"
          height="78"
          rx="6"
          fill="url(#poGlass)"
          stroke="rgba(255,255,255,0.13)"
        />
        <g clipPath="url(#poScreenClip)">
          <path d="M292 252L372 185H414L334 268Z" fill="rgba(255,255,255,0.055)" />
          <path
            d="M286 226H436"
            stroke="rgba(255,255,255,0.06)"
            strokeDasharray="2 5"
          />
          <path d="M286 240H436" stroke="rgba(255,255,255,0.04)" />
        </g>
        <Logo x={304} y={213} width={108} height={22} className="brand-lit" />
        <circle cx="413" cy="250" r="2.2" fill="#8bb0ff" />
        <path
          d="M350 278V294"
          stroke="rgba(255,255,255,0.34)"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <rect
          x="328"
          y="294"
          width="60"
          height="8"
          rx="4"
          fill="#0f141c"
          stroke="rgba(255,255,255,0.32)"
        />

        {/* tower */}
        <rect
          x="456"
          y="172"
          width="62"
          height="130"
          rx="9"
          fill="url(#poDevice)"
          stroke="rgba(255,255,255,0.4)"
          strokeWidth="1.4"
        />
        <path d="M468 196H506" stroke="rgba(255,255,255,0.2)" />
        <rect
          x="468"
          y="207"
          width="38"
          height="5"
          rx="2.5"
          fill="rgba(255,255,255,0.12)"
        />
        <circle cx="476" cy="228" r="2.1" fill="#8bb0ff" />
        <circle
          cx="487"
          cy="279"
          r="5.5"
          fill="none"
          stroke="rgba(255,255,255,0.34)"
          strokeWidth="1.2"
        />
        <circle cx="487" cy="279" r="1.6" fill="rgba(255,255,255,0.55)" />
        <path d="M468 292H506" stroke="rgba(255,255,255,0.1)" />
        <path
          d="M462 302V306H512V302"
          fill="none"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* floating label */}
        <g transform="translate(528 144)">
          <rect
            x="0"
            y="0"
            width="106"
            height="28"
            rx="14"
            fill="rgba(7,8,11,0.82)"
            stroke="rgba(255,255,255,0.15)"
          />
          <circle cx="15" cy="14" r="2.6" fill="#8bb0ff" />
          <text x="25" y="17.6" className="svg-value">
            Pre-owned
          </text>
        </g>
        <path
          d="M528 158H520L506 172"
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1"
          strokeDasharray="2 3"
        />
      </g>

      {CORNER_MARKS}
      <text x="72" y="46" className="svg-label">
        Cycle study
      </text>
      <text x="728" y="46" textAnchor="end" className="svg-label svg-label--dim">
        Fig. 03 / Second-hand
      </text>
      <text x="72" y="532" className="svg-label svg-label--dim">
        Options: ask the shop
      </text>
      <text x="728" y="532" textAnchor="end" className="svg-label svg-label--dim">
        Concept illustration
      </text>
    </svg>
  );
}

/* ================================================================== */
/* 04 / FIRST-HAND COMPUTERS                                           */
/* ================================================================== */
const GLASS_PANELS = [
  {
    id: "A",
    x: 250,
    y: 182,
    w: 94,
    h: 222,
    rx: 15,
    delay: 0.05,
    center: false,
    sheen: "M252 322L344 250V304L252 358Z",
  },
  {
    id: "B",
    x: 456,
    y: 158,
    w: 94,
    h: 246,
    rx: 15,
    delay: 0.15,
    center: false,
    sheen: "M458 300L550 228V278L458 350Z",
  },
  {
    id: "C",
    x: 347,
    y: 126,
    w: 106,
    h: 278,
    rx: 17,
    delay: 0.27,
    center: true,
    sheen: "M349 302L453 226V272L349 348Z",
  },
];

export function FirstHandVisual() {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const reduce = !!useReducedMotion();

  return (
    <svg ref={ref} {...SVG_PROPS}>
      <defs>
        <linearGradient id="fhGlass" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1a2331" />
          <stop offset="52%" stopColor="#0e141d" />
          <stop offset="100%" stopColor="#080b10" />
        </linearGradient>
        <linearGradient id="fhGlassCenter" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1f2c44" />
          <stop offset="48%" stopColor="#101824" />
          <stop offset="100%" stopColor="#080b10" />
        </linearGradient>
        <linearGradient id="fhRim" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8bb0ff" stopOpacity="0" />
          <stop offset="50%" stopColor="#c7daff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#8bb0ff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="fhHorizon" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#c7daff" stopOpacity="0" />
          <stop offset="50%" stopColor="#c7daff" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#c7daff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="fhBeam" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#8bb0ff" stopOpacity="0" />
          <stop offset="62%" stopColor="#8bb0ff" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#c7daff" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="fhReflect" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3b7dff" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#3b7dff" stopOpacity="0" />
        </linearGradient>
        <pattern id="fhDots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.9" fill="#ffffff" fillOpacity="0.11" />
        </pattern>
        <radialGradient id="fhGlow" cx="50%" cy="72%" r="55%">
          <stop offset="0%" stopColor="#3b7dff" stopOpacity="0.26" />
          <stop offset="46%" stopColor="#3b7dff" stopOpacity="0.07" />
          <stop offset="100%" stopColor="#3b7dff" stopOpacity="0" />
        </radialGradient>
        {GLASS_PANELS.map((panel) => (
          <clipPath key={panel.id} id={`fhClip${panel.id}`}>
            <rect
              x={panel.x}
              y={panel.y}
              width={panel.w}
              height={panel.h}
              rx={panel.rx}
            />
          </clipPath>
        ))}
      </defs>

      <rect width="800" height="560" fill="#080a0e" />
      <rect width="800" height="560" fill="url(#fhDots)" opacity="0.55" />
      <rect x="140" y="36" width="520" height="380" fill="url(#fhGlow)" />

      {/* arrival geometry */}
      <g fill="none">
        <path
          d={arcAt(400, 404, 252, 180, 360)}
          stroke="rgba(255,255,255,0.065)"
          strokeWidth="1"
        />
        <path
          d={arcAt(400, 404, 290, 180, 360)}
          stroke="rgba(255,255,255,0.045)"
          strokeWidth="1"
        />
        <path
          d={arcAt(400, 404, 212, 194, 346)}
          stroke="rgba(139,176,255,0.22)"
          strokeWidth="1.1"
          strokeDasharray="2 9"
        />
      </g>
      <rect x="399.5" y="38" width="1" height="366" fill="url(#fhBeam)" />
      <g fill="rgba(255,255,255,0.36)">
        <circle cx="218" cy="118" r="1.3" />
        <circle cx="596" cy="94" r="1.5" />
        <circle cx="626" cy="246" r="1.2" />
        <circle cx="194" cy="286" r="1.1" />
        <circle cx="558" cy="64" r="1" />
      </g>

      {/* horizon and reflections */}
      <ellipse cx="400" cy="407" rx="214" ry="8" fill="rgba(59,125,255,0.22)" />
      <ellipse cx="400" cy="405" rx="118" ry="3" fill="rgba(199,218,255,0.24)" />
      <rect x="140" y="404" width="520" height="1" fill="url(#fhHorizon)" />
      {GLASS_PANELS.map((panel) => (
        <rect
          key={`reflect-${panel.id}`}
          x={panel.x + 8}
          y={414}
          width={panel.w - 16}
          height={panel.center ? 82 : 62}
          rx={10}
          fill="url(#fhReflect)"
          opacity={panel.center ? 0.75 : 0.4}
        />
      ))}

      {/* glass forms */}
      {GLASS_PANELS.map((panel) => (
        <motion.g
          key={panel.id}
          initial={reduce ? false : { y: 46, opacity: 0 }}
          animate={
            inView
              ? { y: 0, opacity: 1 }
              : { y: reduce ? 0 : 46, opacity: reduce ? 1 : 0 }
          }
          transition={{
            duration: reduce ? 0 : 1.05,
            ease: EASE_OUT,
            delay: reduce ? 0 : panel.delay,
          }}
        >
          <rect
            x={panel.x}
            y={panel.y}
            width={panel.w}
            height={panel.h}
            rx={panel.rx}
            fill={panel.center ? "url(#fhGlassCenter)" : "url(#fhGlass)"}
            stroke={
              panel.center ? "rgba(139,176,255,0.44)" : "rgba(255,255,255,0.16)"
            }
            strokeWidth={panel.center ? 1.4 : 1.1}
          />
          <g clipPath={`url(#fhClip${panel.id})`}>
            <path d={panel.sheen} fill="rgba(255,255,255,0.058)" />
            <rect
              x={panel.x + panel.w / 2 - 9}
              y={panel.y + panel.h - 28}
              width="18"
              height="2"
              rx="1"
              fill="rgba(255,255,255,0.18)"
            />
          </g>
          <rect
            x={panel.x + 7}
            y={panel.y + 7}
            width={panel.w - 14}
            height={panel.h - 14}
            rx={Math.max(panel.rx - 6, 4)}
            fill="none"
            stroke="rgba(255,255,255,0.045)"
          />
          <line
            x1={panel.center ? panel.x + 14 : panel.x + panel.w / 2 - 16}
            y1={panel.y}
            x2={panel.center ? panel.x + panel.w - 14 : panel.x + panel.w / 2 + 16}
            y2={panel.y}
            stroke={panel.center ? "url(#fhRim)" : "rgba(255,255,255,0.3)"}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle
            cx={panel.x + 19}
            cy={panel.y + 21}
            r="2.4"
            fill={panel.center ? "#8bb0ff" : "rgba(255,255,255,0.4)"}
          />
          <line
            x1={panel.x + 27}
            y1={panel.y + 21}
            x2={panel.x + 46}
            y2={panel.y + 21}
            stroke="rgba(255,255,255,0.26)"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </motion.g>
      ))}

      <Logo variant="hex" x={365} y={230} width={70} height={66} className="brand-lit" />

      {CORNER_MARKS}
      <text x="72" y="46" className="svg-label">
        Arrival study
      </text>
      <text x="728" y="46" textAnchor="end" className="svg-label svg-label--dim">
        Fig. 04 / First-hand
      </text>
      <text x="72" y="532" className="svg-label svg-label--dim">
        New options: confirmed on enquiry
      </text>
      <text x="728" y="532" textAnchor="end" className="svg-label svg-label--dim">
        Concept illustration
      </text>
    </svg>
  );
}
