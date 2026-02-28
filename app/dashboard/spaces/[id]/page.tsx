export const dynamic = "force-dynamic"

import { createServerSupabaseClient } from "@/lib/supabase-server"
import { redirect } from "next/navigation"
import Link from "next/link"

interface Page {
  id: string
  title: string
  parent_id: string | null
  updated_at: string
  children?: Page[]
}

function buildTree(pages: Page[]): Page[] {
  const map: Record<string, Page> = {}
  const roots: Page[] = []

  for (const page of pages) {
    map[page.id] = { ...page, children: [] }
  }

  for (const page of pages) {
    if (page.parent_id && map[page.parent_id]) {
      map[page.parent_id].children!.push(map[page.id])
    } else {
      roots.push(map[page.id])
    }
  }

  return roots
}

function PageTreeItem({
  page,
  spaceId,
  depth = 0,
}: {
  page: Page
  spaceId: string
  depth?: number
}) {
  return (
    <li>
      <Link
        href={`/dashboard/spaces/${spaceId}/pages/${page.id}`}
        className="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100 hover:text-indigo-600 rounded-md transition-colors"
        style={{ paddingLeft: `${12 + depth * 16}px` }}
      >
        <span className="text-slate-400">&#9656;</span>
        <span className="truncate">{page.title}</span>
      </Link>
      {page.children && page.children.length > 0 && (
        <ul>
          {page.children.map((child) => (
            <PageTreeItem
              key={child.id}
              page={child}
              spaceId={spaceId}
              depth={depth + 1}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

export default async function SpacePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createServerSupabaseClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: space, error: spaceError } = await supabase
    .from("spaces")
    .select("id, name, description, icon, user_id, created_at")
    .eq("id", id)
    .single()

  if (spaceError || !space) {
    return (
      <div className="p-8">
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          Space not found.
        </div>
        <Link
          href="/dashboard/spaces"
          className="mt-4 inline-block text-indigo-600 hover:underline text-sm"
        >
          &larr; Back to Spaces
        </Link>
      </div>
    )
  }

  if (space.user_id !== user.id) {
    redirect("/dashboard")
  }

  const { data: pages } = await supabase
    .from("pages")
    .select("id, title, parent_id, updated_at")
    .eq("space_id", id)
    .order("title", { ascending: true })

  const allPages: Page[] = pages || []
  const pageTree = buildTree(allPages)

  const recentPages = [...allPages]
    .sort(
      (a, b) =>
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    )
    .slice(0, 5)

  return (
    <div className="flex h-full min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col shrink-0">
        <div className="p-4 border-b border-slate-200">
          <Link
            href="/dashboard/spaces"
            className="text-xs text-slate-400 hover:text-slate-600 mb-2 inline-block"
          >
            &larr; All Spaces
          </Link>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-2xl">{space.icon || "📁"}</span>
            <span className="font-semibold text-slate-900 truncate">
              {space.name}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          <div className="flex items-center justify-between px-2 py-1 mb-1">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Pages
            </span>
            <Link
              href={`/dashboard/spaces/${id}/pages/new`}
              className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
            >
              + New
            </Link>
          </div>

          {pageTree.length === 0 ? (
            <p className="text-xs text-slate-400 px-3 py-2">
              No pages yet.{" "}
              <Link
                href={`/dashboard/spaces/${id}/pages/new`}
                className="text-indigo-500 hover:underline"
              >
                Create one
              </Link>
            </p>
          ) : (
            <ul className="space-y-0.5">
              {pageTree.map((page) => (
                <PageTreeItem
                  key={page.id}
                  page={page}
                  spaceId={id}
                />
              ))}
            </ul>
          )}
        </div>

        <div className="p-3 border-t border-slate-200">
          <Link
            href={`/dashboard/spaces/${id}/pages/new`}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-indigo-50 text-indigo-700 text-sm font-medium rounded-lg hover:bg-indigo-100 transition-colors"
          >
            <span>+</span> New Page
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8 overflow-y-auto bg-slate-50">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-4xl">{space.icon || "📁"}</span>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                {space.name}
              </h1>
              {space.description && (
                <p className="text-slate-500 mt-1">{space.description}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold text-indigo-600">
                {allPages.length}
              </div>
              <div className="text-sm text-slate-500 mt-1">Total Pages</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold text-indigo-600">
                {allPages.filter((p) => !p.parent_id).length}
              </div>
              <div className="text-sm text-slate-500 mt-1">Root Pages</div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold text-indigo-600">
                {allPages.filter((p) => p.parent_id).length}
              </div>
              <div className="text-sm text-slate-500 mt-1">Sub-pages</div>
            </div>
          </div>

          {recentPages.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 mb-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">
                Recent Pages
              </h2>
              <ul className="space-y-2">
                {recentPages.map((page) => (
                  <li key={page.id}>
                    <Link
                      href={`/dashboard/spaces/${id}/pages/${page.id}`}
                      className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 group"
                    >
                      <span className="text-slate-700 group-hover:text-indigo-600 font-medium">
                        {page.title}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(page.updated_at).toLocaleDateString()}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6 text-center text-slate-500">
            <p className="text-sm">Select a page from the sidebar to view it.</p>
            {allPages.length === 0 && (
              <Link
                href={`/dashboard/spaces/${id}/pages/new`}
                className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
              >
                + Create First Page
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
