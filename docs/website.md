# Working on the AudioBox website

One page for the AudioBox Windows app. React on vinext (Next.js style, Cloudflare), with GSAP for
scroll and cursor motion, Lenis for smooth scrolling and Three.js for the 3D backdrop.

    npm install
    npm run dev
    npm run build

## Things you are likely to change

| What | Where |
| --- | --- |
| Version, installer size and checksum | `lib/installer.ts`. See "The installer" below. |
| Trailer | Replace the files in `public/video`: the film, the short silent loop and the poster. |
| Colours and type | The variables at the top of `app/globals.css`. |
| Words | `app/page.tsx`, and the components in `components/site`. |
| 3D scene | `components/site/scene.ts`. `WIDE` and `TALL` hold the camera for each section. |

## The installer

People download it from the site itself, at `/download/AudioBox-Setup-<version>.exe`. It is too big
for Git, so it is kept in Vercel Blob and each build copies it into the site.

1. Upload the new installer to the Blob store.
2. Put its address in the project's `INSTALLER_URL` environment variable on Vercel.
3. Update `lib/installer.ts` and push. The build stops if the file does not match the checksum.

Without `INSTALLER_URL` the button says "Coming soon". To try the button on your PC, put the
installer in `public/download`.

With "reduce motion" turned on in the system, scrolling effects stop, the 3D scene becomes a still
picture, and everything stays readable and usable.
