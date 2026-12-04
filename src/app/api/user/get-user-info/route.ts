import { PERMISSIONS } from '@/core/rbac';
import { canUse1080p } from '@/shared/lib/plan-entitlements';
import { respData, respErr } from '@/shared/lib/resp';
import { getRemainingCredits } from '@/shared/models/credit';
import { getUserInfo } from '@/shared/models/user';
import { hasPermission } from '@/shared/services/rbac';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function noStore(response: Response) {
  response.headers.set('Cache-Control', 'private, no-store, max-age=0');
  response.headers.set('CDN-Cache-Control', 'no-store');
  response.headers.set('Cloudflare-CDN-Cache-Control', 'no-store');
  return response;
}

export async function POST(req: Request) {
  try {
    // get sign user info
    const user = await getUserInfo();
    if (!user) {
      return noStore(respErr('no auth, please sign in'));
    }

    // check if user is admin
    const isAdmin = await hasPermission(user.id, PERMISSIONS.ADMIN_ACCESS);

    const [remainingCredits, hdAllowed] = await Promise.all([
      getRemainingCredits(user.id),
      canUse1080p(user.id),
    ]);

    return noStore(
      respData({
        ...user,
        isAdmin,
        credits: { remainingCredits, hdAllowed },
      })
    );
  } catch (e) {
    console.log('get user info failed:', e);
    return noStore(respErr('get user info failed'));
  }
}
