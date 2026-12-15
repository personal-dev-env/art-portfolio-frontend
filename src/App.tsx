import { useEffect, useRef, useState, type FormEvent } from 'react';

type ClassInfo = { id: string; title: string; ages: string; description: string; schedule: string; category: string; image: string };
type Artwork = { id: string; title: string; medium: string; category: string; image: string };
type Category = { id: string; name: string };
export type Portfolio = { classes: ClassInfo[]; artworks: Artwork[]; categories: Category[]; profile: { artistImage: string } };
import { API } from './api';


export default function App({ initialPortfolio = null }: { initialPortfolio?: Portfolio | null } = {}) {
  const [data, setData] = useState<Portfolio | null>(initialPortfolio);
  const [loadError, setLoadError] = useState(false);
  const [filter, setFilter] = useState('All work');
  const [menu, setMenu] = useState(false);
  const [status, setStatus] = useState('');
  const [sending, setSending] = useState(false);
  const [selectedClass, setSelectedClass] = useState('');
  const [retry, setRetry] = useState(0);
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);
  const artworkDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!selectedArtwork) return;
    const dialog = artworkDialog.current;
    const previousOverflow = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = 'hidden';
    return () => { dialog?.close(); document.body.style.overflow = previousOverflow; };
  }, [selectedArtwork]);
  useEffect(() => {
    const controller = new AbortController();
    setLoadError(false);
    fetch(`${API}/api/portfolio`, { signal: controller.signal }).then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(setData).catch(e => { if (e.name !== 'AbortError') setLoadError(true); });
    return () => controller.abort();
  }, [retry]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setSending(true); setStatus('');
    try {
      const response = await fetch(`${API}/api/inquiries`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to send your inquiry. Please try again.');
      setStatus('Thank you! Your inquiry has been received.'); form.reset(); setSelectedClass('');
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Unable to connect. Please try again.'); }
    finally { setSending(false); }
  }
  const filters = ['All work', ...(data?.categories?.map(category => category.name) || [])];
  const artistPhoto = data?.profile?.artistImage;
  const portraitStyle = artistPhoto ? { backgroundImage: 'url(' + JSON.stringify(artistPhoto) + ')', backgroundSize: 'cover', backgroundPosition: 'center' } : undefined;
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="portfolio-header">
      <a href="#main" className="artist-brand">SAMAN SRIKANTHA<small>ARTIST &amp; ART TEACHER</small></a>
      <button className="menu-toggle" aria-label="Toggle navigation" aria-expanded={menu} aria-controls="primary-navigation" onClick={() => setMenu(!menu)}>{menu ? 'Close' : 'Menu'} ☰</button>
      <nav id="primary-navigation" className={menu ? 'open' : ''} aria-label="Main navigation" onClick={() => setMenu(false)}>
        <div className="nav-pages"><a href="#gallery">Art Gallery</a><a href="#classes">Classes</a><a href="#about">The Story</a></div>
        <div className="nav-contact"><a className="button small" href="#contact">Let’s Create <span>↗</span></a><a href="#contact">Inquire</a></div>
      </nav>
    </header>
    <main id="main">
      <section className="hero artist-hero" aria-labelledby="hero-heading">
        <div className="hero-copy">
          <p className="eyebrow"><svg className="paint-stroke" viewBox="0 0 70 16" aria-hidden="true"><path d="M2 8C9 2 38 3 65 7L47 8L67 10L39 10L56 12C30 11 8 16 2 8Z" fill="currentColor"/><path d="M12 5L61 6M19 12L57 11" stroke="currentColor" strokeWidth=".6"/></svg>A COLOUR. A WORLD OF POSSIBILITY.</p>
          <h1 id="hero-heading">Every great artist<br className="desktop-break"/> starts with a little<br className="desktop-break"/> <em>curiosity.</em></h1>
          <p className="intro">Saman Srikantha — artist and art teacher with 35 years of experience. Discover original artwork and art classes shaped by a lifetime of drawing, painting, and teaching.</p>
          <div className="hero-actions"><a className="button" href="#classes">Explore Classes <span>↗</span></a><a className="text-link" href="#gallery">View Gallery <span>→</span></a></div>
        </div>
        <div className="hero-art">
          <div className="watercolour-wash" aria-hidden="true"/>
          <div className="arched-frame"><div className="studio-collage" role="img" aria-label="Art studio collage: colourful paintbrushes, an artist at an easel, a framed landscape, and a teacher guiding a student"><div className="collage-column"><div className="collage-tile brushes-tile"/><div className="collage-tile landscape-tile"/></div><div className="collage-column"><div className="collage-tile artist-tile" style={portraitStyle}/><div className="collage-tile lesson-tile"/></div></div></div>
          <span className="vertical-label">IMAGINATION HAS NO AGE LIMIT</span>
          <div className="art-sticker"><div>made<br/>with <em>heart<br/>&amp; curiosity</em><span aria-hidden="true">♡</span></div></div>
        </div>
      </section>
      <div className="ribbon"><span>ROOM TO EXPLORE</span><b aria-hidden="true">✳</b><span>FREEDOM TO CREATE</span><b aria-hidden="true">✳</b><span>CONFIDENCE TO EXPRESS</span><b aria-hidden="true">✳</b><span>A LITTLE MORE COLOUR</span><b aria-hidden="true">✳</b></div>

      <section id="about" className="about section studio-story" aria-labelledby="story-heading">
        <div className="story-visual">
          <span className="image-side-note">A LIFE IN COLOUR, A LOVE FOR TEACHING</span>
          <div className="story-portrait" role={artistPhoto ? undefined : 'img'} aria-label={artistPhoto ? undefined : 'An artist painting at an easel in a sunlit studio'}>{artistPhoto && <img src={artistPhoto} alt="Saman Srikantha, artist and art teacher with 35 years of experience" width={450} height={550} loading="lazy"/>}</div>
          <div className="story-detail" role="img" aria-label="A framed countryside landscape painting"/>
          <span className="story-image-caption">From the studio, with a little heart.</span>
        </div>
        <div className="story-copy">
          <p className="eyebrow"><span className="section-dash"/> THE ARTIST &amp; THE TEACHER</p>
          <h2 id="story-heading">Saman Srikantha.<br/><em>A life in art.</em></h2>
          <p className="story-lead">I’m Saman Srikantha, an artist and art teacher with 35 years of teaching experience. I believe creativity belongs to everyone.</p>
          <p>I previously served as the main artist for <strong>Mihira</strong> and <strong>Budusarana</strong> newspapers. That experience in art and visual storytelling continues to shape my creative practice and the way I teach.</p>
          <p>In my classes, that same curiosity comes first. We build practical skills, explore different materials, and make space for your own way of seeing. You don’t need to know where to begin. We’ll find that first mark together.</p>
          <div className="story-signoff"><span className="artist-signature">Saman Srikantha</span><span>ARTIST. TEACHER. ALWAYS A STUDENT.</span></div>
          <a href="#contact" className="text-link">A conversation is a lovely place to start <span>↗</span></a>
        </div>
        <div className="artist-credentials" aria-label="Saman Srikantha’s experience"><div><strong>35 years</strong><span>OF ART TEACHING EXPERIENCE</span></div><div><strong>Mihira</strong><span>FORMER MAIN ARTIST · NEWSPAPER</span></div><div><strong>Budusarana</strong><span>FORMER MAIN ARTIST · NEWSPAPER</span></div></div>
        <div className="creative-process" aria-label="Our creative approach">
          <div><span className="process-number">01</span><div><h3>Learn to look.</h3><p>Find inspiration in the everyday.</p></div></div>
          <div><span className="process-number">02</span><div><h3>Make a little mess.</h3><p>Explore materials. Follow an idea.</p></div></div>
          <div><span className="process-number">03</span><div><h3>Find your voice.</h3><p>Create something that feels like you.</p></div></div>
        </div>
      </section>

      <section id="classes" className="classes section studio-classes" aria-labelledby="classes-heading">
        <div className="section-top"><div><p className="eyebrow"><span className="section-dash"/> A PLACE TO BEGIN, ROOM TO GROW</p><h2 id="classes-heading">Come as you are.<br/><em>Create something new.</em></h2></div><p>Thoughtful guidance. Your own pace.<br/>A creative space for every stage of life.</p></div>
        {loadError ? <div className="notice" role="alert"><span>We couldn’t load the studio classes.</span><button onClick={() => setRetry(retry + 1)}>Try again ↻</button></div> : !data ? <div className="class-grid loading-cards" role="status" aria-label="Loading classes">{[1, 2, 3].map(i => <div className="loading-card" key={i}><div/><span/><span/></div>)}</div> : data.classes.length === 0 ? <p className="empty-state">New classes are taking shape. <a href="#contact">Get in touch to learn more ↗</a></p> : <div className="class-grid">{data.classes.map((c, i) => <article className="class-card" key={c.id}>
          <div className="card-image"><img loading="lazy" src={c.image} alt={c.title + ' art materials'}/><span>{c.ages}</span><b className="class-number" aria-hidden="true">0{i + 1}</b></div>
          <div className="card-body"><p className="eyebrow">{c.category}</p><h3>{c.title}</h3><p>{c.description}</p><div className="class-schedule"><span aria-hidden="true">◷</span>{c.schedule}</div><a className="class-enquire" href="#contact" aria-label={`Enquire about ${c.title}`} onClick={() => setSelectedClass(c.id)}>Find out more <span>↗</span></a></div>
        </article>)}</div>}
        <div className="class-footnote"><span className="footnote-flower" aria-hidden="true">✳</span><p>Never picked up a brush? <strong>You’re in the right place.</strong></p><a href="#contact">Let’s find your class <span>↗</span></a></div>
      </section>

      <section id="gallery" className="gallery section studio-gallery" aria-labelledby="gallery-heading">
        <div className="section-top"><div><p className="eyebrow"><span className="section-dash"/> THE ART &amp; THE EXPLORATION</p><h2 id="gallery-heading">Different stories.<br/><em>The same love of art.</em></h2></div><p>A collection of colour, observation, and expression.<br/>Take a closer look. Stay a little while.</p></div>
        <div className="gallery-toolbar"><div className="filters" aria-label="Filter artworks">{filters.map(f => <button aria-pressed={filter === f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)} key={f}>{f}</button>)}</div><span className="gallery-count" aria-live="polite">{data ? `${data.artworks.filter(a => filter === 'All work' || a.category === filter).length} works to explore` : 'FROM THE STUDIO'}</span></div>
        {loadError ? <div className="notice" role="alert"><span>The gallery is temporarily unavailable.</span><button onClick={() => setRetry(retry + 1)}>Try again ↻</button></div> : !data ? <p className="empty-state" role="status">Preparing the gallery…</p> : data.artworks.filter(a => filter === 'All work' || a.category === filter).length === 0 ? <p className="empty-state">More work is on its way. Explore another collection in the meantime.</p> : <div className="gallery-grid">{data.artworks.filter(a => filter === 'All work' || a.category === filter).map((a, i) => <figure key={a.id}>
          <button className="artwork-preview" onClick={() => setSelectedArtwork(a)} aria-label={`View ${a.title}`}><img loading="lazy" src={a.image} alt={a.title}/><span className="artwork-view">Take a closer look <span>↗</span></span></button>
          <figcaption><div><span className="artwork-index">{String(i + 1).padStart(2, '0')} / {a.category}</span><h3>{a.title}</h3></div><span>{a.medium}</span></figcaption>
        </figure>)}</div>}
        <div className="gallery-footer"><span>Every piece starts with a moment of curiosity.</span><a href="#contact" className="text-link">Ask about a piece <span>↗</span></a></div>
      </section>

      <section className="quote studio-philosophy" aria-labelledby="philosophy-heading">
        <p className="eyebrow" id="philosophy-heading">A NOTE FROM THE STUDIO</p><span className="quote-mark" aria-hidden="true">“</span>
        <blockquote>It’s not about getting it perfect.<br/>It’s about discovering what happens<br/><em>when you give yourself permission to try.</em></blockquote>
        <div className="quote-attribution"><span/>Saman Srikantha<span/></div><span className="quote-flower" aria-hidden="true">✳</span>
      </section>

      <section id="contact" className="contact section studio-contact" aria-labelledby="contact-heading">
        <div className="contact-copy"><p className="eyebrow"><span className="section-dash"/> YOUR NEXT CREATIVE CHAPTER</p><h2 id="contact-heading">A little curiosity.<br/>A simple <em>hello.</em></h2><p>Whether you’re finding your first class, returning to an old passion, or drawn to a piece of art, I’d love to hear from you.</p><div className="contact-topics"><span>Class inquiries</span><span>Artwork questions</span><span>Creative conversations</span></div><div className="contact-note">Bring your curiosity.<br/>We’ll find the colour together. <span aria-hidden="true">↗</span></div><div className="contact-art" aria-hidden="true"><span/><span/><span/><span/><span/></div></div>
        <form className="inquiry-card" onSubmit={submit} aria-labelledby="inquiry-heading"><div className="form-heading"><h3 id="inquiry-heading">Let’s make a connection.</h3><span aria-hidden="true">↗</span></div><p className="form-intro">A few details, and we can take it from here.</p><div className="form-row"><label>Your name<input name="name" autoComplete="name" required maxLength={100} placeholder="Your name"/></label><label>Email address<input type="email" name="email" autoComplete="email" required maxLength={254} placeholder="you@example.com"/></label></div><label>I’m interested in<select name="classId" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}><option value="">A little of everything / general inquiry</option>{data?.classes.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></label><label>A little about you<textarea name="message" required minLength={10} maxLength={3000} rows={4} placeholder="Tell me what you’d like to explore…"/></label><button className="button" disabled={sending} type="submit">{sending ? 'Sending…' : 'Send your inquiry'} <span>↗</span></button><p className="form-status" role="status">{status}</p><span className="form-note">Just a conversation to start. No experience needed.</span></form>
      </section>
    </main>
    <footer className="studio-footer"><div className="footer-main"><div><a href="#main" className="artist-brand">SAMAN SRIKANTHA<small>ARTIST &amp; ART TEACHER</small></a><p>Original art. Shared knowledge.<br/>A little more colour in the everyday.</p></div><div className="footer-links"><span>EXPLORE THE STUDIO</span><a href="#gallery">Art Gallery ↗</a><a href="#classes">Classes ↗</a><a href="#about">The Story ↗</a></div><div className="footer-invitation"><span aria-hidden="true">✳</span><h3>There’s an artist<br/><em>in all of us.</em></h3><a href="#contact" className="text-link">Let’s find yours <span>↗</span></a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Saman Srikantha</span><span>MADE WITH HEART &amp; CURIOSITY</span><div className="footer-utilities"><a href="/admin">Studio admin</a><a href="#main">Back to top ↑</a></div></div></footer>
    <dialog ref={artworkDialog} className="artwork-dialog" aria-labelledby="artwork-dialog-title" onClose={() => setSelectedArtwork(null)} onClick={event => { if (event.target === event.currentTarget) setSelectedArtwork(null); }}>
      {selectedArtwork && <><button autoFocus className="dialog-close" aria-label="Close artwork preview" onClick={() => setSelectedArtwork(null)}>Close <span>×</span></button><img src={selectedArtwork.image} alt={selectedArtwork.title}/><div className="dialog-caption"><div><p className="eyebrow">{selectedArtwork.category}</p><h2 id="artwork-dialog-title">{selectedArtwork.title}</h2></div><span>{selectedArtwork.medium}</span></div></>}
    </dialog>
  </>;
}






