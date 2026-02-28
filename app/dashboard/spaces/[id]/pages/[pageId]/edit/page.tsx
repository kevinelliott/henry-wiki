"use client"

import { useState, useEffect, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase"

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

type SaveStatus = "idle" | "saving" | "saved" | "error"

export default function EditPagePage() {
  const params = useParams()
  const router = useRouter()
  const spaceId = params.id as string
  const pageId = params.pageId as string

  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchPage() {
      const supabase = createClient()
      const { data, error: fetchError } = await supabase
        .from("pages")
        .select("id, title, content")
        .eq("id", pageId)
        .single()

      if (fetchError || !data) {
        setError("Failed to load page.")
      } else {
        setTitle(data.title || "")
        setContent(data.content || "")
      }
      setLoading(false)
    }

    fetchPage()
  }, [pageId])

  const savePage = useCallback(async () => {
    if (saveStatus === "saving") return
    setSaveStatus("saving")
    try {
      const supabase = createClient()
      const { error: updateError } = await supabase
        .from("pages")
        .update({ title: title.trim(), content, updated_at: new Date().toISOString() })
        .eq("id", pageId)

      if (updateError) {
        setSaveStatus("error")
      } else {
        setSaveStatus("saved")
        setTimeout(() => setSaveStatus("idle"), 2000)
      }
    } catch {
      setSaveStatus("error")
    }
  }, [title, content, pageId, saveStatus])

  // Auto-save every 30 seconds
  useEffect(() => {
    if (loading) return
    const interval = setInterval(() => {
      if (title.trim()) {
        savePage()
      }
    }, 30000)
    return () => clearInterval(interval)
  }, [loading, savePage, title])

  async function handleSave() {
    if (!title.trim()) {
      setError("Title is required.")
      return
    }
    setError(null)
    await savePage()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-400">Loading...</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full min-h-screen bg-slate-50">
      {/* Top bar */}
      <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <Link
            href={`/dashboard/spaces/${spaceId}/pages/${pageId}`}
            className="text-sm text-slate-500 hover:text-indigo-600 transition-colors"
          >
            &larr; Back to page
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {saveStatus === "saving" && (
            <span className="text-sm text-slate-400">Saving...</span>
          )}
          {saveStatus === "saved" && (
            <span className="text-sm text-green-600">Saved</span>
          )}
          {saveStatus === "error" && (
            <span className="text-sm text-red-500">Save failed</span>
          )}
          <button
            onClick={handleSave}
            disabled={saveStatus === "saving"}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            {saveStatus === "saving" ? "Saving..." : "Save"}
          </button>
        </div>
      </header>

      {error && (
        <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Title */}
      <div className="bg-white border-b border-slate-100 px-8 py-4">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Page title..."
          className="w-full text-3xl font-bold text-slate-900 placeholder-slate-300 border-none outline-none bg-transparent"
        />
      </div>

      {/* Editor + Preview */}
      <div className="flex flex-1 overflow-hidden">
        {/* Editor */}
        <div className="flex-1 flex flex-col bg-white border-r border-slate-200 lg:w-1/2">
          <div className="px-4 py-2 border-b border-slate-100 bg-slate-50">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Markdown
            </span>
          </div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your content here using Markdown..."
            className="flex-1 w-full p-6 text-sm text-slate-800 font-mono leading-relaxed resize-none border-none outline-none bg-white"
            style={{ minHeight: "calc(100vh - 200px)" }}
          />
        </div>

        {/* Preview */}
        <div className="flex-1 flex flex-col bg-slate-50 lg:w-1/2 hidden lg:flex">
          <div className="px-4 py-2 border-b border-slate-100 bg-slate-100">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Preview
            </span>
          </div>
          <div
            className="flex-1 p-6 overflow-y-auto prose prose-slate max-w-none"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
          />
        </div>
      </div>
    </div>
  )
}
