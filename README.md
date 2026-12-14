# White Koller

White Koller — a single-page service website with a dark photo hero, serif headings, scroll animations, a contact form that saves enquiries privately, and a floating WhatsApp quick-call button.

**Live app**: https://white-koller-quiet-grid.lovable.app

## What's inside

- One landing page (`src/routes/index.tsx`) with hash-anchor sections
- Scroll reveal animations (`src/components/site/Reveal.tsx`) that respect `prefers-reduced-motion`
- Contact form submissions saved privately to the backend (`src/lib/contact.ts`, `src/lib/contact.functions.ts`)
- Floating WhatsApp quick-call link to +91 96670 43123

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b4c5e7aa-cb81-469a-83e3-6751b2d0abd5).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
