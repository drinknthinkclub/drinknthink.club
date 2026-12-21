import Link from 'next/link'
import type { Metadata } from 'next'

// oxlint-disable-next-line react/only-export-components
export const metadata: Metadata = { title: 'About Us | Drink N Think', description: 'Why we gather: curious people, big questions, and warm rooms in Bengaluru.' }

export default function AboutPage() {
  return <>
    <section className="public-intro"><p className="public-eyebrow">Drink N Think / Our story</p><h1>Good ideas.<br/><span>Better company.</span></h1><p className="public-lead">Curiosity doesn’t end when college does. And a good conversation shouldn’t need a formal invitation.</p></section>
    <section className="public-feature public-about"><div className="public-feature-image"><img src="/media/philosophy/after-hours-cafe.jpg" alt="A conversation in a warmly lit café, seen through the window" width="1200" height="1800"/></div><div className="public-feature-copy"><p className="public-eyebrow">Why we gather</p><h2>The space<br/>in between.</h2><p>Somewhere between a noisy evening out and another night in front of a screen, we wanted a different kind of weeknight.</p><p>Drink N Think brings curious people together in neighbourhood bars in Bengaluru. A researcher, professor, or practitioner explores one unexpected question, then opens the floor to everyone in the room.</p><p>No pressure to network, impress anyone, or know the right answer. Just a warm room, an honest question, and the time to follow it.</p><Link className="public-button" href="/events">Find your next conversation →</Link></div></section>
    <section className="public-section"><p className="public-eyebrow">Our house rules</p><h2>Come as you are.</h2><div className="public-rules">{['No jargon.', 'Ask the weird thing.', 'Disagree kindly.', 'Listening counts.'].map(rule => <p key={rule}>{rule}</p>)}</div><p className="public-lead">A pint, a coffee, or a quiet corner seat all fit right in.</p></section>
  </>
}
