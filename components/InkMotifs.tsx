/**
 * The ink motifs from the Lembert Studio visual language.
 *
 * Drawn rather than photographed: an SVG costs a few hundred bytes, scales to
 * any screen and recolours with the theme, where a PNG of a brushstroke would
 * be hundreds of kilobytes on a phone over mobile data.
 *
 * The brush texture is a turbulence filter displacing the path edge, plus a
 * second, coarser turbulence used as a mask to open dry-brush gaps. Each
 * component namespaces its filter ids, so several can sit on one page.
 */

const BIRCH = '#E3D9BD'
const AMBER = '#B8853A'

/** The filters that make a flat vector path read as a loaded brush. */
function BrushFilters({ id, scale = 7 }: { id: string; scale?: number }) {
  return (
    <defs>
      <filter id={`${id}-edge`} x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.015 0.05"
          numOctaves="4"
          seed="11"
          result="n"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="n"
          scale={scale}
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>

      {/* Coarse noise, thresholded, to thin the stroke where the brush ran dry. */}
      <filter id={`${id}-dry`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.02 0.3" numOctaves="3" seed="4" />
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="1.6" intercept="-0.15" />
        </feComponentTransfer>
      </filter>

      <mask id={`${id}-mask`}>
        <rect width="100%" height="100%" fill="white" />
        <rect width="100%" height="100%" filter={`url(#${id}-dry)`} opacity="0.5" />
      </mask>
    </defs>
  )
}

/**
 * The signature sweep. Ambient, decorative, and hidden from screen readers:
 * it carries mood, not meaning.
 */
export function InkSweep({
  className,
  opacity = 0.5,
}: {
  className?: string
  opacity?: number
}) {
  return (
    <svg
      /* Long and flat, close to the band it sits in, so nothing has to be
         cropped away and both tapered ends stay visible. */
      viewBox="0 0 1200 240"
      className={className}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
    >
      <BrushFilters id="sweep" scale={9} />
      <g filter="url(#sweep-edge)" mask="url(#sweep-mask)" opacity={opacity}>
        {/* One closed outline: the path leaves a point on the left, swells
            through the middle and returns to a point on the right, which is
            what gives it a loaded-brush taper rather than a flat ribbon. */}
        <path
          d="M 30,196
             C 170,190 250,96 390,68
             C 530,44 620,146 760,158
             C 900,168 1010,96 1170,52
             C 1030,128 910,214 752,200
             C 610,186 528,96 398,118
             C 288,142 190,220 30,196
             Z"
          fill={BIRCH}
        />
        {/* A lighter second pass, where the brush skipped and caught again. */}
        <path
          d="M 96,206 C 240,196 320,118 430,100 C 560,80 640,168 770,176"
          fill="none"
          stroke={BIRCH}
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.3"
        />
      </g>
    </svg>
  )
}

/**
 * Diagram labels as HTML, not SVG <text>.
 *
 * In-SVG text scales with the viewBox: on a 375px phone these diagrams render
 * at roughly half size, which took an 11px label down to about 5px. As HTML
 * they stay 10px everywhere, in the site's own label style, and they stay
 * selectable and translatable.
 */
function PinLabel({
  children,
  left,
  top,
  align = 'center',
  tone = 'birch',
}: {
  children: React.ReactNode
  left: string
  top: string
  align?: 'center' | 'left' | 'right'
  tone?: 'birch' | 'amber'
}) {
  return (
    <span
      className="pointer-events-none absolute font-inter font-medium uppercase tracking-label whitespace-nowrap"
      style={{
        left,
        top,
        fontSize: '10px',
        color: tone === 'amber' ? AMBER : BIRCH,
        opacity: tone === 'amber' ? 0.7 : 0.5,
        transform:
          align === 'center'
            ? 'translate(-50%, -50%)'
            : align === 'right'
              ? 'translate(-100%, -50%)'
              : 'translate(0, -50%)',
      }}
    >
      {children}
    </span>
  )
}

/**
 * The Artist and the Business Ninja.
 *
 * The brand already holds both halves: the loaded brushstroke and the ruled
 * gold lines that run beside it. The craft is the sweep, the structure is the
 * measure, and the practice only works where they overlap.
 */
export function ArtistAndNinja({ className }: { className?: string }) {
  return (
    <figure className={`relative m-0 ${className ?? ''}`}>
      <figcaption className="sr-only">
        A brushstroke and a set of ruled lines, overlapping: the craft, and the
        structure that carries it.
      </figcaption>
      <svg
      viewBox="0 0 680 300"
      className="w-full"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
    >
      <BrushFilters id="an" scale={6} />

      {/* The Artist: one continuous, unrepeatable gesture. */}
      <g filter="url(#an-edge)" mask="url(#an-mask)">
        {/* Opens and closes on a point, so the gesture tapers at both ends
            instead of stopping on a flat cut. */}
        <path
          d="M 34,230
             C 110,208 152,126 214,92
             C 280,66 332,108 384,132
             C 328,142 272,102 218,124
             C 158,154 110,236 34,230
             Z"
          fill={BIRCH}
          opacity="0.82"
        />
      </g>

      {/* The Business Ninja: measured, repeatable, unglamorous. */}
      <g opacity="0.75">
        {[0, 1, 2, 3, 4].map((i) => (
          <line
            key={i}
            x1={300}
            y1={120 + i * 22}
            x2={646}
            y2={120 + i * 22}
            stroke={AMBER}
            strokeWidth="1"
            opacity={0.85 - i * 0.1}
          />
        ))}
      </g>

      {/* Where they meet. Neither half is the practice on its own. */}
      <circle cx={336} cy={142} r="3.5" fill={AMBER} />

      </svg>
      <PinLabel left="6%" top="90%" align="left">
        The Artist
      </PinLabel>
      <PinLabel left="95%" top="90%" align="right" tone="amber">
        The Business Ninja
      </PinLabel>
    </figure>
  )
}

/**
 * Master your craft. Serve people. Live well.
 *
 * Three ensō, drawn open the way a brush leaves them, overlapping. The amber
 * sits where all three hold at once, which is the whole claim of the workshop:
 * most practitioners can manage two.
 */
export function ThreeThatHold({ className }: { className?: string }) {
  /**
   * Set on a triangle, not in a row. Three circles side by side look like a
   * Venn but are not one: the outer two never reach each other, so there is no
   * region where all three hold, which is the one thing this has to show.
   */
  const rings = [
    { cx: 300, cy: 120, key: 'craft' },
    { cx: 246, cy: 208, key: 'serve' },
    { cx: 354, cy: 208, key: 'live' },
  ]

  return (
    <figure className={`relative m-0 ${className ?? ''}`}>
      <figcaption className="sr-only">
        Three overlapping brush-drawn circles for mastering your craft, serving
        people and living well. The small region where all three overlap is
        marked in amber.
      </figcaption>
      <svg
      viewBox="0 0 600 344"
      className="w-full"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
    >
      <BrushFilters id="three" scale={4} />

      <g filter="url(#three-edge)" mask="url(#three-mask)">
        {rings.map((r, i) => (
          <circle
            key={r.key}
            cx={r.cx}
            cy={r.cy}
            r="86"
            fill="none"
            stroke={BIRCH}
            strokeWidth={3.5}
            strokeLinecap="round"
            opacity={0.62}
            /* Left open where the brush lifts off, the way an ensō is drawn. */
            strokeDasharray="498 42"
            strokeDashoffset={70 + i * 120}
          />
        ))}
      </g>

      {/* The centroid of the three: the only place all three hold at once. */}
      <circle cx={300} cy={179} r="4.5" fill={AMBER} />

      </svg>
      <PinLabel left="50%" top="6%">
        Master your craft
      </PinLabel>
      <PinLabel left="25%" top="94%">
        Serve people
      </PinLabel>
      <PinLabel left="75%" top="94%">
        Live well
      </PinLabel>
    </figure>
  )
}
