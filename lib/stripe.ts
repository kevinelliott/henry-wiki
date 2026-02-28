import Stripe from "stripe"

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2025-01-27.acacia" as any })
  : null

export const PLANS = {
  free: {
    name: "Free",
    price: 0,
    spaces: 1,
    pages: 20,
    guests: false,
  },
  pro: {
    name: "Pro",
    price: 9,
    spaces: 5,
    pages: -1,
    guests: false,
    priceId: process.env.STRIPE_PRO_PRICE_ID || "",
  },
  growth: {
    name: "Growth",
    price: 29,
    spaces: -1,
    pages: -1,
    guests: true,
    priceId: process.env.STRIPE_GROWTH_PRICE_ID || "",
  },
}
