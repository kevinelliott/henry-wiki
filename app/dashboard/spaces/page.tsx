export const dynamic = "force-dynamic"

import { createServerSupabaseClient } from "@/lib/supabase-server"
import Link from "next/link"
import SpaceCreateForm from "./SpaceCreateForm"

export default async function SpacesPage() {
  const supabase = await createServerSupabaseClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return (
      <div className="p-8 text-slate-500">Not authenticated.</div>
    )
  }

  const { data: spaces, error } = await supabase
    .from("spaces")
    .select(`
      id,
      name,
      description,
      icon,
      created_at,
      pages(count)
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  const spacesWithCount = (spaces || []).map((s: any) => ({
    ...s,
    page_count: s.pages?.[0]?.count ?? 0,
  }))

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Spaces</h1>
          <p className="text-slate-500 mt-1">
            Organize your wiki into spaces for different teams and topics.
          </p>
        </div>
      </div>

      <SpaceCreateForm />

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          Failed to load spaces: {error.message}
        </div>
      )}

      {spacesWithCount.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center text-center py-16 border-2 border-dashed border-slate-200 rounded-xl">
          <div className="text-5xl mb-4">📁</div>
          <h2 className="text-xl font-semibold text-slate-700 mb-2">
            No spaces yet
          </h2>
          <p className="text-slate-500 max-w-sm mb-6">
            Spaces help you organize your wiki by team, department, or project.
            Create your first space to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {spacesWithCount.map((space: any) => (
            <Link
              key={space.id}
              href={`/dashboard/spaces/${space.id}`}
              className="block p-5 bg-white border border-slate-200 rounded-xl hover:border-indigo-300 hover:shadow-md transition-all group"
            >
              <div className="flex items-start gap-3">
                <span className="text-3xl">{space.icon || "📁"}</span>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600 truncate">
                    {space.name}
                  </h3>
                  {space.description && (
                    <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                      {space.description}
                    </p>
                  )}
                  <p className="text-xs text-slate-400 mt-3">
                    {space.page_count}{" "}
                    {space.page_count === 1 ? "page" : "pages"}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
