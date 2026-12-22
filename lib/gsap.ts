import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";

// Module scope runs once per page load, so strict mode's double effects cannot
// register a plugin twice. Load this with import(), so it stays out of the
// first bundle. ScrollTrigger lives in lib/gsap-scroll.ts: phones never need it.
if (typeof window !== "undefined") {
  gsap.registerPlugin(SplitText);
}

export { gsap, SplitText };
