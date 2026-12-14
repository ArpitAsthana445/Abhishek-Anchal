# Wedding & Reception Invitation

A clean, light-toned static HTML, CSS, and vanilla JavaScript wedding invitation built for effortless GitHub Pages hosting, background wedding music, and comfortable mobile reading via WhatsApp.

## Project Structure

- `index.html` — Page structure, subtle photo-backdrop opening screen, `<audio>` player, and WhatsApp / Open Graph metadata
- `styles.css` — Warm ivory & champagne cream palette, responsive mobile-first layout, and venue/photo modals
- `config.js` — **Single editable file** containing couple names, song path, dates, Wedding & Reception details, family hosts, and photos
- `script.js` — Opening screen unlock & `Mangal Rang` music fade-in/toggle, live countdown, `.ics` & Google Calendar export, venue directions modal, photo lightbox, URL guest personalization, and link sharing
- `asset/web/` — Lightweight, cropped images sized for fast loading over mobile data (plus `og-share.jpg` at `1200×630` for WhatsApp previews)
- `asset/song/` — Background wedding music (`Mangal Rang(KoshalWorld.Com).mp3`)

## Replacing Test Data With Your Real Details

1. **Edit `config.js`**:
   - Update `audio.src` and `audio.title` if you swap the background song.
   - Update `couple` and `gate` details.
   - Update `countdown.targetIso` (keep the `+05:30` IST timezone offset or adjust to your timezone).
   - Update both entries in `celebrations` (`The Wedding` and `The Reception`): dates, schedules, venues, Google Maps links, landmarks, and dress codes.
   - Update `families` (`hosts` and note).
2. **Update Static Meta Tags in `index.html`**:
   - WhatsApp link previews do not run JavaScript, so update `<title>`, `<meta name="description">`, and the `og:*` / `twitter:*` tags in `index.html` to match your real names and dates.

## Deploying to GitHub Pages & WhatsApp Link Previews

1. Push this folder to a GitHub repository and enable **Settings → Pages → Deploy from a branch** (`main` / `/ (root)`).
2. Once live (for example, `https://username.github.io/wedding-invitation/`), update `og:image`, `twitter:image`, and `og:url` in `index.html` to use the full `https://` URL of `asset/web/og-share.jpg` so WhatsApp renders the rich preview thumbnail reliably.

## Sending Personalized WhatsApp Links

Append `?guest=` to your invitation link to greet each family on the opening screen and hero eyebrow:

```text
https://username.github.io/wedding-invitation/?guest=Sharma%20Family
```
