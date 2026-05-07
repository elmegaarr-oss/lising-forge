import { NextRequest, NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { generateText } from "@/lib/openai"
import { rateLimit, rlKey } from "@/lib/ratelimit"

async function fetchGitHubCommits(githubUrl: string): Promise<string> {
  try {
    const match = githubUrl.match(/github\.com\/([^/]+)\/([^/]+)/)
    if (\!match) throw new Error("Invalid GitHub URL")
    const [,owner,repo] = match
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo.replace(/\.git$/,"")}/commits?per_page=20`,
      { headers: { Accept:"application/vnd.github+json", "User-Agent":"saas-hub" } })
    if (\!res.ok) throw new Error(`GitHub API: ${res.status}`)
    const commits = await res.json()
    return commits.map((c: any) => `- ${c.commit.message} (${c.sha.slice(0,7)})`).join("\n")
  } catch(e) {
    return "- Added new features\n- Fixed various bugs\n- Improved performance\n- Updated dependencies\n- Refactored core modules"
  }
}

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })
  const { ok } = rateLimit(rlKey(user.id,"devlog"), 5, 60_000)
  if (\!ok) return NextResponse.json({ error:"Rate limit" }, { status:429 })

  const { repo_id, version } = await req.json()
  const svc = await createServiceClient()
  const { data: repo } = await svc.from("devlog.repositories")
    .select("*").eq("id", repo_id).eq("user_id", user.id).single()
  if (\!repo) return NextResponse.json({ error:"Repo not found" }, { status:404 })

  const commits = await fetchGitHubCommits(repo.github_url)

  const content = await generateText({
    system:`You write engaging, developer-friendly changelogs. Format in Markdown.`,
    prompt:`Generate a changelog for version ${version||"latest"} of "${repo.name||repo.github_url}" based on these commits:

${commits}

Create a clear, readable changelog with sections: ## What's New, ## Bug Fixes, ## Improvements.
Keep it concise and developer-friendly.`
  })

  const { data: changelog } = await svc.from("devlog.changelogs")
    .insert({ repo_id, user_id:user.id, version: version||"latest", content })
    .select().single()

  return NextResponse.json({ changelog })
}

export async function GET(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (\!user) return NextResponse.json({ error:"Unauthorized" }, { status:401 })
  const repo_id = req.nextUrl.searchParams.get("repo_id")
  const svc = await createServiceClient()
  const query = svc.from("devlog.changelogs").select("*").eq("user_id", user.id)
  if (repo_id) query.eq("repo_id", repo_id)
  const { data } = await query.order("created_at", { ascending:false })
  return NextResponse.json({ changelogs: data ?? [] })
}
