/**
 * Two diagrams for the workshop page.
 *
 * An earlier version tried to imitate the brushstroke from the brand banner in
 * SVG: a flat path pushed around by a turbulence filter. It read as a muddy
 * smear with hard polygon joints, because a displacement map cannot produce
 * the density variation that makes real ink look like ink, and the dry-brush
 * mask dragged the cream towards grey.
 *
 * So these are drawn as what they actually are: precise hairline diagrams, in
 * the same weights and colours as the rules and labels everywhere else on the
 * site. Real brushwork belongs in a real asset, exported from whatever file
 * the banner came from.
 */

const BIRCH = '#E3D9BD'
const AMBER = '#B8853A'

/**
 * Diagram labels as HTML, not SVG <text>.
 *
 * In-SVG text scales with the viewBox: on a 375px phone these render at about
 * half size, which took an 11px label down to roughly 5px. As HTML they stay
 * 10px everywhere, in the site's own label style, and stay selectable.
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
        opacity: tone === 'amber' ? 0.75 : 0.5,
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
 * Master your craft. Serve people. Live well.
 *
 * Set on a triangle, not in a row: three circles side by side look like a Venn
 * but are not one, because the outer two never reach each other, so there is
 * no region belonging to all three, which is the one thing this has to show.
 *
 * The amber is that triple region itself, built by clipping one circle against
 * the other two, rather than a dot placed where the centre looks about right.
 */
export function ThreeThatHold({ className }: { className?: string }) {
  const r = 86
  const rings = [
    { cx: 300, cy: 118, key: 'craft' },
    { cx: 246, cy: 206, key: 'serve' },
    { cx: 354, cy: 206, key: 'live' },
  ]

  return (
    <figure className={`relative m-0 ${className ?? ''}`}>
      <figcaption className="sr-only">
        Three overlapping circles for mastering your craft, serving people and
        living well. Only the small region at the centre belongs to all three.
      </figcaption>

      <svg
        viewBox="0 0 600 344"
        className="w-full"
        aria-hidden="true"
        focusable="false"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {rings.map((ring) => (
            <clipPath key={ring.key} id={`hold-${ring.key}`}>
              <circle cx={ring.cx} cy={ring.cy} r={r} />
            </clipPath>
          ))}
        </defs>

        {/* The place where all three hold at once, and nowhere else. */}
        <g clipPath="url(#hold-craft)">
          <g clipPath="url(#hold-serve)">
            <circle
              cx={rings[2].cx}
              cy={rings[2].cy}
              r={r}
              fill={AMBER}
              opacity="0.28"
            />
          </g>
        </g>

        {rings.map((ring) => (
          <circle
            key={ring.key}
            cx={ring.cx}
            cy={ring.cy}
            r={r}
            fill="none"
            stroke={BIRCH}
            strokeWidth="1"
            opacity="0.42"
          />
        ))}
      </svg>

      <PinLabel left="50%" top="5%">
        Master your craft
      </PinLabel>
      <PinLabel left="23%" top="95%">
        Serve people
      </PinLabel>
      <PinLabel left="77%" top="95%">
        Live well
      </PinLabel>
    </figure>
  )
}

/**
 * The Artist and the Business Ninja.
 *
 * One free curve against a set of ruled lines. The craft is the gesture, the
 * business is the measure, and the practice is where the two cross. The ruled
 * lines are the device the brand banner already uses beside its brushstroke.
 */
export function ArtistAndNinja({ className }: { className?: string }) {
  const lines = [0, 1, 2, 3, 4]

  return (
    <figure className={`relative m-0 ${className ?? ''}`}>
      <figcaption className="sr-only">
        A freely drawn curve crossing a set of evenly ruled lines: the craft,
        and the structure that carries it.
      </figcaption>

      <svg
        viewBox="0 0 680 260"
        className="w-full"
        aria-hidden="true"
        focusable="false"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* The Artist: one gesture, arriving. It stops where the measure
            begins rather than running across it, which would read as a line
            plotted on a chart instead of as craft meeting structure. */}
        <path
          d="M 28,212 C 108,206 134,118 224,106 C 286,98 316,120 344,130"
          fill="none"
          stroke={BIRCH}
          strokeWidth="1.75"
          strokeLinecap="round"
          opacity="0.72"
        />

        {/* The Business Ninja: the same movement, made repeatable. Evenly
            spaced, centred on the point the gesture hands over at. */}
        {lines.map((i) => (
          <line
            key={i}
            x1={344}
            y1={84 + i * 23}
            x2={646}
            y2={84 + i * 23}
            stroke={AMBER}
            strokeWidth="1"
            opacity={0.5}
          />
        ))}

        {/* The handover. */}
        <circle cx={344} cy={130} r="3" fill={AMBER} />
      </svg>

      <PinLabel left="4%" top="92%" align="left">
        The Artist
      </PinLabel>
      <PinLabel left="96%" top="92%" align="right" tone="amber">
        The Business Ninja
      </PinLabel>
    </figure>
  )
}
