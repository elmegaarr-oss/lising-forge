export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <nav className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
        <a href="/" className="font-bold text-lg tracking-tight text-white">Forzena Hub</a>
        <div className="flex items-center gap-4 text-sm">
          <a href="/marketplace" className="text-zinc-400 hover:text-white transition-colors">Marketplace</a>
          <a href="/login"       className="text-zinc-400 hover:text-white transition-colors">Sign in</a>
          <a href="/register"    className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors">Sign up</a>
        </div>
      </nav>
      {children}
    </div>
  )
}
