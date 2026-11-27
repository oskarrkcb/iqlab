import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { friendlyError } from '../lib/errors';
import { useLang } from '../i18n/LanguageContext';
import { L } from '../i18n/lang';
import Footer from '../components/Footer';

// Same rules as the database (docs/supabase-launch-hardening.sql)
const NAME_RE = /^[A-Za-z0-9ÄÖÜäöüß_\- ]+$/;
const AVATAR_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export default function Profile() {
  const { user, signOut, resetPassword } = useAuth();
  useLang(); // re-render when the language changes
  const nav = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    (async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('display_name, avatar_url, bio')
        .eq('id', user.id)
        .single();
      if (!alive) return;
      if (!error && data) {
        setDisplayName(data.display_name || '');
        setAvatarUrl(data.avatar_url || '');
        setBio(data.bio || '');
      }
      setLoading(false);
    })();
    return () => { alive = false; };
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setErr(null); setMsg(null);
    const trimmed = displayName.trim().replace(/\s+/g, ' ');
    if (trimmed.length < 3) { setErr(L('Username needs at least 3 characters.', 'Der Benutzername braucht mindestens 3 Zeichen.')); return; }
    if (trimmed.length > 24) { setErr(L('Username can have at most 24 characters.', 'Der Benutzername darf höchstens 24 Zeichen haben.')); return; }
    if (!NAME_RE.test(trimmed)) { setErr(L('Only letters, numbers, spaces, _ and - are allowed.', 'Erlaubt sind nur Buchstaben, Zahlen, Leerzeichen, _ und -.')); return; }

    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: user.id, display_name: trimmed, avatar_url: avatarUrl || null, bio: bio.trim().slice(0, 160) || null });
    setSaving(false);
    if (error) { setErr(friendlyError(error)); return; }
    setDisplayName(trimmed);
    setMsg(L('Profile saved.', 'Profil gespeichert.'));
    setTimeout(() => setMsg(null), 2200);
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const ext = AVATAR_TYPES[file.type];
    if (!ext) { setErr(L('Only JPG, PNG or WebP images are allowed.', 'Erlaubt sind nur JPG, PNG oder WebP.')); return; }
    if (file.size > 2 * 1024 * 1024) { setErr(L('The image is too large (max. 2 MB).', 'Das Bild ist zu groß, maximal 2 MB.')); return; }
    setUploading(true); setErr(null);
    const path = `${user.id}/avatar.${ext}`;
    const { error: upErr } = await supabase.storage.from('avatars').upload(path, file, { upsert: true, contentType: file.type });
    if (upErr) { setErr(friendlyError(upErr)); setUploading(false); return; }
    const { data } = supabase.storage.from('avatars').getPublicUrl(path);
    const url = data.publicUrl + `?t=${Date.now()}`;
    const { error: dbErr } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', user.id);
    setUploading(false);
    if (dbErr) { setErr(friendlyError(dbErr)); return; }
    setAvatarUrl(url);
    setMsg(L('Avatar saved.', 'Profilbild gespeichert.'));
    setTimeout(() => setMsg(null), 2200);
  };

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    setErr(null); setMsg(null);
    // resetPassword links back to /login?reset=1, which shows the "new password" form
    const { error } = await resetPassword(user.email);
    if (error) setErr(friendlyError(error));
    else setMsg(L('We sent you an email with a reset link.', 'Wir haben dir eine E-Mail mit einem Reset-Link geschickt.'));
  };

  // Deletes the whole account: avatar files, then the login account in the
  // database (profile, results and IQ tests are removed with it).
  const handleDelete = async () => {
    setSaving(true); setErr(null); setMsg(null);
    const { data: files } = await supabase.storage.from('avatars').list(user.id);
    if (files?.length) {
      await supabase.storage.from('avatars').remove(files.map(f => `${user.id}/${f.name}`));
    }
    const { error } = await supabase.rpc('delete_my_account');
    if (error) {
      setSaving(false);
      setErr(friendlyError(error));
      return;
    }
    nav('/', { replace: true });
    await signOut();
  };

  if (!user) {
    return (
      <div style={{ padding: '120px 24px', textAlign: 'center', color: 'var(--gray2)' }}>
        {L('Please ', 'Bitte zuerst ')}<Link to="/login" style={{ color: 'var(--accent)' }}>{L('sign in', 'einloggen')}</Link>{L(' first.', '.')}
      </div>
    );
  }

  const initials = (displayName || user.email || '?').slice(0, 2).toUpperCase();

  return (
    <>
      <div className="page-enter" style={{ maxWidth: 640, margin: '0 auto', padding: '120px 24px 80px' }}>
        <Link to="/dashboard" style={backLink}>← Dashboard</Link>

        <h1 style={titleStyle}>{L('Profile', 'Profil')}</h1>
        <p style={subtitleStyle}>{L('Manage your username, avatar and account settings.', 'Verwalte Benutzernamen, Profilbild und Konto.')}</p>

        {loading ? (
          <p style={{ color: 'var(--gray3)', marginTop: 40 }}>{L('Loading profile …', 'Lade Profil …')}</p>
        ) : (
          <>
            <div style={avatarWrap}>
              {avatarUrl ? (
                <img src={avatarUrl} alt="" style={avatarImg} />
              ) : (
                <div style={avatarFallback}>{initials}</div>
              )}
              <div>
                <div style={{ color: 'var(--white)', fontWeight: 700, fontSize: 18 }}>{displayName || L('Unnamed', 'Unbenannt')}</div>
                <div style={{ color: 'var(--gray3)', fontSize: 12, marginTop: 2 }}>{user.email}</div>
              </div>
            </div>

            <form onSubmit={handleSave} style={formStyle}>
              <label style={labelStyle}>
                <span>{L('Username', 'Benutzername')}</span>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={L('Your display name', 'Dein Anzeigename')}
                  maxLength={24}
                  style={inputStyle}
                  autoComplete="off"
                />
                <small style={hintStyle}>{L('3–24 characters. Visible to everyone in the leaderboard. Please don\'t use your real name.', '3–24 Zeichen. Für alle in der Rangliste sichtbar. Nimm am besten nicht deinen echten Namen.')}</small>
              </label>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--gray2)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>{L('Avatar', 'Profilbild')}</span>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                  <span style={{ ...secondaryBtn, padding: '8px 14px', fontSize: 12 }}>
                    {uploading ? L('Uploading …', 'Lädt hoch …') : L('Choose image', 'Bild auswählen')}
                  </span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarUpload} style={{ display: 'none' }} disabled={uploading} />
                </label>
                <small style={hintStyle}>{L('Max. 2 MB. JPG, PNG or WebP. Visible to everyone.', 'Max. 2 MB. JPG, PNG oder WebP. Für alle sichtbar.')}</small>
              </div>

              <label style={labelStyle}>
                <span>{L('Bio (optional, public)', 'Bio (optional, öffentlich)')}</span>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={L('A few words about you …', 'Kurz über dich …')}
                  maxLength={160}
                  rows={3}
                  style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }}
                />
              </label>

              {err && <div style={errStyle}>{err}</div>}
              {msg && <div style={okStyle}>{msg}</div>}

              <button type="submit" disabled={saving} className="btn btn-primary" style={{ marginTop: 8 }}>
                {saving ? L('Saving …', 'Speichere …') : L('Save', 'Speichern')}
              </button>
            </form>

            <hr style={hrStyle} />

            <h2 style={h2Style}>{L('Account', 'Konto')}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button type="button" onClick={handlePasswordReset} style={secondaryBtn}>
                {L('Send password reset email', 'Passwort-Reset-Mail anfordern')}
              </button>
              <button type="button" onClick={signOut} style={secondaryBtn}>
                {L('Sign out', 'Abmelden')}
              </button>
            </div>

            <hr style={hrStyle} />

            <h2 style={{ ...h2Style, color: 'var(--red, #ef4444)' }}>{L('Delete account', 'Konto löschen')}</h2>
            <p style={{ color: 'var(--gray3)', fontSize: 13, marginBottom: 12 }}>
              {L('This permanently deletes your account, profile, avatar, all game results and IQ tests. It cannot be undone.',
                 'Damit löschst du dein Konto, Profil, Profilbild, alle Spielergebnisse und IQ-Tests endgültig. Das lässt sich nicht rückgängig machen.')}
            </p>
            {!confirmDelete ? (
              <button type="button" onClick={() => setConfirmDelete(true)} style={dangerBtn}>
                {L('Delete account', 'Konto löschen')}
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={handleDelete} disabled={saving} style={dangerBtn}>
                  {saving ? L('Deleting …', 'Lösche …') : L('Yes, delete everything', 'Ja, alles löschen')}
                </button>
                <button type="button" onClick={() => setConfirmDelete(false)} style={secondaryBtn}>
                  {L('Cancel', 'Abbrechen')}
                </button>
              </div>
            )}
          </>
        )}
      </div>
      <Footer />
    </>
  );
}

const backLink = { fontSize: 12, color: 'var(--gray3)', textDecoration: 'none', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 };
const titleStyle = { fontSize: 32, fontWeight: 800, color: 'var(--white)', margin: '24px 0 8px', letterSpacing: '-0.02em' };
const subtitleStyle = { fontSize: 14, color: 'var(--gray3)', marginBottom: 36 };
const h2Style = { fontSize: 18, fontWeight: 700, color: 'var(--white)', margin: '0 0 16px', letterSpacing: '-0.01em' };
const avatarWrap = { display: 'flex', alignItems: 'center', gap: 20, marginBottom: 32 };
const avatarImg = { width: 96, height: 96, borderRadius: '50%', objectFit: 'cover', objectPosition: 'center', border: '2px solid var(--border)', flexShrink: 0 };
const avatarFallback = { width: 96, height: 96, borderRadius: '50%', background: 'var(--bg3)', border: '2px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', fontWeight: 800, fontSize: 28, fontFamily: 'var(--mono)', flexShrink: 0 };
const formStyle = { display: 'flex', flexDirection: 'column', gap: 22 };
const labelStyle = { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12, fontWeight: 600, color: 'var(--gray2)', letterSpacing: '0.05em', textTransform: 'uppercase' };
const inputStyle = { padding: '12px 14px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--white)', fontSize: 14, outline: 'none' };
const hintStyle = { color: 'var(--gray4)', fontSize: 11, fontWeight: 400, textTransform: 'none', letterSpacing: 0 };
const hrStyle = { border: 0, borderTop: '1px solid var(--border)', margin: '40px 0 28px' };
const errStyle = { color: '#ef4444', fontSize: 13, padding: '8px 12px', background: 'rgba(239,68,68,0.08)', borderRadius: 6 };
const okStyle = { color: '#10b981', fontSize: 13, padding: '8px 12px', background: 'rgba(16,185,129,0.08)', borderRadius: 6 };
const secondaryBtn = { padding: '10px 16px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--white)', fontSize: 13, fontWeight: 600, cursor: 'pointer', textAlign: 'left' };
const dangerBtn = { padding: '10px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#ef4444', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
