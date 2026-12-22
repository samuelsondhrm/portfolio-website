# Animation hooks

What each animation does in code, and where it attaches. The pages work without any of it.

## Rules

- Hidden start states come from JavaScript only. Without JavaScript every element is visible.
- Every effect cleans up after itself. On cleanup, never call `gsap.set` on a detached node: GSAP puts it back into the page to measure it, and Chrome keeps the old page in memory.
- Import GSAP with `import()` inside an effect. A static import puts it in the first bundle.

## State on `<html>`

The boot script (`components/intro/intro.ts`, inlined first in `body`) sets these before the first paint. Its own timer clears the last two if the bundle never arrives.

| Attribute | Meaning |
|---|---|
| `data-motion="on"` | Motion is allowed. CSS turns the signature section into the pinned stage. |
| `data-intro="on"`, then `"exit"` | The preloader covers the page, then leaves. |
| `data-hero="armed"` | The hero name and monogram wait for their reveal. |
| `data-hero="logo"` | Only the monogram waits. Used on a load without the preloader. |

## Shared files

| File | Use |
|---|---|
| `lib/gsap.ts` | `gsap` and `SplitText`. All devices. |
| `lib/gsap-scroll.ts` | `gsap` and `ScrollTrigger`. Wide screens and mouse users only. |
| `lib/motion.ts` | Durations, eases and media queries. CSS repeats `media.pin` and `media.shader`: change both. |
| `components/transition/navigation.ts` | Did the visitor arrive by load, link, or Back and Forward? Entrances skip after Back and Forward. |
| `components/site/SmoothScroll.tsx` | Lenis on GSAP's ticker, fine pointers only. `useLenis()` returns the instance or `null`. |

## By animation

| ID | File | Hook | Notes |
|---|---|---|---|
| A1 | `components/intro/Preloader.tsx` | `[data-preloader-mount]` | Home page only, once per session, 600 to 3000 ms. The counter moves when a task calls `finishTask()`. Scroll, tap or a key press skips it. |
| A2 | `components/hero/HeroShader.tsx`, `shader.ts` | `[data-hero-canvas]` | Grain in CSS until the shader runs, and wherever it does not. Reduced motion gets one still frame. |
| A3 | `components/monogram/reveal.ts` | `[data-monogram-reveal]`, `path[data-letter]` | Used by `HeroMotion.tsx` and `FooterReveal.tsx`. |
| A4 | `components/hero/HeroMotion.tsx` | `[data-hero-name]` | SplitText sets `aria-label` while the letters are apart, then reverts. |
| A5 | `components/signature/SignatureMotion.tsx` | `.signature`, `[data-signature-*]` | See below. |
| A6 | `components/site/Scramble.tsx` | `[data-scramble="hover"]`, `[data-scramble="view"]` | Writes only to `[data-scramble-visual]`. Each word gets a nowrap box, so lines cannot break in new places. |
| A7 | none | | Cut. |
| A8 | `components/transition/PageTransition.tsx` | `[data-page-content]` | See below. |
| A9 | `components/work/ProjectListMotion.tsx` | `[data-project-list]`, `[data-project-row]`, `[data-preview]` | The preview sits under the hovered row in the right half, so the row stays readable. |
| A10 | CSS | `[data-strip]` | No script. |

## A5: pinned moment

- The stage pins with `position: sticky` in a section `200dvh` tall. ScrollTrigger only scrubs the timeline. Its own `pin: true` would look the same, but it adds a spacer to React's DOM and jumps on a fast scroll. The page also has its final height before the first paint, so `/#work` lands in the right place.
- The image reaches full size at 86% of the scroll. The rest holds it while the scrub catches up.
- The title wipes in as an opaque label. A fade mixed its text with the image.
- `media.pin` also asks for 480px of height, which keeps phones in landscape out.
- Keyboard focus on the link moves the page to the end of the stage.

## A8: page transition

- One capture listener on `window` takes plain left clicks on internal links. Modified clicks, other targets, downloads, files and other sites pass through.
- The panel uses the Web Animations API, not View Transitions. It runs on the compositor while React renders, and it covers every browser with one code path.
- If the new page does not arrive in 2 seconds, the panel lifts and the old page stays usable.
- Back and Forward skip the panel and fade for 150 ms.

## Images on the home page

`ProjectRow` and `PinnedReveal` render `<img>` with `getImageProps()`. The files are the same as with `<Image>`, and the page saves 5 KB of JavaScript.

## JavaScript budget

Measured on `/`, production build, compressed transfer: 174 KB at 390px, 200 KB at 1440px. The framework takes about 130 KB of that.
