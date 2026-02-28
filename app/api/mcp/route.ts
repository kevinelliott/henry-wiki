import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co"
const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key"

const MCP_TOOLS = [
  {
    name: "list_pages",
    description: "List wiki pages",
    parameters: { space_id: "optional space UUID" },
  },
  {
    name: "get_page",
    description: "Get a page by ID",
    parameters: { page_id: "page UUID" },
  },
  {
    name: "create_page",
    description: "Create a new page",
    parameters: {
      space_id: "space UUID",
      title: "string",
      content: "markdown string",
      parent_id: "optional parent page UUID",
    },
  },
  {
    name: "search_pages",
    description: "Search pages by text",
    parameters: { query: "search string" },
  },
]

function getSupabaseClient(token: string) {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: {
      headers: { Authorization: `Bearer ${token}` },
    },
  })
}

function getToken(request: NextRequest): string {
  return (
    request.headers.get("authorization")?.replace("Bearer ", "").trim() || ""
  )
}

// GET /api/mcp - return tool definitions for MCP discovery
export async function GET() {
  return NextResponse.json({ tools: MCP_TOOLS })
}

// POST /api/mcp - execute a tool
export async function POST(request: NextRequest) {
  const token = getToken(request)
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const supabase = getSupabaseClient(token)
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser(token)

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: { tool?: string; params?: Record<string, unknown> }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const { tool, params = {} } = body

  if (!tool) {
    return NextResponse.json({ error: "Missing 'tool' field" }, { status: 400 })
  }

  switch (tool) {
    case "list_pages": {
      const space_id = params.space_id as string | undefined

      let query = supabase
        .from("pages")
        .select(
          "id, title, content, parent_id, space_id, updated_at, spaces(id, name, icon)"
        )
        .order("updated_at", { ascending: false })
        .limit(100)

      if (space_id) {
        query = query.eq("space_id", space_id)
      }

      const { data, error } = await query
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      return NextResponse.json({ result: data || [] })
    }

    case "get_page": {
      const page_id = params.page_id as string | undefined
      if (!page_id) {
        return NextResponse.json(
          { error: "page_id is required" },
          { status: 400 }
        )
      }

      const { data, error } = await supabase
        .from("pages")
        .select(
          "id, title, content, parent_id, space_id, updated_at, created_at, spaces(id, name, icon)"
        )
        .eq("id", page_id)
        .single()

      if (error) {
        return NextResponse.json({ error: "Page not found" }, { status: 404 })
      }

      return NextResponse.json({ result: data })
    }

    case "create_page": {
      const space_id = params.space_id as string | undefined
      const title = params.title as string | undefined
      const content = params.content as string | undefined
      const parent_id = params.parent_id as string | undefined

      if (!space_id || !title) {
        return NextResponse.json(
          { error: "space_id and title are required" },
          { status: 400 }
        )
      }

      // Verify ownership
      const { data: space, error: spaceError } = await supabase
        .from("spaces")
        .select("id")
        .eq("id", space_id)
        .eq("user_id", user.id)
        .single()

      if (spaceError || !space) {
        return NextResponse.json(
          { error: "Space not found or access denied" },
          { status: 403 }
        )
      }

      const { data: newPage, error: insertError } = await supabase
        .from("pages")
        .insert({
          space_id,
          title,
          content: content || null,
          parent_id: parent_id || null,
          user_id: user.id,
        })
        .select()
        .single()

      if (insertError) {
        return NextResponse.json(
          { error: insertError.message },
          { status: 500 }
        )
      }

      return NextResponse.json({ result: newPage })
    }

    case "search_pages": {
      const query = params.query as string | undefined
      if (!query) {
        return NextResponse.json(
          { error: "query is required" },
          { status: 400 }
        )
      }

      const { data, error } = await supabase
        .from("pages")
        .select(
          "id, title, content, parent_id, space_id, updated_at, spaces(id, name, icon)"
        )
        .or(`title.ilike.%${query}%,content.ilike.%${query}%`)
        .limit(20)

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }

      return NextResponse.json({ result: data || [] })
    }

    default:
      return NextResponse.json(
        {
          error: `Unknown tool: ${tool}. Available tools: ${MCP_TOOLS.map((t) => t.name).join(", ")}`,
        },
        { status: 400 }
      )
  }
}
