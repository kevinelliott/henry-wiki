"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase"

export default function DashboardNav() {
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/login")
  }

  return (
    <div className="flex items-center gap-3">
      <Link
        href="/dashboard/settings"
        className="text-slate-500 hover:text-slate-900 text-sm"
      >
        Settings
      </Link>
      <button
        onClick={handleSignOut}
        className="text-slate-500 hover:text-slate-900 text-sm"
      >
        Sign out
      </button>
    </div>
  )
}
