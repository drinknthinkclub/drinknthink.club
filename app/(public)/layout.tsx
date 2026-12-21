import type { ReactNode } from 'react'
import Link from 'next/link'
import ClubLogo from '../../components/ClubLogo'
import SiteNavigation from '../../components/SiteNavigation'
import '../../styles/PublicPages.css'

export default function PublicLayout({ children }: { children: ReactNode }) {
  return <div className="public-site">
    <a className="public-skip" href="#page-content">Skip to content</a>
    <header className="public-header"><ClubLogo/><SiteNavigation/></header>
    <main id="page-content" tabIndex={-1}>{children}</main>
    <footer className="public-footer">
      <div><Link href="/" className="public-footer-title">Stay curious.</Link><p>Weeknight pub talks in Bengaluru.</p></div>
      <a href="mailto:connect@drinknthink.club">connect@drinknthink.club ↗</a>
      <a href="https://www.instagram.com/drinknthink.club" target="_blank" rel="noopener noreferrer">Instagram ↗</a>
    </footer>
  </div>
}
