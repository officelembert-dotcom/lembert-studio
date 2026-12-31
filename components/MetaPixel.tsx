'use client'

import { useEffect, useState } from 'react'
import Script from 'next/script'
import { readConsent } from '@/lib/tracking'

const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID

/**
 * Loads the Meta Pixel, but only once the visitor has accepted.
 *
 * The script is not in the document at all beforehand, rather than loaded and
 * told to hold back: a pixel that is present has already made its request. It
 * also stays out entirely when no pixel id is configured, so the site runs
 * normally before the ad account exists.
 */
export default function MetaPixel() {
  const [allowed, setAllowed] = useState(false)

  useEffect(() => {
    const sync = () => setAllowed(readConsent() === 'granted')
    sync()
    window.addEventListener('lembert:consent', sync)
    return () => window.removeEventListener('lembert:consent', sync)
  }, [])

  if (!PIXEL_ID || !allowed) return null

  return (
    <>
      <Script id="meta-pixel" strategy="afterInteractive">
        {`
          !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];
          t=b.createElement(e);t.async=!0;t.src=v;
          s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
          (window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${PIXEL_ID}');
          fbq('track', 'PageView');
        `}
      </Script>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: 'none' }}
          alt=""
          src={`https://www.facebook.com/tr?id=${PIXEL_ID}&ev=PageView&noscript=1`}
        />
      </noscript>
    </>
  )
}
