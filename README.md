# trajesh.com.np

Rajesh Thapa's portfolio, built with Next.js, TypeScript and Tailwind CSS.

The home page has a 3D ID card on a strap. You can drag it, throw it and turn it over, and the back has a QR code that saves the contact details. The name beside it squashes when the card swings into it and springs back afterwards. Further down, projects share a billboard made of turning slats. On the projects page, each one is a stack of layers that pulls apart as you scroll.

## Run it

```bash
npm install
npm run dev
```

## Change the content

Everything on the site comes from four files:

| File | What it holds |
| --- | --- |
| `src/content/site.ts` | Name, contact details, experience and education |
| `src/content/expertise.ts` | Areas of expertise and their logos |
| `src/content/projects.ts` | Projects and their case study pages |
| `src/content/certifications.ts` | Certificates |

Adding a project there creates its page, its sitemap entry and its structured data. It also needs a screenshot in `src/assets/projects` and a 1200 x 630 share image at `public/og/<slug>.jpg`.

When you change something meaningful, update `updated` in `site.ts`. Search engines read it from the sitemap.

## Change the CV

Edit `cv/cv.html`, open it in Chrome and print it to `public/cv.pdf` with "Save as PDF", with headers and footers turned off. Keep it to one A4 page. The site's Download CV links pick up the new file.

## Change the colours

Every colour is a variable at the top of `src/app/globals.css`, once for the light theme and once for the dark one. The ID card reads its colours from there too.

## Environment variables

Set these in `.env.local`, and in the hosting dashboard for the live site.

| Variable | Used for |
| --- | --- |
| `EMAIL`, `APP_PW` | Gmail address and app password that send contact form messages |
| `CONTACT_EMAIL` | Where those messages arrive |
| `OPENROUTER_API_KEY` | The AI chat. `OPENAI_API_KEY` also works, for older setups |

## Where the 3D lives

- `src/components/id-card/` is the ID card, drawn with [OGL](https://github.com/oframe/ogl). `physics.ts` moves the strap and card, `faces.ts` prints the two sides, `shapes.ts` builds the parts and `engine.ts` puts them together. It stops drawing when it's off screen or nobody has touched the page for a while, and holds still for visitors who prefer reduced motion.
- `src/components/id-card/stretch.ts` makes the name give way to the card. It changes the width of the font (Archivo), not the size of the letters.
- `src/components/Slats.tsx` is the turning billboard, used for projects on the home page and for certificates. `LayerStack.tsx` is the stack of layers. Both are plain CSS 3D transforms, styled in `globals.css`.
