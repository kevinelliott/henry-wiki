"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase"

interface SearchResult {
  id: string
  title: string
  content: string | null
  space_id: string
  spaces: {
    name: string
    icon: string
  } | null
}

function getSnippet(content: string | null, query: string): string {
  if (!content) return ""
  const lower = content.toLowerCase()
  const idx = lower.indexOf(query.toLowerCase())
  if (idx === -1) {
    return content.slice(0, 150) + (content.length > 150 ? "..." : "")
  }
  const start = Math.max(0, idx - 60)
  const end = Math.min(content.length, idx + query.length + 90)
  return (
    (start > 0 ? "..." : "") +
    content.slice(start, end) +
    (end < content.length ? "..." : "")
  )
}

function highlightMatch(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi")
  const parts = text.split(regex)
  return parts.map((part, i) =>
    regex.test(part) ? (
      <mark key={i} className="bg-yellow-100 text-yellow-900 rounded px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  )
}

export default function SearchPage() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [recentPages, setRecentPages] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    async function fetchRecent() {
      const supabase = createClient()
      const { data } = await supabase
        .from("pages")
        .select("id, title, content, space_id, spaces(name, icon)")
        .order("updated_at", { ascending: false })
        .limit(10)

      setRecentPages((data as SearchResult[]) || [])
    }

    fetchRecent()
  }, [])

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([])
      setSearched(false)
      return
    }

    setLoading(true)
    setSearched(true)

    try {
      const supabase = createClient()
      const { data } = await supabase
        .from("pages")
        .select("id, title, content, space_id, spaces(name, icon)")
        .or(`title.ilike.%${q}%,content.ilike.%${q}%`)
        .limit(20)

      setResults((data as SearchResult[]) || [])
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [])

  // Debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      doSearch(query)
    }, 300)
    return () => clearTimeout(timer)
  }, [query, doSearch])

  const showRecent = !query.trim()
  const displayResults = showRecent ? recentPages : results

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Search</h1>

      {/* Search input */}
      <div className="relative mb-8">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
          &#128269;
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search pages..."
          autoFocus
          className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm text-base"
        />
        {loading && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
            Searching...
          </span>
        )}
      </div>

      {/* Results or recent */}
      {showRecent ? (
        <div>
          <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-3">
            Recent Pages
          </h2>
          {recentPages.length === 0 ? (
            <p className="text-slate-400 text-sm">No pages found.</p>
          ) : (
            <ul className="space-y-2">
              {recentPages.map((page) => (
                <li key={page.id}>
                  <Link
                    href={`/dashboard/spaces/${page.space_id}/pages/${page.id}`}
                    className="block p-4 bg-white border border-slate-200 rounded-xl hover:border-indigo-300 hover:shadow-sm transition-all group"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {page.spaces && (
                        <span className="text-sm text-slate-400">
                          {page.spaces.icon} {page.spaces.name}
                        </span>
                      )}
                    </div>
                    <p className="font-medium text-slate-900 group-hover:text-indigo-600">
                      {page.title}
                    </p>
                    {page.content && (
                      <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                        {page.content.slice(0, 150)}
                        {page.content.length > 150 ? "..." : ""}
                      </p>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : searched && !loading ? (
        results.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-3">&#128270;</div>
            <p className="text-slate-600 font-medium">
              No results found for &ldquo;{query}&rdquo;
            </p>
            <p className="text-slate-400 text-sm mt-1">
              Try a different search term.
            </p>
          </div>
        ) : (
          <div>
            <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-3">
              {results.length} result{results.length !== 1 ? "s" : ""} for
              &ldquo;{query}&rdquo;
            </h2>
            <ul className="space-y-2">
              {results.map((page) => {
                const snippet = getSnippet(page.content, query)
                return (
                  <li key={page.id}>
                    <Link
                      href={`/dashboard/spaces/${page.space_id}/pages/${page.id}`}
                      className="block p-4 bg-white border border-slate-200 rounded-xl hover:border-indigo-300 hover:shadow-sm transition-all group"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        {page.spaces && (
                          <span className="text-sm text-slate-400">
                            {page.spaces.icon} {page.spaces.name}
                          </span>
                        )}
                      </div>
                      <p className="font-medium text-slate-900 group-hover:text-indigo-600">
                        {highlightMatch(page.title, query)}
                      </p>
                      {snippet && (
                        <p className="text-sm text-slate-500 mt-1">
                          {highlightMatch(snippet, query)}
                        </p>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      ) : null}
    </div>
  )
}
