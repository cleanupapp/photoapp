// Stripe product and price IDs
export const STRIPE_TIERS = {
  pro: {
    product_id: "prod_U6aj5zwDCdOZn0",
    price_id: "price_1T8NYBFBujpvbBXmmCRmygLo",
    name: "Pro",
    price: 29,
  },
  agency: {
    product_id: "prod_U6akRrN52d1hSG",
    price_id: "price_1T8NYfFBujpvbBXmGQR0NqUi",
    name: "Agency",
    price: 99,
  },
} as const;

export type SubscriptionTier = "free" | "pro" | "agency";

export function getTierFromProductId(productId: string | null): SubscriptionTier {
  if (!productId) return "free";
  if (productId === STRIPE_TIERS.pro.product_id) return "pro";
  if (productId === STRIPE_TIERS.agency.product_id) return "agency";
  return "free";
}
