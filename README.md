# Imran's portfolio

My portfolio is a small 3D room you can walk around. Tap the lamp for night, pick a project off the shelf, kick the ball, or take three penalties against the robot. In a hurry? [Quick view](https://mohamedimran7868.github.io/quick/) has everything on one plain page.

Live at https://mohamedimran7868.github.io/, in English and Bahasa Melayu.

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
| Projects | `app/content/projects.ts`, with pictures in `app/images` |
| Skills | `app/content/skills.ts` |
| Links and the resume | `app/lib/site.ts` |
| Colours and fonts | the top of `app/styles/base.css` |

The Resume buttons stay hidden until `RESUME_URL` in `app/lib/site.ts` has an address.

## How it is built

React, TypeScript and React Router, which writes every page as plain HTML so it can be read without JavaScript. The room is modelled and lit in Blender and drawn with three.js. It loads after the page, and a still picture takes its place on devices that can't show 3D.

- `app/room` is the room itself and knows nothing about React.
- `app/stage` puts the room behind the page and handles touch.
- `app/home` has the six places on the home page.
- `app/routes` has one file for each kind of page.
- `public/still` has the still pictures, and `public/share` the ones shown when a link is shared. Take both again after changing the room, its cameras or a project's picture.
