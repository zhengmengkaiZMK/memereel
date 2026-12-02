import { and, eq, gt, inArray, isNull, or } from 'drizzle-orm';

import { db } from '@/core/db';
import { credit, order } from '@/config/db/schema';
import { isCreditPackProduct, isStarterPlan } from '@/shared/lib/pricing-plans';
import { getCurrentSubscription } from '@/shared/models/subscription';

function isStarterSubscription(paymentProductId?: string | null, planName?: string | null) {
  const productId = (paymentProductId || '').toLowerCase();
  if (productId) return productId.includes('starter');
  return (planName || '').toLowerCase().includes('starter');
}

/**
 * Whether the user may generate/export at 1080p. Fail closed on unexpected
 * errors (the generate API re-checks and reports a friendly message).
 */
export async function canUse1080p(userId: string): Promise<boolean> {
  try {
    // 1) subscription: any active non-starter plan unlocks 1080p
    const sub = await getCurrentSubscription(userId);
    if (
      sub &&
      !isStarterPlan(sub.productId || '') &&
      !isStarterSubscription(sub.paymentProductId, sub.planName)
    ) {
      return true;
    }

    // 2) one-time packs: active, unexpired grant credits → their orders
    const grants: Array<{ orderNo: string | null }> = await db()
      .select({ orderNo: credit.orderNo })
      .from(credit)
      .where(
        and(
          eq(credit.userId, userId),
          eq(credit.transactionType, 'grant'),
          eq(credit.status, 'active'),
          gt(credit.remainingCredits, 0),
          or(isNull(credit.expiresAt), gt(credit.expiresAt, new Date()))
        )
      );
    const orderNos = grants
      .map((g: { orderNo: string | null }) => g.orderNo)
      .filter((no): no is string => !!no);
    if (orderNos.length > 0) {
      const orders: Array<{ productId: string | null }> = await db()
        .select({ productId: order.productId })
        .from(order)
        .where(inArray(order.orderNo, orderNos));
      const hasHdPack = orders.some(({ productId }) => {
        const id = productId?.toLowerCase() ?? '';
        return isCreditPackProduct(id) && !isStarterPlan(id);
      });
      if (hasHdPack) return true;
    }

    return false;
  } catch (e) {
    console.error('canUse1080p failed:', e);
    return false;
  }
}
