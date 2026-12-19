
export default function ClubLogo({className=''}: { className?: string }){
 return <a className={`club-logo ${className}`} href="#top" aria-label="drinknthink.club home">
  <img className="club-logo-name" src="/media/club-mic.webp" width="710" height="379" alt="" />
 </a>
}
