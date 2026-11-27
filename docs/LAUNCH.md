# IQLab: Checkliste bis zum Livegang

Stand: 27.11.2026. Der Code ist vorbereitet. Diese Schritte gehen nur im
Dashboard von Vercel, Supabase und Google.

## 1. Impressum (Vercel) – bewusst zurückgestellt

Name und Adresse stehen bewusst nicht im öffentlichen GitHub-Repo. Die Seite
liest sie aus drei Umgebungsvariablen:

| Variable | Inhalt |
|---|---|
| `VITE_IMPRINT_NAME` | Vor- und Nachname |
| `VITE_IMPRINT_STREET` | Straße und Hausnummer |
| `VITE_IMPRINT_CITY` | PLZ und Ort |

Vercel > Projekt iqlab > Settings > Environment Variables, für Production
eintragen. Danach neu deployen, sonst greifen sie nicht. Fehlende Werte zeigt
die Seite rot an.

## 2. Datenbank absichern (Supabase SQL Editor) – Skript am 27.11.2026 ausgeführt

1. `docs/supabase-launch-hardening.sql` komplett ausführen.
2. Die Kontrollabfrage am Ende muss 0 Zeilen liefern.
3. Erscheint der Hinweis „Bucket-Limits bitte im Dashboard setzen“:
   Storage > avatars > Edit bucket: max. 2 MB, erlaubt `image/jpeg`,
   `image/png`, `image/webp`.
4. Danach `docs/supabase-schema-export.sql` erneut ausführen und das
   Ergebnis an Claude geben, damit `docs/supabase-schema.sql` aktuell bleibt.

## 3. Supabase-Einstellungen

- **Region prüfen:** Settings > General. Die Datenschutzerklärung sagt
  „EU, Frankfurt“. Steht dort etwas anderes, muss der Text angepasst werden.
- **Passwortlänge:** Authentication > Providers > Email > Minimum password
  length auf 8.
- **E-Mail bestätigen:** „Confirm email“ eingeschaltet lassen.
- **Eigener E-Mail-Versand (SMTP):** Ohne ihn verschickt Supabase nur an
  Teammitglieder. Zum Beispiel Brevo oder Resend unter Authentication >
  Emails > SMTP Settings eintragen. Danach den Anbieter in der
  Datenschutzerklärung unter „Dienstleister“ ergänzen lassen.
- **URLs:** Authentication > URL Configuration. Site URL = endgültige Adresse.
  Redirect URLs: `<adresse>/login` und `<adresse>/login?reset=1`.

## 4. Google-Anmeldung

Google Cloud Console > OAuth-Zustimmungsbildschirm:

- Status von „Testing“ auf „In production“ stellen. Sonst können sich nur
  eingetragene Testnutzer anmelden.
- Links zu Datenschutzerklärung (`/privacy`) und Nutzungsbedingungen
  (`/terms`) eintragen, die Domain als autorisierte Domain hinzufügen.
- Nur die Bereiche `email` und `profile` verwenden.

## 5. Mit einem Testkonto durchspielen

Registrieren, Bestätigungsmail, ein paar Spiele, Profilbild hochladen,
Benutzernamen ändern, Passwort zurücksetzen, zum Schluss Konto löschen.
Beim Löschen müssen Profil, Ergebnisse und Bild verschwinden.

## 6. Bildrechte

Für diese Bilder ist die Quelle nirgends notiert. Quelle und Lizenz hier
eintragen oder die Bilder durch eigene ersetzen:

| Datei | Quelle / Lizenz |
|---|---|
| `public/mario-hero.webp` | ? |
| `public/nasa-brain.webp` | ? |
| `public/gemini-domain.webp` | ? (vermutlich KI-generiert) |
| `public/resource-iq.webp` | ? |
| `public/og-image.png` | ? |

## 7. Freischalten – wartet noch

1. `middleware.js` löschen und pushen. Nur die Variable `SITE_PASSWORD` zu
   löschen reicht nicht: Ohne Passwort zeigt die Sperre allen eine
   Fehlerseite.
2. Bei eigener Domain: `index.html` (canonical, og:url, og:image),
   `public/sitemap.xml`, `public/robots.txt` und die Supabase-URLs anpassen.

## Gut zu wissen

- Kostenlose Supabase-Projekte pausieren nach etwa einer Woche ohne Nutzung.
  Auf dem Free-Plan gibt es keine automatischen Backups der Daten.
- Komplett schummelfrei ist die Rangliste nicht. Die Datenbank prüft
  Obergrenzen, bekannte Spiele und die Häufigkeit. Echte Sicherheit gäbe es
  nur, wenn der Server die Spiele selbst auswertet.
- Die Seite `src/pages/IQTest.jsx` ist nirgends verlinkt und damit nicht
  erreichbar.

## Stand 27.11.2026 (abends)

Erledigt:
- Datenbank-Skript ausgeführt, Bucket-Limits gesetzt (2 MB, JPG/PNG/WebP)
- Mindestlänge Passwort 8, Region angeschaut

Offen:
- Ergebnis der Export-Abfrage (`schema_sql`) und die Region an Claude geben
- E-Mail-Versand: Gmail-App-Passwort wurde von Google blockiert. Nochmal
  vom Handy im Heim-WLAN versuchen, sonst Brevo. Danach den Anbieter in die
  Datenschutzerklärung eintragen lassen.
- Google-Anmeldung auf „In production“, Testkonto, Bildrechte
- Impressum und Livegang: bewusst später

Neuer Name (weg von „IQ“):
- Gewünscht: kurz und selbstbewusst wie Apple, Nvidia, Microsoft, Chess,
  keine Fantasiewörter mit „-ia“ oder „-ivo“
- Vergeben oder heikel: Cognivo, NeuroLab, Focus, Neuron, Neurons
- Als Nächstes prüfen: „Neuron Arena“, „Neuron Club“
