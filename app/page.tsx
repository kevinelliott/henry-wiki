import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-slate-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📖</span>
            <span className="text-xl font-bold text-slate-900">Henry Wiki</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-slate-600 hover:text-slate-900 text-sm font-medium">
              Log in
            </Link>
            <Link
              href="/signup"
              className="bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-sm font-medium px-3 py-1 rounded-full mb-6">
          <span>✨</span> Simple. Fast. No bloat.
        </div>
        <h1 className="text-5xl font-bold text-slate-900 mb-6 leading-tight">
          Your team&apos;s brain,<br />organized.
        </h1>
        <p className="text-xl text-slate-500 mb-10 max-w-2xl mx-auto">
          Henry Wiki is the simple internal knowledge base your team actually uses.
          No Confluence complexity. No Notion rabbit holes. Just clean, searchable pages.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/signup"
            className="bg-indigo-600 text-white font-semibold px-8 py-3 rounded-lg hover:bg-indigo-700 transition-colors text-lg"
          >
            Start for free
          </Link>
          <Link
            href="#pricing"
            className="text-slate-600 hover:text-slate-900 font-medium px-8 py-3 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors text-lg"
          >
            See pricing
          </Link>
        </div>
        <p className="mt-4 text-sm text-slate-400">No credit card required · Free forever plan</p>
      </section>

      {/* Features */}
      <section className="bg-slate-50 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-slate-900 text-center mb-4">
            Everything your team needs. Nothing you don&apos;t.
          </h2>
          <p className="text-slate-500 text-center mb-12 max-w-xl mx-auto">
            Built for small teams who want a clean wiki without enterprise complexity.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: "🗂️",
                title: "Spaces",
                desc: "Organize knowledge by department or team. Engineering, Marketing, HR — each with their own space.",
              },
              {
                icon: "📝",
                title: "Pages",
                desc: "Write in Markdown with live preview. Nest pages for structured hierarchies. Auto-save as you type.",
              },
              {
                icon: "🔍",
                title: "Instant Search",
                desc: "Full-text search across all your pages. Find anything in seconds with highlighted snippets.",
              },
              {
                icon: "🔌",
                title: "API + MCP",
                desc: "REST API and Model Context Protocol tools so AI assistants can read and write to your wiki.",
              },
              {
                icon: "🛡️",
                title: "Secure by default",
                desc: "Your knowledge stays yours. Row-level security ensures only your team accesses your data.",
              },
              {
                icon: "⚡",
                title: "Fast & lightweight",
                desc: "No bloated editor. No slow load times. Henry Wiki is built to be quick and stay out of your way.",
              },
            ].map((f) => (
              <div key={f.title} className="bg-white rounded-xl p-6 border border-slate-200">
                <div className="text-3xl mb-4">{f.icon}</div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="py-20 max-w-6xl mx-auto px-6">
        <h2 className="text-3xl font-bold text-slate-900 text-center mb-12">
          Why Henry Wiki?
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-3 pr-6 text-slate-500 font-medium">Feature</th>
                <th className="py-3 px-6 text-indigo-700 font-bold text-center">Henry Wiki</th>
                <th className="py-3 px-6 text-slate-500 font-medium text-center">Notion</th>
                <th className="py-3 px-6 text-slate-500 font-medium text-center">Confluence</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Simple wiki-first UX", "✅", "❌ Complex", "❌ Complex"],
                ["Free plan", "✅ 1 space, 20 pages", "✅ Limited", "❌"],
                ["Pricing (team of 5)", "$9/mo", "$50/mo", "$25/mo"],
                ["API + MCP tools", "✅", "✅ (limited)", "✅"],
                ["Setup time", "2 minutes", "30+ minutes", "Hours"],
                ["Markdown editor", "✅", "❌ Blocks only", "✅"],
                ["Full-text search", "✅", "✅", "✅"],
              ].map(([feature, henry, notion, confluence]) => (
                <tr key={feature as string} className="border-b border-slate-100">
                  <td className="py-3 pr-6 text-slate-700 font-medium">{feature}</td>
                  <td className="py-3 px-6 text-center text-indigo-700 font-medium">{henry}</td>
                  <td className="py-3 px-6 text-center text-slate-500">{notion}</td>
                  <td className="py-3 px-6 text-center text-slate-500">{confluence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-slate-50 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-slate-900 text-center mb-4">Simple pricing</h2>
          <p className="text-slate-500 text-center mb-12">Start free, upgrade when you need more.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {/* Free */}
            <div className="bg-white rounded-2xl p-8 border border-slate-200">
              <h3 className="text-lg font-bold text-slate-900 mb-1">Free</h3>
              <div className="flex items-end gap-1 mb-4">
                <span className="text-4xl font-bold text-slate-900">$0</span>
                <span className="text-slate-500 mb-1">/mo</span>
              </div>
              <ul className="space-y-3 mb-8 text-sm text-slate-600">
                {["1 space", "20 pages", "Full-text search", "API access", "Markdown editor"].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className="block text-center bg-slate-900 text-white font-medium py-2.5 rounded-lg hover:bg-slate-800 transition-colors"
              >
                Get started free
              </Link>
            </div>

            {/* Pro */}
            <div className="bg-indigo-600 rounded-2xl p-8 text-white relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-400 text-white text-xs font-bold px-3 py-1 rounded-full">
                MOST POPULAR
              </div>
              <h3 className="text-lg font-bold mb-1">Pro</h3>
              <div className="flex items-end gap-1 mb-4">
                <span className="text-4xl font-bold">$9</span>
                <span className="text-indigo-200 mb-1">/mo</span>
              </div>
              <ul className="space-y-3 mb-8 text-sm text-indigo-100">
                {["5 spaces", "Unlimited pages", "Full-text search", "API + MCP access", "Priority support"].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="text-indigo-300">✓</span> {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup?plan=pro"
                className="block text-center bg-white text-indigo-600 font-semibold py-2.5 rounded-lg hover:bg-indigo-50 transition-colors"
              >
                Start Pro trial
              </Link>
            </div>

            {/* Growth */}
            <div className="bg-white rounded-2xl p-8 border border-slate-200">
              <h3 className="text-lg font-bold text-slate-900 mb-1">Growth</h3>
              <div className="flex items-end gap-1 mb-4">
                <span className="text-4xl font-bold text-slate-900">$29</span>
                <span className="text-slate-500 mb-1">/mo</span>
              </div>
              <ul className="space-y-3 mb-8 text-sm text-slate-600">
                {["Unlimited spaces", "Unlimited pages", "Guest access", "API + MCP access", "Priority support"].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="text-green-500">✓</span> {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup?plan=growth"
                className="block text-center bg-slate-900 text-white font-medium py-2.5 rounded-lg hover:bg-slate-800 transition-colors"
              >
                Start Growth trial
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 text-center max-w-6xl mx-auto px-6">
        <h2 className="text-3xl font-bold text-slate-900 mb-4">
          Ready to organize your team&apos;s knowledge?
        </h2>
        <p className="text-slate-500 mb-8">Join hundreds of teams who chose simplicity over complexity.</p>
        <Link
          href="/signup"
          className="inline-block bg-indigo-600 text-white font-semibold px-10 py-4 rounded-xl hover:bg-indigo-700 transition-colors text-lg"
        >
          Get started for free →
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-8 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-slate-400">
          <div className="flex items-center gap-2">
            <span>📖</span>
            <span className="font-medium text-slate-600">Henry Wiki</span>
            <span>© 2025</span>
          </div>
          <div className="flex gap-6">
            <Link href="/login" className="hover:text-slate-600">Login</Link>
            <Link href="/signup" className="hover:text-slate-600">Sign up</Link>
            <a href="#pricing" className="hover:text-slate-600">Pricing</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
