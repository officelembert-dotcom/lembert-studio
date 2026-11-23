/**
 * Browser-local persistence for the playbook.
 *
 * Everything a reader types stays in their own browser until they explicitly
 * choose to submit. Storage is per-browser and per-device, can be cleared by
 * the reader at any time, and may be unavailable entirely (private windows,
 * blocked site data). Every read and write is therefore guarded, and the
 * workbook has to work when storage returns nothing.
 */

import { coerceAnswers, type PlaybookAnswers } from './playbook-schema'

const KEY = 'lembert.playbook.v1'

export interface StoredSession {
  storageVersion: 1
  answers: PlaybookAnswers
  /** Index of the furthest step reached, so a return visit lands in place. */
  stepIndex: number
  updatedAt: string
  /** Set once a submission succeeds, so the reader keeps their reference. */
  submissionId?: string
}

export function loadSession(): StoredSession | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || parsed.storageVersion !== 1) return null
    return {
      storageVersion: 1,
      answers: coerceAnswers(parsed.answers),
      stepIndex: Number.isInteger(parsed.stepIndex) ? parsed.stepIndex : 0,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
      submissionId:
        typeof parsed.submissionId === 'string' ? parsed.submissionId : undefined,
    }
  } catch {
    return null
  }
}

export function saveSession(session: Omit<StoredSession, 'storageVersion' | 'updatedAt'>): void {
  if (typeof window === 'undefined') return
  try {
    const payload: StoredSession = {
      storageVersion: 1,
      ...session,
      updatedAt: new Date().toISOString(),
    }
    window.localStorage.setItem(KEY, JSON.stringify(payload))
  } catch {
    /* Storage can be full or blocked. Losing the save must not break the page. */
  }
}

export function clearSession(): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(KEY)
  } catch {
    /* nothing to do */
  }
}

export function hasSession(): boolean {
  return loadSession() !== null
}

/** Offer the reader their own answers as a file, with no server involved. */
export function downloadAnswers(session: StoredSession, filename: string): void {
  try {
    const blob = new Blob([JSON.stringify(session, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  } catch {
    /* ignore */
  }
}
