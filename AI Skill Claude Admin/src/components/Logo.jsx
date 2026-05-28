import BrandMark from './BrandMark';

export default function Logo({ size = 'md', subtitle = 'Admin Console' }) {
  const tileSize = size === 'lg' ? 44 : 36;
  const titleClass = size === 'lg' ? 'text-lg' : 'text-base';
  return (
    <div className="flex items-center gap-2.5">
      <BrandMark size={tileSize} />
      <div className="leading-tight">
        <div className={`font-serif font-semibold ${titleClass}`} style={{ color: '#C9C9C3' }}>
          AI Skill <span className="text-claude-crail">Claude</span>
        </div>
        {subtitle && (
          <div className="text-[10px] uppercase tracking-widest text-claude-crail">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}
