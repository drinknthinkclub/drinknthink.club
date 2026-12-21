import type { Metadata } from 'next'

// oxlint-disable-next-line react/only-export-components
export const metadata: Metadata = { title: 'Contact Us | Drink N Think', description: 'Get in touch with Drink N Think about events, speaking, or hosting a conversation.' }

export default function ContactPage() {
  return <>
    <section className="public-intro"><p className="public-eyebrow">The conversation starts with hello / Contact Us</p><h1>Something<br/><span>on your mind?</span></h1><p className="public-lead">A question about a night, an idea for a talk, or a place we should gather. We’d love to hear it.</p></section>
    <section className="public-contact" aria-labelledby="contact-email"><div className="public-contact-main"><p className="public-eyebrow">Say hello</p><h2 id="contact-email">Let’s talk.</h2><a className="public-email" href="mailto:connect@drinknthink.club">connect@drinknthink.club ↗</a><p>Email us directly using the link above. It opens your email app so you can write to the team.</p><a className="public-text-link" href="https://www.instagram.com/drinknthink.club" target="_blank" rel="noopener noreferrer">Find us on Instagram ↗</a></div><div className="public-contact-topics">{[
      ['Coming to a talk?', 'Ask about upcoming events, tickets, or what to expect.', 'Event enquiry'],
      ['Have an idea?', 'Suggest a subject, nominate a speaker, or tell us what you’re curious about.', 'Talk idea'],
      ['Have a room?', 'Get in touch about hosting a Drink N Think evening at your venue.', 'Hosting enquiry'],
    ].map(([title, copy, subject]) => <article key={title}><h3>{title}</h3><p>{copy}</p><a className="public-text-link" href={`mailto:connect@drinknthink.club?subject=${encodeURIComponent(subject)}`}>Start a conversation →</a></article>)}</div></section>
  </>
}
