import fs from 'fs'
import path from 'path'
import type { ResultKey } from './diagnostic-config'

export interface ResultCopy {
  key: ResultKey
  shortName: string
  title: string
  explanation: string
  distinction: string
  experiment: {
    hypothesis: string
    action: string
    frequency: string
    metric: string
    learning: string
  }
}

export interface PlaybookContent {
  meta: {
    eyebrow: string
    title: string
    promise: string
    timeEstimate: string
    programHref: string
    email: string
  }
  landing: {
    intro: string[]
    startButton: string
    resumeButton: string
    takeawaysLabel: string
    takeaways: string[]
    audienceLabel: string
    audience: string[]
    approachLabel: string
    approach: string[]
    authorLabel: string
    author: string[]
    closingTitle: string
    closingText: string
    privacyNote: string
  }
  steps: Record<string, any>
  consent: {
    version: string
    heading: string
    body: string[]
    collectedLabel: string
    collected: string[]
    notCollectedLabel: string
    notCollected: string[]
    shareLabel: string
    emailLabel: string
    emailHelp: string
    marketingLabel: string
    marketingHelp: string
    deletionNote: string
    submitButton: string
    skipButton: string
    successHeading: string
    successBody: string
    failureHeading: string
    failureBody: string
  }
  privacyPage: {
    label: string
    title: string
    standfirst: string
    sections: { heading: string; body: string[] }[]
  }
  results: Record<ResultKey, ResultCopy>
}

let cached: PlaybookContent | null = null

export function getPlaybook(): PlaybookContent {
  if (cached) return cached
  cached = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'content', 'playbook.json'), 'utf-8')
  ) as PlaybookContent
  return cached
}
