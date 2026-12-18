# FloraRun — Brand colours (from the poster)

Extracted from [`florarun-2027-poster.png`](./florarun-2027-poster.png) by quantising the image
and averaging pixels of key areas (title, icons, sky…). These are a **starting point**; they'll
become Tailwind v4 `@theme` tokens in `src/styles/global.css`.

| Token (proposal)     | Hex       | Where it comes from                         |
| -------------------- | --------- | ------------------------------------------- |
| `flora-magenta`      | `#FB0568` | "FLORA" brush lettering — main brand colour |
| `flora-magenta-dark` | `#DF0A51` | Darker pink of the brush strokes / icons    |
| `flora-pink`         | `#F16483` | Blossom petals (mid tone)                   |
| `flora-rose`         | `#F39199` | Blossom petals (light)                      |
| `flora-blush`        | `#FCB7B7` | Soft petal highlights                       |
| `flora-petal`        | `#FCDFDB` | Very light petal / backgrounds              |
| `flora-ink`          | `#040405` | "RUN" lettering and slogan — text colour    |
| `flora-earth`        | `#492923` | Soil / trail                                |
| `flora-sky`          | `#8FC6F1` | Sky                                         |
| `flora-mountain`     | `#3579BD` | Mountain silhouette (blue)                  |
| `flora-slate`        | `#617592` | Distant hills                               |
| `flora-cream`        | `#FBF2EE` | Warm white background                       |
| `flora-white`        | `#F9F8FC` | Cool white background                       |

Typography hints from the poster: brush/hand-lettered display font for the logo and slogan,
clean geometric sans-serif (uppercase, wide tracking) for info blocks ("CIEZA PARAJE EL HORNO",
"5K Y 10K").

**Chosen for the website:** Big Shoulders Display (700/900, uppercase headings and numbers) and
Barlow (400/600, body). Both are self-hosted through the Astro Fonts API (see `astro.config.mjs`),
so no request goes to Google. The poster's brush lettering is not used as a webfont.

Accessibility note: `#FB0568` on white is ~3.9:1 contrast — fine for large headings/buttons with
bold text, use `flora-magenta-dark` or `flora-ink` for small body text.
