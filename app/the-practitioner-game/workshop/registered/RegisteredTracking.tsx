'use client'

import { useEffect, useRef } from 'react'
import { pixelTrack, readAttribution } from '@/lib/tracking'

/**
 * Fires CompleteRegistration, and only here.
 *
 * Zoom redirects to this page after a registration it accepted, so reaching it
 * is the closest thing to proof we have without Zoom API access. The button on
 * the landing page deliberately sends nothing, because a click can end in
 * nobody registering.
 *
 * Attribution is read back from the session the visitor started before leaving
 * for Zoom, so the conversion carries the campaign that paid for it.
 */
export default function RegisteredTracking() {
  const fired = useRef(false)

  useEffect(() => {
    // A remount or a refresh must not count as a second registration.
    if (fired.current) return
    fired.current = true

    const attr = readAttribution()
    pixelTrack('CompleteRegistration', {
      content_name: 'Build a Thriving Practice in 2027',
      content_category: 'workshop',
      currency: 'CHF',
      value: 0,
      ...attr,
    })
  }, [])

  return null
}
