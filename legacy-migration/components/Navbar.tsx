"use client"
import { User } from "lucide-react"

interface NavbarProps {
  title: string
  email?: string
}

export default function Navbar({ title, email }: NavbarProps) {
  return (
    <header className="h-14 border-b border-zinc-800 bg-zinc-900 flex items-center justify-between px-6">
      <h1 className="text-white font-semibold">{title}</h1>
      {email && (
        <div className="flex items-center gap-2 text-zinc-400 text-sm">
          <User size={14} />
          <span>{email}</span>
        </div>
      )}
    </header>
  )
}
