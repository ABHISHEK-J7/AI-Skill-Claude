import { useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { EASE } from '../../utils/animations';

export default function PageTransition({ children }) {
  const ref = useRef(null);
  const loc = useLocation();
  useGSAP(
    () => {
      if (!ref.current) return;
      gsap.fromTo(
        ref.current,
        { autoAlpha: 0, y: 12 },
        { autoAlpha: 1, y: 0, duration: 0.5, ease: EASE.out, clearProps: 'transform,visibility' }
      );
    },
    { dependencies: [loc.pathname] }
  );
  return <div ref={ref}>{children}</div>;
}
