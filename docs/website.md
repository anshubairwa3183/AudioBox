# Working on the AudioBox website

One page for the AudioBox Windows app. React on vinext (Next.js style, Cloudflare), with GSAP for
scroll and cursor motion, Lenis for smooth scrolling and Three.js for the 3D backdrop.

    npm install
    npm run dev
    npm run build

## Things you are likely to change

| What | Where |
| --- | --- |
| Download link, version, installer size | `lib/site.ts`. The button points at the GitHub release tagged `v<version>`, so publish that release before the site. While `downloadUrl` is empty it says "Coming soon". |
| Trailer | Replace the files in `public/video`: the film, the short silent loop and the poster. |
| Colours and type | The variables at the top of `app/globals.css`. |
| Words | `app/page.tsx`, and the components in `components/site`. |
| 3D scene | `components/site/scene.ts`. `WIDE` and `TALL` hold the camera for each section. |

With "reduce motion" turned on in the system, scrolling effects stop, the 3D scene becomes a still
picture, and everything stays readable and usable.
