import { Inbox } from 'lucide-react';

export default function Empty({ title = 'Nothing here yet', message = '', action }) {
  return (
    <div className="card p-12 text-center">
      <Inbox className="w-12 h-12 mx-auto text-claude-subtle/40" strokeWidth={1.5} />
      <div className="font-serif text-lg text-claude-text mt-3">{title}</div>
      {message && <p className="text-sm text-claude-subtle mt-1 max-w-md mx-auto">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
