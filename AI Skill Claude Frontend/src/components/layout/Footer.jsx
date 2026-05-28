export default function Footer() {
  return (
    <footer className="border-t border-claude-border bg-claude-paper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid md:grid-cols-3 gap-6">
        <div>
          <div className="font-serif text-lg text-claude-text">AI Skill Claude</div>
          <p className="text-sm text-claude-subtle mt-2 max-w-sm">
            The AI Ready Engineer Program — a hands-on Claude + Anthropic training plan for B.Tech students.
          </p>
        </div>
        <div>
          <div className="text-sm font-semibold text-claude-text mb-2">Program</div>
          <ul className="text-sm text-claude-subtle space-y-1">
            <li>Claude Fundamentals</li>
            <li>AI Task Orchestration</li>
            <li>Vibe Coding</li>
            <li>API Integration & MCP</li>
            <li>Real-world AI Projects</li>
          </ul>
        </div>
        <div>
          <div className="text-sm font-semibold text-claude-text mb-2">Tooling</div>
          <ul className="text-sm text-claude-subtle space-y-1">
            <li>Claude · Claude Code</li>
            <li>VS Code · GitHub</li>
            <li>Anthropic API · MCP</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-claude-border py-4 text-center text-xs text-claude-subtle">
        © {new Date().getFullYear()} AI Skill Claude — built on the Claude + Anthropic AI training plan.
      </div>
    </footer>
  );
}
