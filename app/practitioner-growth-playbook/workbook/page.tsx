import { getPlaybook } from '@/lib/playbook'
import PlaybookApp from '@/components/playbook/PlaybookApp'

const content = getPlaybook()

export const metadata = {
  title: 'The Practitioner Growth Playbook',
  description:
    'The interactive workbook. Your answers stay in your own browser until you choose to share them.',
  robots: { index: false, follow: false },
}

export default function Workbook() {
  return <PlaybookApp content={content} />
}
