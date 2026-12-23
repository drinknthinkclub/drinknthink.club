'use client'

import type { CSSProperties } from 'react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import DrinkVideoHero from './DrinkVideoHero'
import UpcomingEvents from './UpcomingEvents'
import Philosophy from './Philosophy'
import ClubLogo from './ClubLogo'

gsap.registerPlugin(ScrollTrigger)
const media = '/media/open-floor/speaking.mp4'
const conversationFilm = '/media/talk-iris/the-open-conversation.mp4'
const speakingShots = [
 {title:'At the mic',photo:'speaker',file:'/media/clip-stack/at-the-mic.mp4'},
 {title:'Close to the mic',poster:'/media/clip-stack/close-to-the-mic.jpg',file:'/media/clip-stack/close-to-the-mic.mp4'},
 {title:'In the room',photo:'mic',file:'/media/clip-stack/in-the-room.mp4'},
 {title:'The open floor',photo:'audience',file:'/media/clip-stack/open-floor.mp4'},
 {title:'Around the table',poster:'/media/clip-stack/around-the-table.jpg',file:'/media/clip-stack/around-the-table.mp4'},
]
function Words({ children }: { children: string }) {
 return children.split(' ').map((word,i)=><span className="word" key={i}>{word} </span>)
}

function ConversationNight() {
 const panel=useRef<HTMLElement>(null), backdrop=useRef<HTMLVideoElement>(null)
 const [play,setPlay]=useState<boolean | null>(null)
 const [playing,setPlaying]=useState(false)
 useEffect(()=>{
  const video=backdrop.current
  if (!video || !panel.current) return
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)')
  const phone=window.matchMedia('(max-width: 800px)')
  let visible=false
  const sync=()=>{
   // A moving backdrop competes with the card transforms on phones. Keep the still by default.
   const ok=play??(!phone.matches&&!preference.matches&&!navigator.connection?.saveData)
   if(!visible||!ok||document.hidden){video.pause();return}
   if(!video.getAttribute('src'))video.src='/media/conversation-night/mic-room.mp4'
   video.play().catch(()=>{})
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
  observer.observe(panel.current)
  document.addEventListener('visibilitychange',sync)
  preference.addEventListener('change',sync)
  phone.addEventListener('change',sync)
  return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync);preference.removeEventListener('change',sync);phone.removeEventListener('change',sync);video.pause()}
 },[play])
 return <section className="conversation-night" id="nutrition" ref={panel} aria-labelledby="conversation-night-title">
  <div className="chapter-backdrop" aria-hidden="true">
   <video ref={backdrop} muted loop playsInline preload="none" poster="/media/conversation-night/mic-room.jpg" onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)}/>
  </div>
    <button className="chapter-playback" type="button" onClick={()=>setPlay(!playing)}>{playing?'Pause':'Play'} background video</button>
  <div className="chapter-content">
   <header className="chapter-intro">
    <p>BENGALURU AFTER WORK</p>
    <h2 id="conversation-night-title">After work. <span>Off script.</span></h2>
    <p>One curious question, one guest who knows their stuff, and a small room in a neighbourhood bar. Here’s how the night goes.</p>
   </header>
   <div className="conversation-chapters">
    {[
     ['01 / THE TALK','One wild question.','A researcher, professor or practitioner takes one unexpected question seriously. No prior knowledge needed.','/media/open-floor/mic.jpg'],
     ['02 / THE OPEN FLOOR','Now it’s your turn.','Ask the follow-up, challenge an idea or just listen. There’s room for a conversation, not just a talk.','/media/talk-format/discussion.jpg'],
     ['03 / THE AFTER-TALK','Stay for the chat.','Order something you like and keep talking. The best part might be the conversation that starts after the questions are done.','/media/talk-format/drinks.jpg'],
    ].map(([label,title,copy,photo])=><article className="conversation-chapter" key={label}>
     <div className="chapter-frame"><img src={photo} alt="" width="780" height="780" loading="lazy" decoding="async"/></div>
     <div className="chapter-copy"><small>{label}</small><h3 className="chapter-title"><span>{title}</span></h3><p>{copy}</p></div>
    </article>)}
   </div>
  </div>
 </section>
}

export default function App() {
 const root=useRef<HTMLDivElement>(null), player=useRef<HTMLDialogElement>(null)
 const [active,setActive]=useState(false)
 const [clip,setClip]=useState(0)
 const [filmSource,setFilmSource]=useState(media)
 const close=()=>player.current?.close()
 const open=(time=0,source=media)=> {setClip(time);setFilmSource(source);player.current?.showModal();setActive(true)}
 useLayoutEffect(()=>{
  if (!root.current) return
  const mm=gsap.matchMedia(root.current)
  mm.add('(prefers-reduced-motion: no-preference)',()=>{
   const lenis=new Lenis({duration:1, smoothWheel:true,anchors:{offset:-16}})
   const frame=(t: number)=>lenis.raf(t*1000)
   lenis.on('scroll',ScrollTrigger.update)
   gsap.ticker.add(frame)
   const hero=root.current!.querySelector<HTMLElement>('.drink-film-hero')!
   const stableStage=root.current!.querySelector<HTMLElement>('.talk-iris-stage')!
   const sceneHeight=()=>innerWidth<=800 ? stableStage.offsetHeight : innerHeight
   const stack=root.current!.querySelector<HTMLElement>('.clip-stack')!
   const stackStage=stack.querySelector<HTMLElement>('.clip-stack-stage')!
   const stackCards=[...stack.querySelectorAll<HTMLElement>('.stack-card')]
   const stackLines=[...stack.querySelectorAll<HTMLElement>('.stack-heading span')]
   const stackVideos=stackCards.map(card=>card.querySelector<HTMLVideoElement>('video')!)
   const phone=matchMedia('(max-width: 800px)')
   const scene=gsap.timeline({paused:true})
   stackLines.forEach((line,i)=>{
    scene.fromTo(line,{xPercent:-72,yPercent:4,rotationY:21,z:-135,opacity:0,clipPath:()=>phone.matches?'none':'inset(0 100% 0 0)',transformPerspective:950},{xPercent:0,yPercent:0,rotationY:0,z:0,opacity:1,clipPath:()=>phone.matches?'none':'inset(0 -4% -12% 0)',duration:.23,ease:'power2.out'},i*.032)
   })
   const entries=stackCards.map((_,i)=>.327+i*.114)
   const angles=[-8,7,-10,9,-3]
   stackCards.forEach((card,i)=>{
    const side=i%2?-1:1
    scene.fromTo(card,{autoAlpha:0,xPercent:side*12,yPercent:()=>phone.matches?52:90,z:()=>phone.matches?-70:-125,rotation:angles[i]*2,rotationY:side*-20,scale:.91,transformPerspective:1000},{autoAlpha:1,xPercent:0,yPercent:0,z:16,rotation:angles[i],rotationY:0,scale:1,duration:.115,ease:'power2.out'},entries[i])
    for(let j=i+1;j<stackCards.length;j++){
     const depth=j-i
     scene.to(card,{xPercent:side*(7+depth*3.2),yPercent:-4-depth*2.4,z:-depth*22,rotation:angles[i]+side*depth*1.3,scale:1-depth*.038,duration:.105,ease:'power2.out'},entries[j]+.012)
    }
   })
   let stackFront=-1,lastStackTime=-1,stackCanPlay=false
   let stackTarget=0,stackProgress=0,stackTicking=false
   const startClip=(index: number)=>{
    const video=stackVideos[index]
    if(!video||!stackCanPlay||index!==stackFront)return
    if(!video.getAttribute('src'))video.src=video.dataset.src ?? ''
    video.play().catch(()=>{})
   }
   let clipDelay: gsap.core.Tween | undefined
   const renderStack=(p: number)=>{
    const time=Math.min(scene.duration(),p)
    if(time!==lastStackTime){scene.time(time,false);lastStackTime=time}
    let next=-1
    if(stackCanPlay){
     for(let i=entries.length-1;i>=0;i--){
      const threshold=entries[i]+(phone.matches?(i===stackFront ? .046 : .064):.038)
      if(p>=threshold){next=i;break}
     }
    }
    if(next===stackFront)return
    stackFront=next
    clipDelay?.kill()
    stackVideos.forEach((video,i)=>{if(i!==next&&!video.paused)video.pause()})
    if(next<0)return
    // Let fast swipes pass over cards without starting several decoders.
    if(phone.matches)clipDelay=gsap.delayedCall(.12,()=>startClip(next))
    else startClip(next)
   }
   const stopStack=()=>{
    if(stackTicking){gsap.ticker.remove(tickStack);stackTicking=false}
   }
   function tickStack(_: number,delta: number){
    const gap=stackTarget-stackProgress
    if(Math.abs(gap)<.0007){stackProgress=stackTarget;stopStack()}
    else stackProgress+=gap*(1-Math.exp(-Math.min(delta,48)/85))
    renderStack(stackProgress)
   }
   const syncStack=()=>{
    const {top,bottom}=stack.getBoundingClientRect()
    const h=stackStage.offsetHeight
    if(!h)return
    stackTarget=gsap.utils.clamp(0,1,(h*.26-top)/Math.max(h,stack.offsetHeight-h+h*.26))
    stackCanPlay=!document.hidden&&top<h&&bottom>h*.15&&!navigator.connection?.saveData
    if(phone.matches&&top<h&&bottom>0&&!document.hidden){
     renderStack(stackProgress)
     if(!stackTicking&&Math.abs(stackTarget-stackProgress)>.0007){
      stackTicking=true
      gsap.ticker.add(tickStack)
     }
    }else{
     stopStack()
     stackProgress=stackTarget
     renderStack(stackProgress)
    }
   }
   const resizeStack=()=>{scene.invalidate();lastStackTime=-1;syncStack()}
   phone.addEventListener('change',resizeStack)
   document.addEventListener('visibilitychange',syncStack)
   lenis.on('scroll',syncStack)
   ScrollTrigger.addEventListener('refresh',syncStack)
   syncStack()
   gsap.timeline({defaults:{ease:'power3.out'}})
    .from('.drink-film-kicker span',{yPercent:110,duration:.62},.13)
    .from('.drink-film-line>span',{yPercent:110,rotation:4,duration:.82,stagger:.14},.27)
    .from('.drink-film-sub,.drink-film-facts,.drink-film-cta',{y:27,opacity:0,stagger:.105,duration:.63},.76)
   gsap.from('.drink-film-video',{scale:1.10,duration:2,ease:'power2.out'})
   gsap.to('.drink-film-hero .hero-stage',{scale:.94,rotateX:5,rotation:2,transformOrigin:'50% 100%',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:.65}})
   for(const zone of gsap.utils.toArray<HTMLElement>('.manifest')){
    gsap.fromTo(zone.querySelectorAll<HTMLElement>('.word'),{opacity:.12},{opacity:1,stagger:.08,ease:'none',scrollTrigger:{trigger:zone,start:'top 72%',end:'center 36%',scrub:.55}})
    gsap.from(zone.querySelector<HTMLElement>('.stamp')!,{clipPath:'inset(0 48% 0 48%)',rotation:7,scrollTrigger:{trigger:zone,start:'top 66%',end:'center 40%',scrub:.5}})
   }
   const rules=root.current!.querySelector<HTMLElement>('.house-rules')!
   const ruleScenes=new Map<Element, gsap.core.Timeline>([...rules.querySelectorAll<HTMLElement>('.rule-row')].map((row,index)=>{
    const badge=row.querySelector<HTMLElement>('.rule-badge')!
    const side=index%2?-1:1
    return [row,gsap.timeline({paused:true})
     .fromTo(badge,{x:36*side,y:45,z:-135,rotationY:38*side,rotationX:-28,scale:.86,opacity:.26,clipPath:'inset(12% 15% 12% 15%)',transformPerspective:850},{x:0,y:0,z:0,rotationY:0,rotationX:0,scale:1,opacity:1,clipPath:'inset(0% 0% 0% 0%)',duration:.94,ease:'power3.out'})
     .from(badge.querySelector<HTMLElement>('span')!,{yPercent:46,opacity:.3,duration:.57,ease:'power2.out'},.17)]
   }))
   const rulesObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    const scene=ruleScenes.get(entry.target)
    if (!scene) return
    if(entry.intersectionRatio>=.46)scene.play()
    else if(!entry.isIntersecting&&entry.boundingClientRect.top>=window.innerHeight)scene.pause(0)
   }),{threshold:[0,.46]})
   ruleScenes.forEach((_,row)=>rulesObserver.observe(row))
   const outro=rules.querySelector<HTMLElement>('.rules-outro-title')!
   const iris=root.current!.querySelector<HTMLElement>('.talk-iris')!
   const irisStage=iris.querySelector<HTMLElement>('.talk-iris-stage')!
   const irisVideo=iris.querySelector<HTMLVideoElement>('video')!
   let lastRadius='',lastCenter='',lastHighlight=''
   const syncIris=()=>{
    const {top,bottom}=iris.getBoundingClientRect()
    const h=irisStage.offsetHeight
    if(!h)return
    const titleTop=outro.getBoundingClientRect().top
    const wipe=gsap.utils.clamp(0,1,(h*.87-titleTop)/(h*.42))
    const highlight=((1-wipe)*100).toFixed(1)+'%'
    if(highlight!==lastHighlight){outro.style.setProperty('--outro-unpainted',highlight);lastHighlight=highlight}
    if(top>h||bottom<0)return
    const w=irisStage.offsetWidth
    const start=Math.min(78,Math.max(49,w*.055))
    const circle=Math.max(start,Math.min(w,h)*.44)
    const end=Math.hypot(w,h)/2+4
    // Keep the preview close to the caption, but center it before enlarging.
    const approach=gsap.utils.clamp(0,1,top/(h*.55))
    const center=(50-28*approach).toFixed(2)+'%'
    const distance=Math.max(0,-top/h)
    const reveal=gsap.utils.clamp(0,1,distance/.25)
    const full=gsap.utils.clamp(0,1,(distance-.30)/.23)
    const size=start+(circle-start)*reveal+(end-circle)*full
    const radius=size.toFixed(1)+'px'
    if(radius!==lastRadius){irisStage.style.setProperty('--iris-radius',radius);lastRadius=radius}
    if(center!==lastCenter){irisStage.style.setProperty('--iris-center',center);lastCenter=center}
   }
   const irisObserver=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting&&entry.intersectionRatio>=.34&&!navigator.connection?.saveData){
     if(!irisVideo.getAttribute('src'))irisVideo.src=irisVideo.dataset.src ?? ''
     irisVideo.play().catch(()=>{})
    }else irisVideo.pause()
   },{threshold:[0,.34]})
   irisObserver.observe(irisStage)
   lenis.on('scroll',syncIris)
   ScrollTrigger.addEventListener('refresh',syncIris)
   syncIris()
   const footer=root.current!.querySelector<HTMLElement>('.think-footer')!
   const footerScene=gsap.timeline({paused:true})
    .fromTo(footer.querySelector<HTMLElement>('.think-footer-backdrop img')!,{scale:1.04,yPercent:-1.5},{scale:1.19,yPercent:4.5,duration:1,ease:'none'},0)
    .from(footer.querySelector<HTMLElement>('.think-footer-kicker')!,{y:12,opacity:.25,duration:.36,ease:'power2.out'},.06)
    .from(footer.querySelector<HTMLElement>('.think-footer-title-inner')!,{yPercent:103,rotation:3,transformOrigin:'left bottom',duration:.56,ease:'power3.out'},.16)
    .from(footer.querySelector<HTMLElement>('.think-footer-period')!,{opacity:.22,scale:.5,duration:.25,ease:'back.out(1.5)'},.5)
    .from(footer.querySelector<HTMLElement>('.think-footer-sub')!,{y:17,opacity:.24,duration:.39,ease:'power2.out'},.39)
    .from(footer.querySelectorAll<HTMLElement>('.think-footer-actions > *'),{y:14,opacity:.35,duration:.28,stagger:.055,ease:'power2.out'},.52)
   let lastFooterProgress=-1
   const syncFooter=()=>{
    const top=footer.getBoundingClientRect().top
    const h=sceneHeight()
    const end=Math.max(0,h-footer.offsetHeight)
    const progress=gsap.utils.clamp(0,1,(h*.92-top)/Math.max(1,h*.92-end))
    if(progress!==lastFooterProgress){footerScene.progress(progress,false);lastFooterProgress=progress}
   }
   lenis.on('scroll',syncFooter)
   ScrollTrigger.addEventListener('refresh',syncFooter)
   syncFooter()
   return ()=>{lenis.off('scroll',syncFooter);ScrollTrigger.removeEventListener('refresh',syncFooter);gsap.ticker.remove(frame);phone.removeEventListener('change',resizeStack);document.removeEventListener('visibilitychange',syncStack);stopStack();clipDelay?.kill();lenis.off('scroll',syncStack);ScrollTrigger.removeEventListener('refresh',syncStack);stackVideos.forEach(video=>video.pause());lenis.destroy();rulesObserver.disconnect();irisObserver.disconnect();irisVideo.pause();lenis.off('scroll',syncIris);ScrollTrigger.removeEventListener('refresh',syncIris);irisStage.style.removeProperty('--iris-radius');irisStage.style.removeProperty('--iris-center');outro.style.removeProperty('--outro-unpainted')}
  })
  mm.add('(min-width: 801px) and (prefers-reduced-motion: no-preference)',()=>{
   const track=root.current!.querySelector<HTMLElement>('.flavor-track')!
   const travel=()=>Math.max(1,track.scrollWidth-innerWidth)
   gsap.timeline({scrollTrigger:{trigger:'.flavors',start:'top top',end:()=>'+='+(travel()*1.2+innerWidth*.12),pin:true,scrub:.9,anticipatePin:1,invalidateOnRefresh:true}})
   .to('.flavors-title',{x:()=>-innerWidth*.42,opacity:0,ease:'power1.inOut',duration:.27},0)
   .to(track,{x:()=>-travel(),force3D:true,ease:'none',duration:1},0)

  })
  mm.add('(min-width: 801px) and (prefers-reduced-motion: no-preference)',()=>{
   const stableStage=root.current!.querySelector<HTMLElement>('.talk-iris-stage')!
   const rows=[...root.current!.querySelectorAll<HTMLElement>('.conversation-chapter')].map((row,i)=>{
    const frame=row.querySelector<HTMLElement>('.chapter-frame')!
    const copy=row.querySelector<HTMLElement>('.chapter-copy')!
    const direction=i%2?-1:1
    const tl=gsap.timeline({paused:true,defaults:{ease:'power2.out'}})
     .fromTo(frame,{xPercent:-4*direction,y:32,rotationY:13*direction,rotationZ:-2.4*direction,scale:.96,opacity:.68,transformPerspective:1100},{xPercent:0,y:0,rotationY:0,rotationZ:0,scale:1,opacity:1,transformPerspective:1100,duration:1},0)
     .from(frame.querySelector<HTMLElement>('img')!,{scale:1.12,yPercent:2,duration:1,ease:'power1.out'},0)
     .fromTo(copy.querySelector<HTMLElement>('.chapter-title span')!,{yPercent:67,rotationX:-18,transformPerspective:780,opacity:.55},{yPercent:0,rotationX:0,transformPerspective:780,opacity:1,duration:.76},.10)
     .from(copy.querySelectorAll<HTMLElement>('small,p'),{y:14,opacity:.58,duration:.68,stagger:.09},.13)
    return {row,tl}
   })
   const syncNight=()=>{
    const h=innerWidth<=800?stableStage.offsetHeight:innerHeight
    rows.forEach(({row,tl})=>{
     const top=row.getBoundingClientRect().top
     const finish=h*(innerWidth<=690?.39:.34)
     const progress=gsap.utils.clamp(0,1,(h*.96-top)/(h*.96-finish))
     if(Math.abs(tl.progress()-progress)>.0001)tl.progress(progress,false)
    })
   }
   window.addEventListener('scroll',syncNight,{passive:true})
   ScrollTrigger.addEventListener('refresh',syncNight)
   syncNight()
   return ()=>{window.removeEventListener('scroll',syncNight);ScrollTrigger.removeEventListener('refresh',syncNight)}
  })
  mm.add('(max-width: 800px) and (prefers-reduced-motion: no-preference)',()=>{
   gsap.utils.toArray<HTMLElement>('.conversation-chapter',root.current).forEach((row,i)=>{
    const frame=row.querySelector<HTMLElement>('.chapter-frame')!
    const copy=row.querySelector<HTMLElement>('.chapter-copy')!
    const side=i%2?-1:1
    gsap.timeline({defaults:{ease:'power2.out'},scrollTrigger:{
     trigger:row,start:'top 96%',end:'top 43%',scrub:.28,
    }})
     .from(frame,{xPercent:side*-4,y:30,rotation:side*-2.6,scale:.96,force3D:true,duration:.82},0)
     .from(frame.querySelector<HTMLElement>('img')!,{scale:1.08,yPercent:2,force3D:true,duration:.86},0)
     .from(copy.querySelector<HTMLElement>('.chapter-title span')!,{yPercent:82,force3D:true,duration:.59},.19)
     .from(copy.querySelectorAll<HTMLElement>('small,p'),{y:13,opacity:.62,duration:.49,stagger:.08},.24)
   })
  })
  mm.add('(max-width: 800px) and (prefers-reduced-motion: no-preference)',()=>{
   const section=root.current!.querySelector<HTMLElement>('.talk-format')!
   const track=section.querySelector<HTMLElement>('.flavor-track')!
   const stage=section.querySelector<HTMLElement>('.format-stage')!
   const travel=()=>Math.max(0,track.scrollWidth-section.clientWidth)
   // End at the sticky stage bottom so no empty viewport remains below the cards.
   gsap.to(track,{x:()=>-travel(),ease:'none',scrollTrigger:{
    trigger:section,start:'top top',end:()=>'+='+Math.max(1,section.offsetHeight-stage.offsetHeight),scrub:true,invalidateOnRefresh:true,
   }})
  })
  let refreshFrame = 0
  const refresh=()=>{
   cancelAnimationFrame(refreshFrame)
   refreshFrame=requestAnimationFrame(()=>{if(root.current)ScrollTrigger.refresh()})
  }
  // Event cards arrive after scroll positions have initially been measured.
  // Observe only that section to avoid refresh loops from pin spacers.
  const upcoming = root.current?.querySelector('.landing-upcoming')
  const upcomingObserver = new ResizeObserver(refresh)
  if(upcoming)upcomingObserver.observe(upcoming)
  document.fonts.ready.then(()=>{if(root.current)refresh()})
  return ()=>{
   upcomingObserver.disconnect()
   cancelAnimationFrame(refreshFrame)
   mm.revert()
  }
 },[])
 return <div className="experience" id="top" ref={root}>
 <main>
 <DrinkVideoHero/>
 <section className="manifest"><h2><Words>Clock out of work.</Words><br/><span className="stamp">Get curious.</span><br/><Words>Stay for the conversation.</Words></h2><p>One expert takes on an unexpected question. Then the floor is yours. Join us over drinks at a neighbourhood bar in Bengaluru.</p></section>
 <UpcomingEvents/>
 <section className="flavors talk-format" id="flavors" aria-labelledby="talk-format-title">
  <div className="format-stage">
  <h2 className="flavors-title" id="talk-format-title"><small>THE FORMAT</small>One night.<br/><span className="stamp">Big ideas.</span><br/>Open floor.</h2>
  <div className="flavor-track" tabIndex={0} aria-label="What to expect at a Drink n Think pub talk">
   {[
    ['One sharp speaker','A researcher, professor, or practitioner who knows the subject and can make it click.','speaker','52% 48%'],
    ['One wild question','One unexpected idea to get the whole room thinking.','question','44% 47%'],
    ['Limited seats','Come on your own or bring a friend.','room','50% 53%'],
    ['The floor is yours','After the talk, ask a question, push back, or just listen.','discussion','48% 41%'],
    ['Cold drinks','Order something you like and keep the conversation going.','drinks','52% 53%'],
   ].map(([title,body,img,position],i)=><article className="flavor talk-card" key={img} style={{'--tilt':i%2?'4.5deg':'-4.5deg','--frame':position} as CSSProperties}>
    <img className="talk-card-photo" src={'/media/talk-format/'+img+'.jpg'} alt="" width="1000" height="650" loading="lazy" decoding="async" />
    <span className="talk-card-number" aria-hidden="true">0{i+1} / 05</span>
    <div className="talk-card-copy"><h3>{title}</h3><p>{body}</p></div>
   </article>)}
  </div>
  </div>
 </section>
 <ConversationNight/>
 <Philosophy/>
 <section className="house-rules" aria-labelledby="house-rules-title">
  <svg className="house-rules-edge" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 52C130 6 178 22 252 61S390 32 473 26C565 18 611 62 693 50S828 8 909 36c62 22 83 42 133 38 78-7 73-40 165-45 93-5 145 27 233 8V0H0Z"/></svg>
  <header className="house-rules-intro">
   <p className="rules-kicker">THE DRINK N THINK HOUSE RULES</p>
   <h2 id="house-rules-title">Curiosity first.</h2>
   <p>There’s no test at the end. Just a room full of people who want to know why.</p>
  </header>
  <ul className="rule-list">
   {['No jargon.','Ask the weird thing.','Disagree kindly.','Listening counts.'].map((rule,i)=><li className="rule-row" key={rule}><div className={'rule-badge rule-badge-'+i}><span>{rule}</span></div></li>)}
  </ul>
  <div className="rules-outro">
   <p className="rules-outro-title"><span>And much more …</span><span className="rules-outro-paint" aria-hidden="true">And much more …</span></p>
   <p className="rules-outro-copy">The talk ends. The conversation doesn’t.</p>
  </div>
 </section>
 <section className="talk-iris" aria-label="A glimpse of the conversation">
  <div className="talk-iris-stage">
   <div className="talk-iris-window"><video data-src={conversationFilm} poster="/media/talk-iris/the-open-conversation.jpg" muted loop playsInline preload="none" aria-hidden="true"/></div>
   <button className="talk-iris-play" type="button" onClick={()=>open(0,conversationFilm)} aria-label="Play the conversation film">
    <svg className="talk-iris-lettering" viewBox="0 0 160 160" aria-hidden="true" focusable="false">
     <defs><path id="talk-iris-letter-path" d="M32 50a57 57 0 1 1 96 60a57 57 0 1 1-96-60"/></defs>
     <text textLength="347" lengthAdjust="spacing"><textPath href="#talk-iris-letter-path" startOffset="5">PLAY VIDEO · PLAY VIDEO · PLAY VIDEO · PLAY VIDEO · </textPath></text>
    </svg>
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M8 4.9a1 1 0 0 0-1.5.86v12.48a1 1 0 0 0 1.5.86l10-6.24a1 1 0 0 0 0-1.72z"/></svg>
   </button>
  </div>
 </section>
 <section className="clip-stack" id="watch" aria-labelledby="clip-stack-title">
  <div className="clip-stack-stage">
   <h2 className="stack-heading" id="clip-stack-title"><span>What’s</span><span>Everyone</span><span>Talking</span></h2>
   <div className="stack-deck">
    {speakingShots.map(({title,photo,poster,file},i)=><button key={file} type="button" className="stack-card" style={{zIndex:i+1}} onClick={()=>open(0,file)} aria-label={'Play film: '+title}>
     <img src={poster??('/media/open-floor/'+photo+'.jpg')} loading="lazy" decoding="async" alt=""/>
     <video className="reel-video" muted loop playsInline preload="none" data-src={file} aria-hidden="true" onPlaying={(e)=>e.currentTarget.classList.add('is-playing')}/>
     <span className="stack-card-label"><span>{title}</span><span aria-hidden="true">▶</span></span>
    </button>)}
   </div>
  </div>
 </section>
 </main>
 <footer className="think-footer" aria-labelledby="think-footer-title">
  <svg className="think-footer-edge" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 52C130 6 178 22 252 61S390 32 473 26C565 18 611 62 693 50S828 8 909 36c62 22 83 42 133 38 78-7 73-40 165-45 93-5 145 27 233 8V100H0Z"/></svg>
  <div className="think-footer-backdrop" aria-hidden="true"><img src="/media/open-floor/after-hours-mic.jpg" width="1280" height="720" alt="" loading="lazy" decoding="async"/></div>
  <div className="think-footer-stage">
   <div className="think-footer-copy">
    <p className="think-footer-kicker">Bengaluru after work</p>
    <h2 id="think-footer-title"><span className="think-footer-title-inner">Stay curious<span className="think-footer-period">.</span></span></h2>
    <p className="think-footer-sub">Good questions are better with company.</p>
    <div className="think-footer-actions">
     <a href="#flavors" aria-label="Explore the format" title="Explore the format"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></a>
     <button type="button" aria-label="Play the microphone clip" title="Play the microphone clip" onClick={()=>open(0,'/media/open-floor/after-hours-mic.mp4')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 11 7-11 7Z" fill="currentColor" stroke="none"/></svg></button>
     <a href="#top" aria-label="Back to top" title="Back to top"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5m-6 6 6-6 6 6"/></svg></a>
    </div>
   </div>
  </div>
  <div className="think-footer-base">
   <ClubLogo className="think-footer-brand"/>
   <nav aria-label="Footer navigation"><a href="#flavors">The format</a><a href="#nutrition">How the night goes</a><a href="#philosophy">Philosophy</a><a href="#watch">Watch the clips</a></nav>
   <div className="think-footer-note"><p>Weeknight pub talks in Bengaluru</p><a href="/media/clip-stack/CREDITS.txt">Visual credits</a></div>
  </div>
 </footer>
 <dialog ref={player} onClose={()=>setActive(false)} onClick={(e)=>{if(e.target===e.currentTarget)close()}}><button type="button" onClick={close} aria-label="Close film">×</button>{active&&<video src={filmSource+'#t='+clip} controls autoPlay playsInline/>}</dialog>
 </div>
}
