"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Code2, Bot, Scale, BookOpen, Shield, ShoppingBag, LogOut } from "lucide-react"
import { createBrowserClient } from "@supabase/ssr"
import { useRouter } from "next/navigation"
import clsx from "clsx"

const nav = [
  { href: process.env.NEXT_PUBLIC_LEGACY_URL ?? "#", label: "Legacy Migration", icon: Code2, external: true },
  { href: process.env.NEXT_PUBLIC_AGENT_URL ?? "#", label: "Agent Orchestrator", icon: Bot, external: true },
  { href: "/dashboard", label: "Legal AI", icon: Scale, external: false },
  { href: process.env.NEXT_PUBLIC_DEVLOG_URL ?? "#", label: "Devlog", icon: BookOpen, external: true },
  { href: process.env.NEXT_PUBLIC_RLSCRAFT_URL ?? "#", label: "RLScraft", icon: Shield, external: true },
  { href: process.env.NEXT_PUBLIC_MARKETPLACE_URL ?? "#", label: "Marketplace", icon: ShoppingBag, external: true },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router   = useRouter()

  async function handleLogout() {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL\!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY\!
    )
    await supabase.auth.signOut()
    router.push("/login")
  }

  return (
    <aside className="w-60 min-h-screen bg-zinc-900 border-r border-zinc-800 flex flex-col">
      <div className="px-6 py-5 border-b border-zinc-800">
        <span className="text-white font-bold text-lg tracking-tight">Forzena Hub</span>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1">
        {nav.map((item) => {
          const active = \!item.external && pathname.startsWith(item.href)
          const Icon   = item.icon
          const Comp   = item.external ? "a" : Link
          return (
            <Comp
              key={item.label}
              href={item.href}
              {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={clsx(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-indigo-600 text-white"
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
              )}
            >
              <Icon size={16} />
              {item.label}
              {item.external && <span className="ml-auto text-xs text-zinc-600">↗</span>}
            </Comp>
          )
        })}
      </nav>

      <div className="p-3 border-t border-zinc-800">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </aside>
  )
}
