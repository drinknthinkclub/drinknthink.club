'use client'

import {useEffect,useRef,useState} from 'react'
import ClubLogo from './ClubLogo'
import SiteNavigation from './SiteNavigation'
const base='/media/drink-video-hero/'
const facts=['1 SHARP SPEAKER','1 WILD QUESTION','UNLIMITED SEATS','COLD DRINKS']
export default function DrinkVideoHero(){
 const ref=useRef<HTMLVideoElement>(null)
 const [portrait,setPortrait]=useState(false)
 const [playing,setPlaying]=useState(false)
 const pause=useRef(false)
 const mode=portrait?'portrait':'wide'
 useEffect(()=>{
  pause.current=window.matchMedia('(prefers-reduced-motion: reduce)').matches||Boolean(navigator.connection?.saveData)
  const mq=window.matchMedia('(max-width:640px)')
  const update=()=>setPortrait(mq.matches)
  update()
  mq.addEventListener('change',update)
  return ()=>mq.removeEventListener('change',update)
 },[])
 useEffect(()=>{
  const video=ref.current
  if (!video) return
  const io=new IntersectionObserver(([e])=>{if(e.isIntersecting&&!pause.current)video.play().catch(()=>{});else video.pause()},{threshold:.1})
  io.observe(video)
  return ()=>{io.disconnect();video.pause()}
 },[mode])
 const toggle=()=>{const v=ref.current;if(!v)return;pause.current=!v.paused;if(pause.current)v.pause();else v.play().catch(()=>{})}
 return <section className="hero drink-film-hero" aria-labelledby="drink-film-title"><div className="hero-stage">
  <video key={mode} ref={ref} className="drink-film-video" src={base+'salon-'+mode+'.mp4'} poster={base+'salon-'+mode+'.jpg'} muted loop playsInline preload="metadata" onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setPlaying(false)} aria-hidden="true"/>
  <div className="drink-film-shade" aria-hidden="true"/>
  <header className="drink-film-header">
   <ClubLogo className="drink-film-brand"/>
   <SiteNavigation/>
  </header>
  <div className="drink-film-copy">
   <p className="drink-film-kicker"><span>BENGALURU AFTER WORK</span></p>
   <h1 id="drink-film-title"><span className="drink-film-line"><span>BIG QUESTIONS.</span></span><span className="drink-film-line drink-film-gold"><span>SMALL ROOM.</span></span></h1>
   <p className="drink-film-sub">Weeknight pub talks for curious people.</p>
   <ul className="drink-film-facts" aria-label="Event format">{facts.map((x,i)=><li key={x}>{i>0&&<span aria-hidden="true">•</span>}{x}</li>)}</ul>
   <a className="drink-film-cta" href="#flavors">JOIN THE CONVERSATION <span aria-hidden="true">→</span></a>
   <div className="drink-film-social" aria-label="Tickets and social links">
    <a className="drink-film-social-link" href="https://www.instagram.com/drinknthink.club" target="_blank" rel="noopener noreferrer"><img src={base+'instagram.png'} alt="" width="20" height="20"/><span>Follow on Instagram</span></a>
   </div>
  </div>
  <button type="button" className="drink-film-toggle" onClick={toggle}>{playing?'Pause video':'Play video'}</button>
 </div></section>
}
