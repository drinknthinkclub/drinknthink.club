import type { ReactNode } from 'react'
import ClubLogo from '../../components/ClubLogo'
import SiteNavigation from '../../components/SiteNavigation'
import '../../styles/PublicPages.css'

export default function PublicLayout({ children }: { children: ReactNode }) {
  return <div className="public-site">
    <a className="public-skip" href="#page-content">Skip to content</a>
    <header className="public-header"><ClubLogo/><SiteNavigation/></header>
    <main id="page-content" tabIndex={-1}>{children}</main>
  </div>
}
