import Link from 'next/link'

export default function ClubLogo({className=''}: { className?: string }){
 return <Link className={`club-logo ${className}`} href="/" aria-label="drinknthink.club home">
  <img className="club-logo-name" src="/media/club-mic.webp" width="710" height="379" alt="" />
 </Link>
}
