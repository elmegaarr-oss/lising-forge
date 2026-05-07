import { createServerClient } from "@/lib/supabase/server"
import { notFound }           from "next/navigation"
import { BookOpen, Calendar } from "lucide-react"

interface Props { params: { slug: string } }

export default async function ChangelogPage({ params }: Props) {
  const supabase = createServerClient()

  const { data: entry } = await supabase
    .from("devlog.changelog_entries")
    .select("*, repos:devlog.repos(owner, name)")
    .eq("slug", params.slug)
    .eq("status", "published")
    .single()

  if (\!entry) notFound()

  const repo = (entry as any).repos

  return (
    <main className="max-w-3xl mx-auto px-6 py-16">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-zinc-500 text-sm mb-4">
          <BookOpen size={14} />
          <span>{repo?.owner}/{repo?.name}</span>
          <span>·</span>
          <Calendar size={14} />
          <span>{new Date(entry.created_at).toLocaleDateString("en-US", { year:"numeric", month:"long", day:"numeric" })}</span>
        </div>
        <h1 className="text-3xl font-bold text-white">{entry.title}</h1>
      </div>

      <article className="prose prose-invert prose-zinc max-w-none">
        <pre className="whitespace-pre-wrap text-zinc-200 leading-relaxed font-sans text-base bg-transparent p-0 border-0">
          {entry.content}
        </pre>
      </article>

      {entry.commit_count && (
        <p className="mt-12 text-zinc-600 text-xs border-t border-zinc-800 pt-4">
          Generated from {entry.commit_count} commits
        </p>
      )}
    </main>
  )
}
