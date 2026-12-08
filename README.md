# krzysztofkwiecien.com

The website of Krzysztof Kwiecień, a career mentor for senior leaders. It is
one static page in Polish. Visitors book a call in his Calendly calendar.

- **Live:** https://krzysztofkwiecien.com, since 8 December 2026
- **Preview:** https://krzysztofkwiecien.vercel.app, deployed from this repository
- **Design and direction:** Konstancja Tanjga. Claude, Anthropic's AI model,
  wrote the code with her in Claude Code.

The site replaced a WordPress template. It has no framework, no build step,
and no database.

## What is in the repository

| Path | What it is |
| --- | --- |
| `index.html` | The page: rotating questions in the first screen, a switch between a leader and a company, recommendations, About, questions and answers, and the booking panel |
| `polityka-prywatnosci/index.html` | The privacy policy |
| `assets/style.css` | Design tokens and styles |
| `assets/app.js` | Interactions: questions, switch, recommendations, menu, booking, and the EN button |
| `assets/img/`, `assets/fonts/` | Photographs, logo, and the Hanken Grotesk font, served from the same server |
| `brand.html` | The visual system: logo, colours with WCAG contrast, type, and key visual |
| `.htaccess` | Redirects of the old WordPress addresses, for the Apache server |
| `vercel.json` | The same redirects for the Vercel preview |
| `INSTRUKCJA-DLA-ADMINA.txt` | Upload instructions for the hosting administrator, in Polish |

## Run it locally

Open `index.html` in a browser. Nothing needs to be installed or built.

## Booking

1. The visitor chooses a topic on the page.
2. Step 2 embeds his Calendly calendar in the same panel.
3. The topic and the visitor's note reach Calendly as the answer to its
   first question (the `a1` parameter).

The site stores nothing. The event address is the constant `CALENDLY_URL`
in `assets/app.js`.

## English

The English text is not written yet. Until then, the EN button opens the
page in Google Translate. Google Translate blocks form fields, so on the
translated page the booking buttons open Calendly directly.

## Redirects

| Old address | New address | Code |
| --- | --- | --- |
| `/o-mnie/` | `/#o-mnie` | 301 |
| `/dla-twojego-biznesu/` | `/#z-czym` | 301 |
| `/kontakt/` | `/#kontakt` | 301 |
| `/blog/`, `/test-1/` to `/test-5/`, `/tag/…`, `/author/…`, and the template article | `/` | 301 |
| `/en/…` | `/` | 302, until the English version exists |

## Deploy

The live site runs on Apache hosting. To publish a change, copy the changed
files into the site's `public_html` folder. The old WordPress files are kept
on the server, outside public view, and a backup was taken before the
switch.

Every push to `main` can also be deployed to the Vercel preview.

## Still to do

- The English version, from his text.
- Calendly in the privacy policy.

## Licence

The code (HTML, CSS, and JavaScript) is under the MIT licence; see
`LICENSE`. The text, photographs, and logo belong to Krzysztof Kwiecień and
are not covered by that licence.
