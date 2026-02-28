export const dynamic = "force-dynamic"

import { createServerSupabaseClient } from "@/lib/supabase-server"
import { redirect } from "next/navigation"
import Link from "next/link"

interface PageRecord {
  id: string
  title: string
  parent_id: string | null
  updated_at: string
  children?: PageRecord[]
}

function buildTree(pages: PageRecord[]): PageRecord[] {
  const map: Record<string, PageRecord> = {}
  const roots: PageRecord[] = []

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
  currentPageId,
  depth = 0,
}: {
  page: PageRecord
  spaceId: string
  currentPageId: string
  depth?: number
}) {
  const isActive = page.id === currentPageId

  return (
    <li>
      <Link
        href={`/dashboard/spaces/${spaceId}/pages/${page.id}`}
        className={`flex items-center gap-2 py-1.5 text-sm rounded-md transition-colors ${
          isActive
            ? "bg-indigo-50 text-indigo-700 font-medium"
            : "text-slate-700 hover:bg-slate-100 hover:text-indigo-600"
        }`}
        style={{ paddingLeft: `${12 + depth * 16}px`, paddingRight: "12px" }}
      >
        <span className={isActive ? "text-indigo-400" : "text-slate-400"}>
          &#9656;
        </span>
        <span className="truncate">{page.title}</span>
      </Link>
      {page.children && page.children.length > 0 && (
        <ul>
          {page.children.map((child) => (
            <PageTreeItem
              key={child.id}
              page={child}
              spaceId={spaceId}
              currentPageId={currentPageId}
              depth={depth + 1}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

function renderMarkdown(md: string): string {
  if (!md) return '<p class="text-slate-400">No content yet.</p>'
  return md
    .replace(/^### (.*$)/gm, "<h3>$1</h3>")
    .replace(/^## (.*$)/gm, "<h2>$1</h2>")
    .replace(/^# (.*$)/gm, "<h1>$1</h1>")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/^\- (.*$)/gm, "<li>$1</li>")
    .replace(/(<li>.*<\/li>)/gs, "<ul>$1</ul>")
    .replace(/\n\n/g, "</p><p>")
    .replace(/^(?!<[h|u|l])/gm, "")
    .split("\n")
    .filter(Boolean)
    .map((line) => (line.startsWith("<") ? line : `<p>${line}</p>`))
    .join("\n")
}

export default async function PageViewPage({
  params,
}: {
  params: Promise<{ id: string; pageId: string }>
}) {
  const { id, pageId } = await params
  const supabase = await createServerSupabaseClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: space, error: spaceError } = await supabase
    .from("spaces")
    .select("id, name, icon, user_id")
    .eq("id", id)
    .single()

  if (spaceError || !space) {
    return (
      <div className="p-8">
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          Space not found.
        </div>
      </div>
    )
  }

  if (space.user_id !== user.id) {
    redirect("/dashboard")
  }

  const { data: currentPage, error: pageError } = await supabase
    .from("pages")
    .select("id, title, content, parent_id, updated_at, space_id")
    .eq("id", pageId)
    .eq("space_id", id)
    .single()

  if (pageError || !currentPage) {
    return (
      <div className="flex h-full min-h-screen">
        <aside className="w-64 bg-white border-r border-slate-200 p-4">
          <Link
            href={`/dashboard/spaces/${id}`}
            className="text-xs text-slate-400 hover:text-slate-600"
          >
            &larr; {space.name}
          </Link>
        </aside>
        <main className="flex-1 p-8">
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            Page not found.
          </div>
        </main>
      </div>
    )
  }

  const { data: allPagesData } = await supabase
    .from("pages")
    .select("id, title, parent_id, updated_at")
    .eq("space_id", id)
    .order("title", { ascending: true })

  const allPages: PageRecord[] = allPagesData || []
  const pageTree = buildTree(allPages)

  let parentPage: PageRecord | null = null
  if (currentPage.parent_id) {
    parentPage = allPages.find((p) => p.id === currentPage.parent_id) || null
  }

  const htmlContent = renderMarkdown(currentPage.content || "")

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
          <Link
            href={`/dashboard/spaces/${id}`}
            className="flex items-center gap-2 mt-1 hover:opacity-80"
          >
            <span className="text-2xl">{space.icon || "📁"}</span>
            <span className="font-semibold text-slate-900 truncate">
              {space.name}
            </span>
          </Link>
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
            <p className="text-xs text-slate-400 px-3 py-2">No pages yet.</p>
          ) : (
            <ul className="space-y-0.5">
              {pageTree.map((page) => (
                <PageTreeItem
                  key={page.id}
                  page={page}
                  spaceId={id}
                  currentPageId={pageId}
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
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-slate-500 mb-6">
            <Link
              href={`/dashboard/spaces/${id}`}
              className="hover:text-indigo-600"
            >
              {space.name}
            </Link>
            {parentPage && (
              <>
                <span>/</span>
                <Link
                  href={`/dashboard/spaces/${id}/pages/${parentPage.id}`}
                  className="hover:text-indigo-600"
                >
                  {parentPage.title}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="text-slate-700 font-medium">
              {currentPage.title}
            </span>
          </nav>

          {/* Page header */}
          <div className="flex items-start justify-between mb-6">
            <h1 className="text-3xl font-bold text-slate-900">
              {currentPage.title}
            </h1>
            <Link
              href={`/dashboard/spaces/${id}/pages/${pageId}/edit`}
              className="ml-4 shrink-0 inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:border-indigo-300 hover:text-indigo-600 transition-colors"
            >
              &#9998; Edit
            </Link>
          </div>

          {/* Metadata */}
          <div className="flex items-center gap-4 text-sm text-slate-500 mb-8 pb-6 border-b border-slate-200">
            <span>
              Last edited{" "}
              {new Date(currentPage.updated_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>

          {/* Content */}
          <div
            className="prose prose-slate max-w-none"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
        </div>
      </main>
    </div>
  )
}
