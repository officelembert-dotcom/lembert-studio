import SectionNav from '@/components/SectionNav'

/**
 * Wraps every page under /the-practitioner-game so the section strip is
 * defined once. SectionNav decides for itself where it should not appear.
 */
export default function PractitionerGameLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <SectionNav />
      {children}
    </>
  )
}
