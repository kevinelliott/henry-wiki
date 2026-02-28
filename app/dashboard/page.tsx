export const dynamic = "force-dynamic"

import Link from "next/link"
import { createServerSupabaseClient } from "@/lib/supabase-server"
import { redirect } from "next/navigation"

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: recentPages } = await supabase
    .from("pages")
    .select("id, title, updated_at, space_id, spaces(name, icon)")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(10)

  const { data: spaces } = await supabase
    .from("spaces")
    .select("id, name, icon")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5)

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, plan")
    .eq("id", user.id)
    .single()

  const firstName = profile?.full_name?.split(" ")[0] || "there"

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Good morning, {firstName} 👋</h1>
          <p className="text-slate-500 mt-1">Here&apos;s what&apos;s happening in your wiki</p>
        </div>
        <Link
          href="/dashboard/spaces"
          className="bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          + New page
        </Link>
      </div>

      <Link
        href="/dashboard/search"
        className="flex items-center gap-3 w-full bg-white border border-slate-200 rounded-xl px-4 py-3 mb-8 text-slate-400 hover:border-indigo-300 hover:text-slate-500 transition-colors"
      >
        <span className="text-lg">🔍</span>
        <span className="text-sm">Search across all pages...</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="font-semibold text-slate-900">Recently edited</h2>
            </div>
            {recentPages && recentPages.length > 0 ? (
              <div className="divide-y divide-slate-50">
                {recentPages.map((page: any) => (
                  <Link
                    key={page.id}
                    href={`/dashboard/spaces/${page.space_id}/pages/${page.id}`}
                    className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors"
                  >
                    <span className="text-lg shrink-0">{(page.spaces as any)?.icon || "📄"}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-900 truncate">{page.title}</div>
                      <div className="text-xs text-slate-400">
                        {(page.spaces as any)?.name} · {new Date(page.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </div>
                    </div>
                    <span className="text-slate-300 text-sm shrink-0">→</span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="py-16 text-center">
                <div className="text-4xl mb-3">📝</div>
                <h3 className="text-slate-700 font-medium mb-1">No pages yet</h3>
                <p className="text-slate-400 text-sm mb-4">Create your first space and start writing</p>
                <Link
                  href="/dashboard/spaces"
                  className="inline-block bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Create a space
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Spaces</h2>
              <Link href="/dashboard/spaces" className="text-xs text-indigo-600 hover:underline">View all</Link>
            </div>
            {spaces && spaces.length > 0 ? (
              <div className="divide-y divide-slate-50">
                {spaces.map((space: any) => (
                  <Link
                    key={space.id}
                    href={`/dashboard/spaces/${space.id}`}
                    className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors"
                  >
                    <span className="text-lg">{space.icon}</span>
                    <span className="text-sm text-slate-700 font-medium">{space.name}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="px-5 py-6 text-center">
                <p className="text-sm text-slate-400 mb-3">No spaces yet</p>
                <Link href="/dashboard/spaces" className="text-sm text-indigo-600 hover:underline">Create first space →</Link>
              </div>
            )}
          </div>
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-5 py-4">
            <div className="text-sm font-semibold text-indigo-900 capitalize mb-2">{profile?.plan || "free"} plan</div>
            {profile?.plan === "free" && (
              <>
                <p className="text-xs text-indigo-700 mb-3">Upgrade to Pro for 5 spaces and unlimited pages.</p>
                <Link href="/dashboard/settings" className="text-xs font-semibold text-indigo-600 hover:underline">Upgrade to Pro →</Link>
              </>
            )}
            {profile?.plan !== "free" && (
              <p className="text-xs text-indigo-700">You&apos;re on the {profile?.plan} plan.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
