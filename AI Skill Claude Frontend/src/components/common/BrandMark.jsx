/**
 * Custom brand mark: a Claude-inspired 4-point spark inside a rounded
 * gradient tile. Pure SVG, scales to any size, no external assets.
 *
 * Usage:
 *   <BrandMark />            // default 36px tile
 *   <BrandMark size={48} />  // bigger
 *   <BrandMark variant="bare" size={24} />  // just the spark, no tile
 */
export default function BrandMark({ size = 36, variant = 'tile', className = '' }) {
  if (variant === 'bare') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        className={className}
        aria-hidden="true"
      >
        <path d="M12 2 Q13 11 22 12 Q13 13 12 22 Q11 13 2 12 Q11 11 12 2 Z" />
      </svg>
    );
  }

  const radius = Math.round(size * 0.28);
  return (
    <span
      className={`relative inline-flex items-center justify-center text-white shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background:
          'radial-gradient(120% 120% at 0% 0%, #F2A28A 0%, #D97757 45%, #B5604A 100%)',
        boxShadow:
          'inset 0 1px 0 rgba(255,255,255,0.35), inset 0 -1px 0 rgba(0,0,0,0.08), 0 6px 16px -6px rgba(217,119,87,0.55)',
      }}
      aria-hidden="true"
    >
      <svg
        width={Math.round(size * 0.55)}
        height={Math.round(size * 0.55)}
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 2 Q13 11 22 12 Q13 13 12 22 Q11 13 2 12 Q11 11 12 2 Z" />
      </svg>
    </span>
  );
}
