import { getPlaybook } from '@/lib/playbook'
import ResultsView from '@/components/playbook/ResultsView'
import { pageAlternates } from '@/lib/seo'

const content = getPlaybook()

export const metadata = {
  alternates: pageAlternates('/practitioner-growth-playbook/results'),
  title: 'Your growth roadmap',
  description: 'Your Practitioner Growth Playbook result, read from your own browser.',
  robots: { index: false, follow: false },
}

export default function Results() {
  return (
    <div className="page-enter mx-auto max-w-page px-6 md:px-10">
      <div style={{ height: '7rem' }} />
      <p
        className="font-inter font-medium uppercase tracking-label mb-8 no-print"
        style={{ fontSize: '11px', opacity: 0.55 }}
      >
        {content.meta.title}
      </p>
      <h1
        className="font-fraunces font-normal text-birch"
        style={{
          fontSize: 'clamp(1.75rem, 4.5vw, 2.5rem)',
          lineHeight: 1.12,
          letterSpacing: '-0.02em',
          maxWidth: '680px',
        }}
      >
        {content.steps.roadmap.heading}
      </h1>
      <div style={{ paddingTop: '3.5rem', paddingBottom: '9rem' }}>
        <ResultsView content={content} />
      </div>
    </div>
  )
}
