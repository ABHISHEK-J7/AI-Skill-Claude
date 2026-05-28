import { PROGRAM } from '../../data/program';

export default function Certifications() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
      <div className="text-xs uppercase tracking-widest text-claude-crail">Certifications</div>
      <h1 className="font-serif text-4xl text-claude-text mt-1">Included certification courses</h1>
      <p className="text-claude-subtle mt-2 max-w-2xl">
        Every trainee in the program earns these certifications by completing module work,
        mock tests, and practice tasks.
      </p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
        {PROGRAM.certifications.map((c, i) => (
          <div key={c.title} className="card p-6 relative overflow-hidden">
            <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-claude-crail/10" />
            <div className="w-10 h-10 rounded-lg bg-claude-crail text-white font-serif flex items-center justify-center">
              {i + 1}
            </div>
            <h3 className="font-serif text-lg text-claude-text mt-3">{c.title}</h3>
            <p className="text-sm text-claude-subtle mt-1">{c.blurb}</p>
            <div className="mt-4 inline-flex items-center gap-2 text-xs text-claude-crail">
              <span className="w-1.5 h-1.5 rounded-full bg-claude-crail" />
              Certification by Anthropic
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
