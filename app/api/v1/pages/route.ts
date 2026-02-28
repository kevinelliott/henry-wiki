import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co"
const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key"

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

export async function GET(request: NextRequest) {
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

  const { searchParams } = new URL(request.url)
  const q = searchParams.get("q")?.trim()

  let query = supabase
    .from("pages")
    .select(
      "id, title, content, parent_id, space_id, updated_at, created_at, spaces(id, name, icon)"
    )
    .order("updated_at", { ascending: false })
    .limit(50)

  if (q) {
    query = query.or(`title.ilike.%${q}%,content.ilike.%${q}%`)
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data || [])
}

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

  let body: {
    space_id?: string
    title?: string
    content?: string
    parent_id?: string
  }

  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const { space_id, title, content, parent_id } = body

  if (!space_id || !title) {
    return NextResponse.json(
      { error: "space_id and title are required" },
      { status: 400 }
    )
  }

  // Verify the user owns this space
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
    return NextResponse.json({ error: insertError.message }, { status: 500 })
  }

  return NextResponse.json(newPage, { status: 201 })
}
