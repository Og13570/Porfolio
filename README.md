# Portfolio

An interactive 3D portfolio built with React, three.js (react-three-fiber) and Vite.
Scrolling moves a camera through a frozen landscape in four chapters:

1. **Intro**: your name over a glowing ice monolith that turns toward the cursor.
2. **Work**: each project is a crystal shard in a ring. Scrolling turns the ring, and clicking a shard (or its title) opens the project panel.
3. **About**: your story, skills, tools and experience, under an aurora.
4. **Contact**: email and social links.

## Add your content

Edit **`src/data/portfolio.js`**. It's the only file you need to touch.

- `profile`: name, initials, role, intro, email, location, coordinates (shown in the corner readout)
- `projects`: add or remove as many as you like; the shard ring resizes itself.
  Each project's `color` tints its shard. For images, put files in `public/projects/`
  and set `image: "projects/your-file.jpg"`.
- `about`: paragraphs, skills, tools, experience
- `socials`: any links you want in the contact section

Also update the `<title>` and description in `index.html`.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build     # outputs to dist/
npm run preview   # serve the build locally
```

## Deploy (GitHub Pages)

`.github/workflows/deploy.yml` builds and publishes the site on every push to `main`.
To turn it on, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.

## Project layout

```
src/
  data/portfolio.js     your content
  App.jsx               page shell, loader, WebGL detection
  components/           HTML overlay: sections, HUD, project panel, cursor
  three/                3D scene: monolith, shards, snow, aurora, terrain, camera path
  hooks/                scroll-to-camera syncing, media queries
  store.js              shared state between the page and the 3D scene
```

Accessibility: all content is real HTML (keyboard and screen-reader friendly).
"Reduce motion" settings are respected, and browsers without WebGL get a static background.
