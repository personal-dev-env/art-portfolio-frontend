import { useEffect, useState, type FormEvent } from 'react';
import './admin.css';
import { adminSessionKey, readAdminSession, saveAdminSession, type AdminSession } from './adminSession';

type Category = { id: string; name: string };
type Artwork = { id: string; title: string; medium: string; category: string; categoryId?: string; image: string };
type Content = { categories: Category[]; artworks: Artwork[]; profile: { artistImage: string } };
const API = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '');

function ImagePicker({ file, onChange, label }: { file: File | null; onChange: (file: File | null) => void; label: string }) {
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    if (!file) { setPreview(''); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return <div className="image-picker"><label>{label}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => {
    const selected = event.target.files?.[0] || null;
    if (selected && (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type) || selected.size > 10 * 1024 * 1024)) {
      setError('Choose a JPEG, PNG, or WebP image, 10 MB or smaller.'); onChange(null); event.target.value = ''; return;
    }
    setError(''); onChange(selected);
  }}/></label>{preview && <img className="upload-preview" src={preview} alt="Selected image preview"/>}<span className="admin-hint">JPEG, PNG, or WebP · Up to 10 MB / 25 megapixels</span>{error && <p className="admin-error" role="alert">{error}</p>}</div>;
}

export default function AdminPage() {
  const [session, setSession] = useState<AdminSession | null>(() => readAdminSession(API));
  const token = session?.token || '';
  const [content, setContent] = useState<Content | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reload, setReload] = useState(0);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [artFile, setArtFile] = useState<File | null>(null);
  const [photoKey, setPhotoKey] = useState(0);
  const [artKey, setArtKey] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState('');
  useEffect(() => { document.title = 'Studio Admin · Saman Srikantha'; }, []);
  function clearSession() {
    saveAdminSession(API, null);
    setSession(null); setContent(null); setPhotoFile(null); setArtFile(null); setCategoryFilter('');
  }
  useEffect(() => {
    if (!session) return;
    const timer = window.setTimeout(() => {
      clearSession(); setError('Your session has expired. Please sign in again.');
    }, Math.max(0, session.expiresAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [session]);
  useEffect(() => {
    const synchronize = (event: StorageEvent) => {
      if (event.key !== adminSessionKey(API) && event.key !== null) return;
      setSession(readAdminSession(API)); setContent(null); setError(''); setMessage('');
      setPhotoFile(null); setArtFile(null); setCategoryFilter('');
    };
    window.addEventListener('storage', synchronize);
    return () => window.removeEventListener('storage', synchronize);
  }, []);
  async function request(path: string, options: RequestInit = {}, sessionToken = token) {
    const headers = new Headers(options.headers);
    if (sessionToken) headers.set('Authorization', `Bearer ${sessionToken}`);
    const response = await fetch(`${API}${path}`, { ...options, headers });
    if (response.status === 204) return null;
    const result = await response.json();
    if (!response.ok) {
      if (response.status === 401 && sessionToken) clearSession();
      throw new Error(result.error || 'Something went wrong. Please try again.');
    }
    return result;
  }
  async function load(sessionToken = token) {
    const result: Content = await request('/api/admin/content', {}, sessionToken);
    setContent(result);
  }
  useEffect(() => {
    if (!token) return;
    let active = true;
    setLoading(true); setError('');
    fetch(`${API}/api/admin/content`, { headers: { Authorization: `Bearer ${token}` } }).then(async response => {
      const result = await response.json();
      if (!response.ok) { if (response.status === 401 && active) clearSession(); throw new Error(result.error || 'Unable to load studio content.'); }
      if (active) setContent(result);
    }).catch(error => { if (active) setError(error instanceof Error ? error.message : 'Unable to connect.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, reload]);
  async function perform(action: () => Promise<void>) {
    setBusy(true); setError(''); setMessage('');
    try { await action(); }
    catch (error) { setError(error instanceof Error ? error.message : 'Unable to connect. Please try again.'); }
    finally { setBusy(false); }
  }
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const credentials = Object.fromEntries(new FormData(form));
    await perform(async () => {
      const result = await request('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(credentials) }, '');
      const session: AdminSession = { token: result.token, expiresAt: result.expiresAt };
      saveAdminSession(API, session);
      form.reset(); setSession(session);
    });
  }
  async function logout() {
    await perform(async () => {
      try { await request('/api/admin/logout', { method: 'POST' }); }
      finally { clearSession(); }
    });
  }
  const categoryCount = (category: Category) => content?.artworks.filter(a => a.categoryId === category.id || a.category === category.name).length || 0;
  return <div className="admin-page">
    <header className="admin-header"><a className="artist-brand" href="/">SAMAN SRIKANTHA<small>THE STUDIO · ADMIN</small></a><div><a href="/" target="_blank" rel="noreferrer">View portfolio ↗</a>{token && <button onClick={logout} disabled={busy}>Sign out</button>}</div></header>
    <main className="admin-main">
      {!token ? <section className="admin-login"><p className="eyebrow">A LITTLE SPACE BEHIND THE SCENES</p><h1>Welcome to<br/><em>your studio.</em></h1><p>Sign in to manage your artist photo and gallery.</p><form onSubmit={login}><label>Username<input name="username" autoComplete="username" defaultValue="admin" maxLength={100} required/></label><label>Password<input name="password" type="password" autoComplete="current-password" required maxLength={256}/></label><button className="button" disabled={busy}>{busy ? 'Signing in…' : 'Enter the studio'} <span>↗</span></button></form>{error && <p className="admin-error" role="alert">{error}</p>}</section> : <>
        <div className="admin-heading"><div><p className="eyebrow">YOUR WORK, BEAUTIFULLY SHARED</p><h1>The studio <em>workspace.</em></h1></div><span className="admin-session">Private admin session</span></div>
        {error && <div className="admin-error" role="alert">{error}<button disabled={busy} onClick={() => setReload(reload + 1)}>Reload content ↻</button></div>}
        {message && <p className="admin-success" role="status">{message}</p>}
        {loading && <p role="status">Opening the studio…</p>}
        {content && <fieldset className="admin-workspace" disabled={busy || loading}>
          <section className="admin-panel artist-panel" aria-labelledby="artist-panel-title"><div className="panel-heading"><span>01 / THE ARTIST</span><h2 id="artist-panel-title">A face behind the art.</h2><p>Your photo appears in the hero collage and the story section.</p></div><div className="artist-photo-editor"><div className="current-artist-photo">{content.profile.artistImage ? <img src={content.profile.artistImage} alt="Current artist portrait"/> : <div className="photo-empty"><span>＋</span>Add your portrait</div>}</div><form onSubmit={event => {
            event.preventDefault(); if (!photoFile) return;
            void perform(async () => { const form = new FormData(); form.append('image', photoFile); const result = await request('/api/admin/artist-image', { method: 'PUT', body: form }); await load(); setPhotoFile(null); setPhotoKey(photoKey + 1); setMessage(result.warning || 'Artist photo updated. Your portrait is now live on the portfolio.'); });
          }}><ImagePicker key={photoKey} file={photoFile} onChange={setPhotoFile} label="Choose an artist portrait"/><p className="admin-hint">A vertical photo works best. Your face should be near the centre.</p><div className="admin-actions"><button className="button" disabled={!photoFile || busy}>Save artist photo <span>↗</span></button>{content.profile.artistImage && <button className="danger-link" type="button" onClick={() => { if (window.confirm('Remove the artist photo from the portfolio and Cloudinary?')) void perform(async () => { await request('/api/admin/artist-image', { method: 'DELETE' }); await load(); setMessage('Artist photo removed.'); }); }}>Remove photo</button>}</div></form></div></section>

          <div className="admin-columns"><section className="admin-panel" aria-labelledby="category-panel-title"><div className="panel-heading"><span>02 / YOUR COLLECTIONS</span><h2 id="category-panel-title">Give your work a home.</h2><p>Create categories to organise your gallery. Empty categories can be deleted.</p></div><form className="category-form" onSubmit={event => {
            event.preventDefault(); const form = event.currentTarget; const name = new FormData(form).get('name');
            void perform(async () => { await request('/api/admin/categories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) }); form.reset(); await load(); setMessage('Category created. You can now upload images to it.'); });
          }}><label>Category name<input name="name" placeholder="e.g. Landscapes" required maxLength={60}/></label><button className="button">Create category <span>＋</span></button></form><ul className="admin-category-list">{content.categories.map(category => <li key={category.id}><div><strong>{category.name}</strong><span>{categoryCount(category)} {categoryCount(category) === 1 ? 'image' : 'images'}</span></div><button className="danger-link" disabled={categoryCount(category) > 0} title={categoryCount(category) ? 'Remove this category’s images first' : `Delete ${category.name}`} onClick={() => { if (window.confirm(`Delete the empty category “${category.name}”?`)) void perform(async () => { await request(`/api/admin/categories/${category.id}`, { method: 'DELETE' }); if (categoryFilter === category.id) setCategoryFilter(''); await load(); setMessage('Category deleted.'); }); }}>Delete</button></li>)}</ul>{content.categories.length === 0 && <p className="admin-hint">Start by creating your first category.</p>}</section>

          <section className="admin-panel" aria-labelledby="upload-panel-title"><div className="panel-heading"><span>03 / SHARE SOMETHING NEW</span><h2 id="upload-panel-title">From your studio to the gallery.</h2><p>Add a title, choose a category, and let your work do the talking.</p></div><form key={artKey} onSubmit={event => {
            event.preventDefault(); if (!artFile) return;
            const form = new FormData(event.currentTarget); form.set('image', artFile);
            void perform(async () => { await request('/api/admin/artworks', { method: 'POST', body: form }); await load(); setArtFile(null); setArtKey(artKey + 1); setMessage('Artwork uploaded and published to the gallery.'); });
          }}><label>Artwork title<input name="title" required maxLength={150} placeholder="e.g. A quiet afternoon"/></label><div className="admin-form-row"><label>Medium<input name="medium" required maxLength={100} placeholder="e.g. Oil on canvas"/></label><label>Category<select aria-label="Artwork category" name="categoryId" required defaultValue=""><option value="" disabled>Choose a category</option>{content.categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label></div><ImagePicker file={artFile} onChange={setArtFile} label="Artwork image"/><button className="button" disabled={!artFile || !content.categories.length || busy}>Upload &amp; publish <span>↗</span></button></form></section></div>

          <section className="admin-panel admin-gallery" aria-labelledby="manage-gallery-title"><div className="admin-gallery-heading"><div className="panel-heading"><span>04 / THE GALLERY</span><h2 id="manage-gallery-title">Your collection, at a glance.</h2></div><label>Filter by category<select value={categoryFilter} onChange={event => setCategoryFilter(event.target.value)}><option value="">All categories</option>{content.categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label></div><div className="admin-artworks">{content.artworks.filter(a => !categoryFilter || a.categoryId === categoryFilter || a.category === content.categories.find(c => c.id === categoryFilter)?.name).map(artwork => <article key={artwork.id}><img loading="lazy" src={artwork.image} alt={artwork.title}/><div><span>{artwork.category}</span><h3>{artwork.title}</h3><p>{artwork.medium}</p><button className="danger-link" onClick={() => { if (window.confirm(`Delete “${artwork.title}”? This permanently removes the gallery entry and its uploaded image from Cloudinary.`)) void perform(async () => { await request(`/api/admin/artworks/${artwork.id}`, { method: 'DELETE' }); await load(); setMessage('Artwork deleted.'); }); }}>Delete artwork</button></div></article>)}</div>{!content.artworks.some(a => !categoryFilter || a.categoryId === categoryFilter || a.category === content.categories.find(c => c.id === categoryFilter)?.name) && <p className="admin-hint">No artwork here yet. Upload your first piece above.</p>}</section>
        </fieldset>}
        {busy && <div className="admin-busy" role="status">Saving your changes…</div>}
      </>}
    </main><div className="admin-footer">SAMAN SRIKANTHA <span>Made with heart &amp; curiosity.</span></div>
  </div>;
}

