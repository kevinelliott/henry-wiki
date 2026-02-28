"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase"

interface PageOption {
  id: string
  title: string
  parent_id: string | null
}

export default function NewPagePage() {
  const params = useParams()
  const router = useRouter()
  const spaceId = params.id as string

  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [parentId, setParentId] = useState<string>("")
  const [pageOptions, setPageOptions] = useState<PageOption[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loadingPages, setLoadingPages] = useState(true)

  useEffect(() => {
    async function fetchPages() {
      const supabase = createClient()
      const { data } = await supabase
        .from("pages")
        .select("id, title, parent_id")
        .eq("space_id", spaceId)
        .order("title", { ascending: true })

      setPageOptions(data || [])
      setLoadingPages(false)
    }

    fetchPages()
  }, [spaceId])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!title.trim()) {
      setError("Title is required.")
      return
    }

    setLoading(true)
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setError("Not authenticated.")
        setLoading(false)
        return
      }

      const { data: newPage, error: insertError } = await supabase
        .from("pages")
        .insert({
          title: title.trim(),
          content: content.trim() || null,
          parent_id: parentId || null,
          space_id: spaceId,
          user_id: user.id,
        })
        .select("id")
        .single()

      if (insertError || !newPage) {
        setError(insertError?.message || "Failed to create page.")
        setLoading(false)
        return
      }

      router.push(`/dashboard/spaces/${spaceId}/pages/${newPage.id}`)
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link
            href={`/dashboard/spaces/${spaceId}`}
            className="text-sm text-slate-500 hover:text-indigo-600 transition-colors"
          >
            &larr; Back to space
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 mt-2">
            New Page
          </h1>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5"
        >
          <div>
            <label
              htmlFor="page-title"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Title <span className="text-red-500">*</span>
            </label>
            <input
              id="page-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Page title"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
              autoFocus
            />
          </div>

          <div>
            <label
              htmlFor="page-parent"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Parent Page{" "}
              <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <select
              id="page-parent"
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              disabled={loadingPages}
            >
              <option value="">None (root page)</option>
              {pageOptions.map((page) => (
                <option key={page.id} value={page.id}>
                  {page.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="page-content"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Initial Content{" "}
              <span className="text-slate-400 font-normal">
                (optional, Markdown)
              </span>
            </label>
            <textarea
              id="page-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Start writing in Markdown..."
              rows={8}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-y"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Creating..." : "Create Page"}
            </button>
            <Link
              href={`/dashboard/spaces/${spaceId}`}
              className="px-4 py-2 bg-slate-100 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-200 transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
