import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co"
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "placeholder-key"

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) return null
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const Stripe = require("stripe")
  return new Stripe(key, { apiVersion: "2024-06-20" })
}

// Price ID -> plan name mapping
function getPlanFromPriceId(priceId: string): string {
  const proPriceId = process.env.STRIPE_PRO_PRICE_ID
  const growthPriceId = process.env.STRIPE_GROWTH_PRICE_ID

  if (priceId === proPriceId) return "pro"
  if (priceId === growthPriceId) return "growth"
  return "pro" // default for unknown paid price
}

export async function POST(request: NextRequest) {
  const stripe = getStripe()

  // If Stripe is not configured, return 200 no-op
  if (!stripe) {
    return NextResponse.json({ received: true })
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!webhookSecret) {
    return NextResponse.json({ received: true })
  }

  const signature = request.headers.get("stripe-signature")
  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 }
    )
  }

  // Get raw body for signature verification
  const rawBody = await request.text()

  let event: any
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret)
  } catch (err: any) {
    return NextResponse.json(
      { error: `Webhook signature verification failed: ${err.message}` },
      { status: 400 }
    )
  }

  // Use service role client for webhook updates (bypasses RLS)
  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated": {
      const subscription = event.data.object
      const customerId = subscription.customer as string
      const status = subscription.status

      // Only update plan for active subscriptions
      if (status === "active" || status === "trialing") {
        const priceId = subscription.items?.data?.[0]?.price?.id
        const plan = priceId ? getPlanFromPriceId(priceId) : "pro"

        await supabase
          .from("profiles")
          .update({ plan, stripe_customer_id: customerId })
          .eq("stripe_customer_id", customerId)

        // Also try to match by metadata user_id if stripe_customer_id not set yet
        const userId = subscription.metadata?.user_id
        if (userId) {
          await supabase
            .from("profiles")
            .update({ plan, stripe_customer_id: customerId })
            .eq("id", userId)
        }
      } else if (
        status === "canceled" ||
        status === "unpaid" ||
        status === "past_due"
      ) {
        await supabase
          .from("profiles")
          .update({ plan: "free" })
          .eq("stripe_customer_id", customerId)
      }
      break
    }

    case "customer.subscription.deleted": {
      const subscription = event.data.object
      const customerId = subscription.customer as string

      await supabase
        .from("profiles")
        .update({ plan: "free" })
        .eq("stripe_customer_id", customerId)

      const userId = subscription.metadata?.user_id
      if (userId) {
        await supabase
          .from("profiles")
          .update({ plan: "free" })
          .eq("id", userId)
      }
      break
    }

    default:
      // Unhandled event type - ignore
      break
  }

  return NextResponse.json({ received: true })
}
