import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { X } from 'lucide-react';
import { EASE } from '../utils/animations';

export default function Modal({ open, onClose, title, children, footer, size = 'lg' }) {
  const backdropRef = useRef(null);
  const panelRef = useRef(null);

  useGSAP(
    () => {
      if (!open || !backdropRef.current || !panelRef.current) return;
      gsap.fromTo(
        backdropRef.current,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.2, ease: EASE.out, clearProps: 'visibility' }
      );
      gsap.fromTo(
        panelRef.current,
        { autoAlpha: 0, y: 24, scale: 0.96 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.35,
          ease: EASE.back,
          clearProps: 'transform,visibility',
        }
      );
    },
    { dependencies: [open] }
  );

  if (!open) return null;
  const widths = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 bg-claude-ink/50 backdrop-blur-sm z-40 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className={`bg-white rounded-xl w-full ${widths[size]} max-h-[90vh] overflow-y-auto shadow-claudeLg`}
      >
        <div className="px-6 py-4 border-b border-claude-border flex items-center justify-between sticky top-0 bg-white z-10">
          <h3 className="font-serif text-xl text-claude-text">{title}</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-claude-subtle hover:text-claude-text hover:bg-claude-paper transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" strokeWidth={2} />
          </button>
        </div>
        <div className="px-6 py-4">{children}</div>
        {footer && (
          <div className="px-6 py-4 border-t border-claude-border flex justify-end gap-2 bg-claude-paper rounded-b-xl sticky bottom-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
