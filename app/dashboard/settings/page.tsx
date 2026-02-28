"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase"

type Tab = "profile" | "apikey" | "billing"

interface Profile {
  id: string
  email: string
  full_name: string | null
  api_key: string | null
  plan: string | null
  stripe_customer_id: string | null
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("profile")
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Profile tab state
  const [fullName, setFullName] = useState("")
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileSaved, setProfileSaved] = useState(false)

  // API key state
  const [copied, setCopied] = useState(false)
  const [regenerating, setRegenerating] = useState(false)

  // Billing state
  const [billingLoading, setBillingLoading] = useState(false)
  const [billingError, setBillingError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchProfile() {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setError("Not authenticated.")
        setLoading(false)
        return
      }

      const { data, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, api_key, plan, stripe_customer_id")
        .eq("id", user.id)
        .single()

      if (profileError) {
        setError(profileError.message)
      } else {
        const p: Profile = {
          id: user.id,
          email: user.email || "",
          full_name: data?.full_name || null,
          api_key: data?.api_key || null,
          plan: data?.plan || "free",
          stripe_customer_id: data?.stripe_customer_id || null,
        }
        setProfile(p)
        setFullName(p.full_name || "")
      }
      setLoading(false)
    }

    fetchProfile()
  }, [])

  async function handleSaveProfile() {
    if (!profile) return
    setSavingProfile(true)
    setProfileSaved(false)
    const supabase = createClient()
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ full_name: fullName.trim() || null })
      .eq("id", profile.id)

    if (!updateError) {
      setProfile({ ...profile, full_name: fullName.trim() || null })
      setProfileSaved(true)
      setTimeout(() => setProfileSaved(false), 2000)
    }
    setSavingProfile(false)
  }

  async function handleCopyApiKey() {
    if (!profile?.api_key) return
    await navigator.clipboard.writeText(profile.api_key)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleRegenerateApiKey() {
    if (!profile) return
    setRegenerating(true)
    const newKey =
      "hw_" +
      Array.from(crypto.getRandomValues(new Uint8Array(24)))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")

    const supabase = createClient()
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ api_key: newKey })
      .eq("id", profile.id)

    if (!updateError) {
      setProfile({ ...profile, api_key: newKey })
    }
    setRegenerating(false)
  }

  async function handleManageSubscription() {
    setBillingLoading(true)
    setBillingError(null)
    try {
      const supabase = createClient()
      const {
        data: { session },
      } = await supabase.auth.getSession()
      const token = session?.access_token || ""

      const res = await fetch("/api/stripe/portal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })
      const json = await res.json()
      if (json.url) {
        window.location.href = json.url
      } else {
        setBillingError(json.error || "Failed to open billing portal.")
      }
    } catch (err: any) {
      setBillingError(err.message || "An error occurred.")
    } finally {
      setBillingLoading(false)
    }
  }

  async function handleUpgrade(plan: "pro" | "growth") {
    setBillingLoading(true)
    setBillingError(null)
    try {
      const supabase = createClient()
      const {
        data: { session },
      } = await supabase.auth.getSession()
      const token = session?.access_token || ""

      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ plan }),
      })
      const json = await res.json()
      if (json.url) {
        window.location.href = json.url
      } else {
        setBillingError(json.error || "Failed to start checkout.")
      }
    } catch (err: any) {
      setBillingError(err.message || "An error occurred.")
    } finally {
      setBillingLoading(false)
    }
  }

  const tabs: { key: Tab; label: string; emoji: string }[] = [
    { key: "profile", label: "Profile", emoji: "👤" },
    { key: "apikey", label: "API Key", emoji: "🔑" },
    { key: "billing", label: "Billing", emoji: "💳" },
  ]

  if (loading) {
    return (
      <div className="p-8 text-slate-400">Loading settings...</div>
    )
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Settings</h1>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-8 gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeTab === tab.key
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>{tab.emoji}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === "profile" && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Profile Settings
          </h2>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={profile?.email || ""}
              disabled
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-500 bg-slate-50 cursor-not-allowed"
            />
            <p className="text-xs text-slate-400 mt-1">
              Email cannot be changed here.
            </p>
          </div>

          <div>
            <label
              htmlFor="full-name"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Full Name
            </label>
            <input
              id="full-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleSaveProfile}
              disabled={savingProfile}
              className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {savingProfile ? "Saving..." : "Save Changes"}
            </button>
            {profileSaved && (
              <span className="text-sm text-green-600">Saved!</span>
            )}
          </div>
        </div>
      )}

      {/* API Key Tab */}
      {activeTab === "apikey" && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
          <h2 className="text-lg font-semibold text-slate-900">API Key</h2>
          <p className="text-sm text-slate-500">
            Use this key to authenticate API requests and MCP tool calls.
          </p>

          {profile?.api_key ? (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Your API Key
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={profile.api_key}
                  readOnly
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-slate-700 bg-slate-50 font-mono text-sm"
                />
                <button
                  onClick={handleCopyApiKey}
                  className="px-4 py-2 bg-slate-100 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap"
                >
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 text-sm">
              No API key generated yet.
            </div>
          )}

          <div>
            <button
              onClick={handleRegenerateApiKey}
              disabled={regenerating}
              className="px-4 py-2 bg-amber-50 border border-amber-200 text-amber-700 text-sm font-medium rounded-lg hover:bg-amber-100 disabled:opacity-50 transition-colors"
            >
              {regenerating ? "Regenerating..." : "Regenerate Key"}
            </button>
            <p className="text-xs text-slate-400 mt-2">
              Regenerating will invalidate your current key immediately.
            </p>
          </div>
        </div>
      )}

      {/* Billing Tab */}
      {activeTab === "billing" && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Billing &amp; Plan
          </h2>

          {billingError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {billingError}
            </div>
          )}

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <p className="text-sm text-slate-500 mb-1">Current Plan</p>
            <p className="text-xl font-bold text-slate-900 capitalize">
              {profile?.plan || "Free"}
            </p>
          </div>

          {profile?.plan && profile.plan !== "free" ? (
            <div>
              <p className="text-sm text-slate-600 mb-3">
                You&apos;re on the{" "}
                <span className="font-medium capitalize">{profile.plan}</span>{" "}
                plan. Manage your subscription below.
              </p>
              <button
                onClick={handleManageSubscription}
                disabled={billingLoading}
                className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                {billingLoading ? "Loading..." : "Manage Subscription"}
              </button>
            </div>
          ) : (
            <div>
              <p className="text-sm text-slate-600 mb-4">
                Upgrade to unlock more features.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Pro plan */}
                <div className="border border-slate-200 rounded-xl p-5">
                  <div className="text-2xl mb-2">⚡</div>
                  <h3 className="font-semibold text-slate-900 mb-1">Pro</h3>
                  <p className="text-2xl font-bold text-slate-900 mb-1">
                    $9
                    <span className="text-sm font-normal text-slate-500">
                      /mo
                    </span>
                  </p>
                  <p className="text-sm text-slate-500 mb-4">
                    Great for individuals and small teams.
                  </p>
                  <button
                    onClick={() => handleUpgrade("pro")}
                    disabled={billingLoading}
                    className="w-full px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                  >
                    {billingLoading ? "Loading..." : "Upgrade to Pro"}
                  </button>
                </div>

                {/* Growth plan */}
                <div className="border border-indigo-200 bg-indigo-50 rounded-xl p-5">
                  <div className="text-2xl mb-2">🚀</div>
                  <h3 className="font-semibold text-slate-900 mb-1">Growth</h3>
                  <p className="text-2xl font-bold text-slate-900 mb-1">
                    $29
                    <span className="text-sm font-normal text-slate-500">
                      /mo
                    </span>
                  </p>
                  <p className="text-sm text-slate-500 mb-4">
                    For growing teams with advanced needs.
                  </p>
                  <button
                    onClick={() => handleUpgrade("growth")}
                    disabled={billingLoading}
                    className="w-full px-4 py-2 bg-indigo-700 text-white text-sm font-medium rounded-lg hover:bg-indigo-800 disabled:opacity-50 transition-colors"
                  >
                    {billingLoading ? "Loading..." : "Upgrade to Growth"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
