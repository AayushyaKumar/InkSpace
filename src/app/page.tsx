import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#09090f] overflow-hidden">
      {/* Animated background gradients */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-600/5 rounded-full blur-[150px]" />
      </div>

      {/* Grid pattern */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 19l7-7 3 3-7 7-3-3z" />
              <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
              <path d="M2 2l7.586 7.586" />
              <circle cx="11" cy="11" r="2" />
            </svg>
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent font-['Outfit']">
            InkSpace
          </span>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/canvas"
            className="text-white/50 hover:text-white/80 transition-colors text-sm"
          >
            Try Free
          </Link>
          <Link
            href="/canvas"
            className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl px-5 py-2.5 text-sm font-medium hover:shadow-lg hover:shadow-indigo-500/25 transition-all duration-300"
          >
            Open Canvas
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 text-center px-8 pt-20 pb-16 max-w-5xl mx-auto">
        <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-1.5 mb-8">
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
          <span className="text-indigo-400 text-xs font-medium tracking-wide">
            Now in Public Beta
          </span>
        </div>

        <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold leading-tight tracking-tight font-['Outfit']">
          <span className="bg-gradient-to-b from-white via-white to-white/30 bg-clip-text text-transparent">
            Where ideas
          </span>
          <br />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            come to life
          </span>
        </h1>

        <p className="mt-6 text-lg md:text-xl text-white/40 max-w-2xl mx-auto leading-relaxed">
          A modern infinite canvas for drawing, writing, and brainstorming.
          Create beautiful diagrams, sketches, and notes with an intuitive
          whiteboard experience.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/canvas"
            className="group relative bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-2xl px-8 py-4 text-lg font-medium hover:shadow-2xl hover:shadow-indigo-500/30 transition-all duration-500 flex items-center gap-3"
          >
            Start Drawing
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="group-hover:translate-x-1 transition-transform"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-400 to-purple-400 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500 -z-10" />
          </Link>

          <Link
            href="/canvas"
            className="text-white/50 hover:text-white/80 rounded-2xl px-8 py-4 text-lg border border-white/10 hover:border-white/20 hover:bg-white/5 transition-all duration-300"
          >
            No account needed →
          </Link>
        </div>
      </section>

      {/* Canvas Preview */}
      <section className="relative z-10 max-w-6xl mx-auto px-8 pb-20">
        <div className="relative rounded-3xl border border-white/10 bg-[#0d0d1a]/80 backdrop-blur-sm overflow-hidden shadow-2xl shadow-black/50">
          {/* Mock toolbar */}
          <div className="flex items-center gap-1.5 px-4 py-3 border-b border-white/5 bg-[#12122a]/80">
            <div className="flex gap-1.5 mr-4">
              <div className="w-3 h-3 rounded-full bg-red-500/60" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
              <div className="w-3 h-3 rounded-full bg-green-500/60" />
            </div>
            <div className="flex gap-1">
              {['Select', 'Draw', 'Shape', 'Text', 'Note'].map((tool) => (
                <div
                  key={tool}
                  className={`px-3 py-1 rounded-lg text-xs ${tool === 'Draw'
                      ? 'bg-indigo-500/20 text-indigo-400'
                      : 'text-white/30'
                    }`}
                >
                  {tool}
                </div>
              ))}
            </div>
          </div>

          {/* Mock canvas content */}
          <div className="h-[400px] md:h-[500px] relative bg-[#0d0d1a]">
            {/* Grid */}
            <div className="absolute inset-0 opacity-[0.03]"
              style={{
                backgroundImage: `linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px)`,
                backgroundSize: '30px 30px',
              }}
            />

            {/* Mock elements */}
            <svg className="absolute inset-0 w-full h-full">
              {/* Rectangle */}
              <rect x="80" y="60" width="200" height="120" rx="8" fill="none" stroke="#6366f1" strokeWidth="2" opacity="0.6" />
              <text x="130" y="125" fill="#6366f1" fontSize="14" opacity="0.6">Component</text>

              {/* Circle */}
              <ellipse cx="500" cy="120" rx="80" ry="60" fill="none" stroke="#a855f7" strokeWidth="2" opacity="0.6" />
              <text x="470" y="125" fill="#a855f7" fontSize="14" opacity="0.6">Logic</text>

              {/* Arrow */}
              <line x1="280" y1="120" x2="420" y2="120" stroke="#64748b" strokeWidth="2" opacity="0.4" markerEnd="url(#arrow)" />
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#64748b" opacity="0.4" />
                </marker>
              </defs>

              {/* Freehand path */}
              <path
                d="M 100 300 Q 150 250, 200 280 T 300 260 T 400 290 T 500 250"
                fill="none"
                stroke="#ec4899"
                strokeWidth="2"
                opacity="0.4"
                strokeLinecap="round"
              />

              {/* Diamond */}
              <polygon points="700,100 780,160 700,220 620,160" fill="none" stroke="#22c55e" strokeWidth="2" opacity="0.4" />
              <text x="670" y="165" fill="#22c55e" fontSize="14" opacity="0.4">Decision</text>
            </svg>

            {/* Sticky note */}
            <div className="absolute right-20 bottom-20 w-48 h-48 rounded-sm shadow-lg transform rotate-2 opacity-60" style={{ backgroundColor: '#fef08a' }}>
              <div className="p-3 text-[#1a1a2e] text-sm font-medium">
                💡 Quick Note
                <p className="font-normal text-xs mt-1 opacity-70">
                  Ideas for the new feature...
                </p>
              </div>
            </div>

            {/* Floating cursor */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-bounce">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="white" stroke="none" opacity="0.3">
                <path d="M5 3l14 8-6 2-2 6z" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="relative z-10 max-w-6xl mx-auto px-8 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-4 font-['Outfit']">
          Everything you need to
          <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent"> create</span>
        </h2>
        <p className="text-white/40 text-center mb-16 max-w-xl mx-auto">
          Powerful tools wrapped in a beautiful interface. Start creating in seconds.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: "✏️",
              title: "Freehand Drawing",
              desc: "Smooth, pressure-sensitive freehand drawing with customizable brush sizes and colors.",
            },
            {
              icon: "🔷",
              title: "Shapes & Lines",
              desc: "Rectangles, ellipses, diamonds, lines, and arrows with fill and border options.",
            },
            {
              icon: "📝",
              title: "Rich Text",
              desc: "Add text with custom fonts, sizes, bold, italic, and alignment controls.",
            },
            {
              icon: "📌",
              title: "Sticky Notes",
              desc: "Color-coded sticky notes for quick ideas and annotations on your canvas.",
            },
            {
              icon: "💾",
              title: "Cloud Save",
              desc: "Sign in to save your work securely. Access your drawings from anywhere.",
            },
            {
              icon: "🎨",
              title: "Rich Styling",
              desc: "Full color palette, opacity controls, stroke width, and more styling options.",
            },
          ].map((feature, i) => (
            <div
              key={i}
              className="group bg-white/[0.02] border border-white/5 rounded-2xl p-6 hover:bg-white/[0.04] hover:border-white/10 transition-all duration-500"
            >
              <div className="text-3xl mb-4">{feature.icon}</div>
              <h3 className="text-white/90 font-semibold mb-2">{feature.title}</h3>
              <p className="text-white/40 text-sm leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 max-w-4xl mx-auto px-8 py-20 text-center">
        <div className="relative bg-gradient-to-b from-indigo-500/10 to-purple-500/10 border border-white/10 rounded-3xl p-12 md:p-16 overflow-hidden">
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl" />

          <h2 className="relative text-3xl md:text-4xl font-bold mb-4 font-['Outfit']">
            Ready to start creating?
          </h2>
          <p className="relative text-white/40 mb-8 max-w-lg mx-auto">
            Jump right into the canvas. No account required — but sign in to
            save your masterpieces.
          </p>
          <Link
            href="/canvas"
            className="relative inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl px-8 py-3.5 font-medium hover:shadow-2xl hover:shadow-indigo-500/30 transition-all duration-500"
          >
            Open Canvas
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-8 px-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-white/30 text-sm">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-indigo-500/50 to-purple-500/50 flex items-center justify-center">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <path d="M12 19l7-7 3 3-7 7-3-3z" />
                <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
              </svg>
            </div>
            InkSpace
          </div>
          <p className="text-white/20 text-xs">
            Built with Next.js, TypeScript & Supabase
          </p>
        </div>
      </footer>
    </main>
  );
}
