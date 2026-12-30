# Imran's portfolio

The portfolio of Mohamed Imran, software engineer. Scrolling moves a camera through five connected 3D scenes: into a laptop, a phone, the chip of a payment card and a fingerprint reader, each opening the next page. In a hurry? [Quick view](https://mohamedimran7868.github.io/quick/) has everything on one plain page.

Live at https://mohamedimran7868.github.io/, in English and Bahasa Melayu, light and dark.

## Run it

You need Node 22.22 or newer.

```sh
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Writes the finished site to `build/client` |
| `npm run preview` | Serves that build |
| `npm run typecheck` | Checks the types |
| `npm run lint` | Checks the code style |

Every push to `main` checks, builds and deploys the site with GitHub Actions.

## Change something

| To change | Edit |
| --- | --- |
| Words | `app/content/en.ts` and `app/content/ms.ts` |
| Case studies | `app/content/projects.ts`, with pictures in `app/images` listed in `app/content/pictures.ts` |
| Links and the resume | `app/lib/site.ts` |
| Colours of the pages | the top of `app/styles/base.css` |
| Colours of the 3D scenes | `app/journey/kit/looks.ts` |
| Scroll lengths and where words appear | `app/journey/plan.ts` |

The Resume buttons stay hidden until `RESUME_URL` in `app/lib/site.ts` has an address.

## How it is built

React, TypeScript and React Router, which writes every page as plain HTML so it can be read without JavaScript. The 3D scenes are built in code with three.js and load after the page. Devices without a graphics card get the same content as a plain page.

- `app/journey` is the 3D journey. `kit` has shapes, metals and light, `models` the objects, `scenes` one file for each page, and `createJourney.ts` draws them. Only the files with hooks know about React.
- `app/routes` has one file for each kind of page.
- `app/content` has every word, in both languages.
- `public/share` has the pictures shown when a link is shared. Take them again after changing a scene or a project's picture.
