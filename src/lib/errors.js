import { L } from '../i18n/lang';

// Turn Supabase / Postgres errors into short, translated messages.
// Unknown errors get a generic text so raw internals never reach the UI.
export function friendlyError(error) {
  if (!error) return '';
  const code = error.code || '';
  const msg = (error.message || '').toLowerCase();

  if (code === 'invalid_credentials' || msg.includes('invalid login credentials'))
    return L('Wrong email or password.', 'E-Mail oder Passwort ist falsch.');
  if (code === 'email_not_confirmed' || msg.includes('email not confirmed'))
    return L('Please confirm your email first. Check your inbox.', 'Bitte bestätige zuerst deine E-Mail-Adresse. Schau in dein Postfach.');
  if (code === 'user_already_exists' || code === 'email_exists' || msg.includes('already registered'))
    return L('An account with this email already exists.', 'Mit dieser E-Mail gibt es schon ein Konto.');
  if (code === 'weak_password' || msg.includes('password should be'))
    return L('This password is too weak. Use at least 8 characters.', 'Das Passwort ist zu schwach. Nimm mindestens 8 Zeichen.');
  if (code === 'same_password')
    return L('The new password must be different from the old one.', 'Das neue Passwort muss sich vom alten unterscheiden.');
  if (code.startsWith('over_') || msg.includes('rate limit') || msg.includes('too many'))
    return L('Too many attempts. Please wait a moment and try again.', 'Zu viele Versuche. Bitte warte kurz und versuch es dann noch einmal.');
  if (code === 'email_address_invalid' || msg.includes('invalid email'))
    return L('This email address is not valid.', 'Diese E-Mail-Adresse ist ungültig.');
  if (code === 'signup_disabled')
    return L('Sign-ups are closed at the moment.', 'Registrierungen sind gerade geschlossen.');
  if (code === '23505')
    return L('This username is already taken.', 'Dieser Benutzername ist schon vergeben.');
  if (code === '23514')
    return L('This value is not allowed.', 'Dieser Wert ist nicht erlaubt.');
  if (msg.includes('payload too large') || msg.includes('maximum allowed size'))
    return L('The image is too large (max. 2 MB).', 'Das Bild ist zu groß, maximal 2 MB.');
  if (msg.includes('mime type') || msg.includes('invalid_mime'))
    return L('Only JPG, PNG or WebP images are allowed.', 'Erlaubt sind nur JPG, PNG oder WebP.');
  if (msg.includes('failed to fetch') || msg.includes('network'))
    return L('No connection. Check your internet and try again.', 'Keine Verbindung. Prüf dein Internet und versuch es noch einmal.');
  return L('Something went wrong. Please try again.', 'Da ist etwas schiefgelaufen. Bitte versuch es noch einmal.');
}
