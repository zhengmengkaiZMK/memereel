import { respData, respErr } from '@/shared/lib/resp';
import { canUse1080p } from '@/shared/lib/plan-entitlements';
import { getRemainingCredits } from '@/shared/models/credit';
import { getUserInfo } from '@/shared/models/user';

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
    const user = await getUserInfo();
    if (!user) {
      return noStore(respErr('no auth, please sign in'));
    }

    const credits = await getRemainingCredits(user.id);
    const hdAllowed = await canUse1080p(user.id);

    return noStore(respData({ remainingCredits: credits, hdAllowed }));
  } catch (e) {
    console.log('get user credits failed:', e);
    return noStore(respErr('get user credits failed'));
  }
}
