import { Check } from 'lucide-react';
import { PROGRAM } from '../../data/program';

export default function About() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
      <div className="text-xs uppercase tracking-widest text-claude-crail">About the program</div>
      <h1 className="font-serif text-4xl text-claude-text mt-1">{PROGRAM.name}</h1>
      <p className="text-lg text-claude-subtle mt-2">{PROGRAM.subtitle}</p>

      <div className="grid md:grid-cols-2 gap-6 mt-10">
        <div className="card p-6">
          <h2 className="font-serif text-xl text-claude-text">Who it's for</h2>
          <p className="text-sm text-claude-subtle mt-2">
            B.Tech students entering the industry who want hands-on practice with
            Claude, the Anthropic API, MCP, and agentic workflows.
          </p>
        </div>
        <div className="card p-6">
          <h2 className="font-serif text-xl text-claude-text">What you'll build</h2>
          <p className="text-sm text-claude-subtle mt-2">
            Real applications using AI-assisted code generation, integrations with
            the Anthropic API, and small MCP-based projects — culminating in a
            capstone presentation.
          </p>
        </div>
      </div>

      <h2 className="font-serif text-2xl text-claude-text mt-12">Prerequisites</h2>
      <ul className="grid sm:grid-cols-2 gap-2 mt-4">
        {PROGRAM.prerequisites.map((p) => (
          <li key={p} className="flex items-start gap-3 p-3 rounded-md border border-claude-border bg-white">
            <span className="w-6 h-6 rounded-full bg-claude-crail/10 text-claude-crail flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
            </span>
            <span className="text-sm">{p}</span>
          </li>
        ))}
      </ul>

      <h2 className="font-serif text-2xl text-claude-text mt-12">Program flow</h2>
      <ol className="space-y-3 mt-4">
        {[
          'Foundations: Learn Claude, prompt engineering, and AI basics.',
          'Agentic orchestration: Build with Claude Code, agents, and skills.',
          'Vibe coding: Prototype rapidly with AI-assisted generation.',
          'API + MCP: Integrate Claude into real systems.',
          'Capstone: Plan, build, and present a real AI project.',
        ].map((step, i) => (
          <li key={step} className="flex items-start gap-4 p-4 rounded-lg bg-white border border-claude-border">
            <div className="w-8 h-8 rounded-full bg-claude-crail text-white font-semibold flex items-center justify-center shrink-0">{i + 1}</div>
            <div className="text-sm text-claude-text">{step}</div>
          </li>
        ))}
      </ol>
    </div>
  );
}
