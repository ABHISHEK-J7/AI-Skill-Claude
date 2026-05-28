export default function Loader({ label = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center py-12 gap-3 text-claude-subtle">
      <div className="w-5 h-5 rounded-full border-2 border-claude-crail border-t-transparent animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
