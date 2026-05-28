import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const EASE = {
  out: 'power3.out',
  inOut: 'power2.inOut',
  expo: 'expo.out',
  back: 'back.out(1.6)',
};

/** Fade + rise in. Pass an element or array of elements. */
export function revealUp(target, opts = {}) {
  return gsap.fromTo(
    target,
    { autoAlpha: 0, y: opts.distance ?? 24 },
    { autoAlpha: 1, y: 0, duration: opts.duration ?? 0.7, ease: opts.ease || EASE.out, delay: opts.delay || 0, stagger: opts.stagger || 0 }
  );
}

/** Stagger children that match a selector inside `scope`. */
export function staggerIn(scope, selector, opts = {}) {
  const els = scope.querySelectorAll(selector);
  if (!els.length) return;
  return gsap.fromTo(
    els,
    { autoAlpha: 0, y: opts.distance ?? 18 },
    {
      autoAlpha: 1,
      y: 0,
      duration: opts.duration ?? 0.55,
      ease: opts.ease || EASE.out,
      stagger: opts.stagger ?? 0.07,
      delay: opts.delay || 0,
    }
  );
}

/** Counter from 0 to value over duration seconds. */
export function countUp(node, value, opts = {}) {
  const obj = { v: 0 };
  return gsap.to(obj, {
    v: Number(value) || 0,
    duration: opts.duration ?? 1.1,
    ease: opts.ease || EASE.out,
    onUpdate() {
      if (!node) return;
      const formatted = opts.suffix
        ? Math.round(obj.v) + opts.suffix
        : Math.round(obj.v).toLocaleString();
      node.textContent = formatted;
    },
  });
}

/** Reveal anything as it enters the viewport. */
export function scrollReveal(target, opts = {}) {
  return gsap.fromTo(
    target,
    { autoAlpha: 0, y: opts.distance ?? 30 },
    {
      autoAlpha: 1,
      y: 0,
      duration: opts.duration ?? 0.8,
      ease: opts.ease || EASE.out,
      stagger: opts.stagger || 0,
      scrollTrigger: {
        trigger: target,
        start: opts.start || 'top 85%',
        toggleActions: 'play none none reverse',
      },
    }
  );
}

/** A common page-mount tween used by PageTransition. */
export function pageEnter(node) {
  return gsap.fromTo(
    node,
    { autoAlpha: 0, y: 12 },
    { autoAlpha: 1, y: 0, duration: 0.5, ease: EASE.out }
  );
}
