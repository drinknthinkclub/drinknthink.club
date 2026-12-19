'use client'

import {useLayoutEffect,useRef} from 'react'
import gsap from 'gsap'

const notes=[
 ['The space in between','Most weeknights tend to slip by on autopilot, somewhere between noisy evenings out and quiet hours spent looking at a screen. We started Drink n Think to build a simpler space in between—grounded in the belief that curiosity stays with us long after college, and good ideas belong in warm, unhurried rooms.'],
 ['Around the table','We’ve always felt that the best conversations happen around tables in neighborhood bars and coffeehouses, where people feel comfortable enough to listen closely and ask honest questions. So we gather in small rooms on ordinary evenings and let the usual formality fade away. We invite someone who knows a subject deeply to spend a little time unpacking an unusual question, and then we let the rest of the night open naturally into conversation.'],
 ['Come as you are','We keep things easy—no pressure to network, impress anyone, or even order alcohol. A pint, a coffee, or a quiet corner seat all fit right in. Whether you come alone or with a friend, we simply want to offer a calm way to spend a weeknight, share a curious room with others, and walk home looking at things a little differently.'],
]

export default function Philosophy(){
 const ref=useRef<HTMLElement>(null)
 useLayoutEffect(()=>{
  const section=ref.current
  if (!section) return
  const motion=gsap.matchMedia(section)
  motion.add('(prefers-reduced-motion: no-preference)',()=>{
   const heading=section.querySelector<HTMLElement>('.philosophy-heading')!
   const scene=section.querySelector<HTMLElement>('.philosophy-frame')!
   const title=gsap.from(heading.querySelector<HTMLElement>('.philosophy-title span')!,{paused:true,yPercent:86,rotation:2.4,transformOrigin:'left bottom',ease:'power2.out'})
   const frame=gsap.fromTo(scene,{clipPath:'inset(7% 5% 10% 5%)'},{paused:true,clipPath:'inset(0% 0% 0% 0%)',ease:'power1.out'})
   const photo=gsap.fromTo(scene.querySelector<HTMLElement>('img')!,{scale:1.15,yPercent:-3},{paused:true,scale:1.07,yPercent:2,ease:'none'})
   const rows=[...section.querySelectorAll<HTMLElement>('.philosophy-note')].map(note=>[note,gsap.timeline({paused:true})
    .from(note.querySelector<HTMLElement>('.philosophy-note-mark')!,{scaleX:.05,transformOrigin:'left center',duration:1,ease:'none'},0)
    .from(note.querySelector<HTMLElement>('.philosophy-note-copy')!,{y:18,opacity:.58,duration:1,ease:'power2.out'},0)] as const)
   const clamp=gsap.utils.clamp(0,1)
   const sync=()=>{
    const h=window.innerHeight
    const top=section.getBoundingClientRect().top
    const progress=(node: HTMLElement,start: number,end: number)=>clamp((h*start-node.getBoundingClientRect().top)/(h*(start-end)))
    title.progress(progress(heading,.95,.6))
    frame.progress(progress(section.querySelector<HTMLElement>('.philosophy-grid')!,.92,.38))
    photo.progress(clamp((h-top)/(h+section.offsetHeight)))
    rows.forEach(([note,animation])=>animation.progress(progress(note,.94,.64)))
   }
   window.addEventListener('scroll',sync,{passive:true})
   window.addEventListener('resize',sync)
   sync()
   return ()=>{window.removeEventListener('scroll',sync);window.removeEventListener('resize',sync)}
  })
  return ()=>motion.revert()
 },[])
 return <section className="philosophy" id="philosophy" ref={ref} aria-labelledby="philosophy-title">
  <div className="philosophy-inner">
   <header className="philosophy-heading">
    <p>Drink n Think / Why we gather</p>
    <h2 className="philosophy-title" id="philosophy-title"><span>Philosophy<b>.</b></span></h2>
   </header>
   <div className="philosophy-grid">
    <figure className="philosophy-still">
     <div className="philosophy-frame"><img src="/media/philosophy/after-hours-cafe.jpg" alt="Two people talking in a warmly lit café, seen through the window" width="1200" height="1800" loading="lazy" decoding="async"/></div>
     <figcaption><span>A seat at the table</span><span>After hours</span></figcaption>
    </figure>
    <div className="philosophy-notes">
     {notes.map(([label,copy],i)=><article className="philosophy-note" key={label}>
      <div className="philosophy-note-mark" aria-hidden="true"/>
      <div className="philosophy-note-copy"><h3><span aria-hidden="true">0{i+1} / </span>{label}</h3><p>{copy}</p></div>
     </article>)}
    </div>
   </div>
  </div>
 </section>
}
