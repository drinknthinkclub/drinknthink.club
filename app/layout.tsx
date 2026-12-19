import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '@fontsource-variable/antonio'
import '@fontsource/lobster/latin-400.css'
import '../styles/App.css'
import '../styles/ThinkFooter.css'
import '../styles/DrinkVideoHero.css'
import '../styles/Philosophy.css'
import '../styles/ClubLogo.css'

// Next.js requires route metadata to be exported alongside the layout.
// oxlint-disable-next-line react/only-export-components
export const metadata: Metadata = {
  title: 'Drink N Think',
  description: 'Weeknight pub talks for curious people. Bengaluru after work.',
  robots: { index: false, follow: false },
  icons: { icon: [{ url: '/media/club-mark.svg', type: 'image/svg+xml' }] },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>
}
