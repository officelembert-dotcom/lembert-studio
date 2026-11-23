'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { loadSession } from '@/lib/playbook-storage'

/**
 * The resume link only appears once we know this browser has something stored,
 * which cannot be known while rendering on the server.
 */
export default function StartButtons({
  startLabel,
  resumeLabel,
}: {
  startLabel: string
  resumeLabel: string
}) {
  const [hasSaved, setHasSaved] = useState(false)

  useEffect(() => {
    setHasSaved(loadSession() !== null)
  }, [])

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link
        href="/practitioner-growth-playbook/workbook"
        className="inline-block font-inter font-medium uppercase no-underline playbook-primary"
        style={{
          backgroundColor: 'var(--amber)',
          color: 'var(--surface)',
          padding: '0.875rem 2.25rem',
          fontSize: '13px',
          letterSpacing: '0.08em',
        }}
      >
        {hasSaved ? resumeLabel : startLabel}
      </Link>
    </div>
  )
}
