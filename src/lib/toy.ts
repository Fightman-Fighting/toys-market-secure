export const PROJECT_ID = '6a1f27537973bfa5238fc772';
export const STRIPE_ACCOUNT_ID = 'acct_1TdxVXQawFRLGJJF';
export const STRIPE_PK = 'pk_live_51OJhJBHdGQpsHqInIzu7c6PzGPSH0yImD4xfpofvxvFZs0VFhPRXZCyEgYkkhOtBOXFWvssYASs851mflwQvjnrl00T6DbUwWZ';

export const fmt = (cents: number) => `$${(cents / 100).toFixed(2)}`;

export const conditionStyle = (c?: string) => {
  switch ((c || '').toLowerCase()) {
    case 'excellent': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300';
    case 'good': return 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300';
    case 'fair': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300';
    default: return 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300';
  }
};

export async function subscribeCrm(email: string, name?: string, source = 'newsletter', tags: string[] = ['newsletter']) {
  try {
    await fetch(`https://famous.ai/api/crm/${PROJECT_ID}/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name: name || undefined, source, tags }),
    });
  } catch { /* ignore */ }
}

export interface Product {
  id: string;
  name: string;
  handle: string;
  description?: string;
  price: number;
  sku?: string;
  images?: string[];
  product_type?: string;
  tags?: string[];
  metadata?: Record<string, any>;
  inventory_qty?: number;
  has_variants?: boolean;
}
