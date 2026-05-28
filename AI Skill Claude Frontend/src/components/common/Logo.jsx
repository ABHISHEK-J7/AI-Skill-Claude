import BrandMark from './BrandMark';

export default function Logo({ size = 'md', subtitle = 'Anthropic Training' }) {
  const tileSize = size === 'lg' ? 44 : 36;
  const titleClass = size === 'lg' ? 'text-lg' : 'text-base';
  return (
    <div className="flex items-center gap-2.5">
      <BrandMark size={tileSize} />
      <div className="leading-tight">
        <div className={`font-serif font-semibold text-claude-text ${titleClass}`}>
          AI Skill <span className="text-claude-crail">Claude</span>
        </div>
        {subtitle && (
          <div className="text-[10px] uppercase tracking-widest text-claude-subtle">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}
