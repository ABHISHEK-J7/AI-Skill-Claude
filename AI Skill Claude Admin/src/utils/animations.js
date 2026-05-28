import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const EASE = {
  out: 'power3.out',
  inOut: 'power2.inOut',
  expo: 'expo.out',
  back: 'back.out(1.6)',
};

export function revealUp(target, opts = {}) {
  return gsap.fromTo(
    target,
    { autoAlpha: 0, y: opts.distance ?? 24 },
    { autoAlpha: 1, y: 0, duration: opts.duration ?? 0.6, ease: opts.ease || EASE.out, delay: opts.delay || 0, stagger: opts.stagger || 0 }
  );
}

export function countUp(node, value, opts = {}) {
  const obj = { v: 0 };
  return gsap.to(obj, {
    v: Number(value) || 0,
    duration: opts.duration ?? 1.1,
    ease: opts.ease || EASE.out,
    onUpdate() {
      if (!node) return;
      node.textContent = opts.suffix
        ? Math.round(obj.v) + opts.suffix
        : Math.round(obj.v).toLocaleString();
    },
  });
}

export function pageEnter(node) {
  return gsap.fromTo(
    node,
    { autoAlpha: 0, y: 12 },
    { autoAlpha: 1, y: 0, duration: 0.5, ease: EASE.out }
  );
}

export function staggerRows(scope, selector, opts = {}) {
  const els = scope.querySelectorAll(selector);
  if (!els.length) return;
  return gsap.fromTo(
    els,
    { autoAlpha: 0, y: 12 },
    { autoAlpha: 1, y: 0, duration: 0.4, ease: EASE.out, stagger: opts.stagger ?? 0.04 }
  );
}
