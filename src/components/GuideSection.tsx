import React from 'react';

export const GuideSection: React.FC = () => {
  const steps = [
    {
      index: '01.',
      title: 'Prepare a single HTML file',
      body: 'Export or write any self-contained .html game using HTML5 Canvas, WebGL, SVG, or DOM. Inline styles and scripts work directly with zero build step.',
    },
    {
      index: '02.',
      title: 'Save directly to public/games/',
      body: 'When running locally, uploaded .html files are written straight into public/games/ and indexed in manifest.json so git commit includes every game.',
    },
    {
      index: '03.',
      title: 'Push to GitHub Pages',
      body: 'Deploy the repository as a static site on GitHub Pages. Committed games load automatically, and visitors can still drop local files in their browser.',
    },
  ];

  return (
    <section
      id="guide"
      className="max-w-7xl mx-auto px-6 py-16 md:py-20 border-t border-white/[0.08]"
    >
      <div className="max-w-xl mb-10 space-y-2">
        <h2 className="text-2xl font-display font-semibold tracking-tight text-zinc-100">
          Local File & GitHub Workflow
        </h2>
        <p className="text-sm text-zinc-400 leading-relaxed">
          Every game lives as a clean, portable .html file inside your repository.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {steps.map((step) => (
          <div key={step.index} className="space-y-2.5">
            <h3 className="text-base font-display font-semibold text-zinc-100">
              {step.index} {step.title}
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">{step.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
