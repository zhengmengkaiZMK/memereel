const keySetUrl = 'https://rest.fal.ai/.well-known/jwks.json';
const fiveMinutes = 300;
const encoder = new TextEncoder();
let cachedKeys: { keys: CryptoKey[]; expires: number } | undefined;

async function getVerificationKeys() {
  if (cachedKeys && cachedKeys.expires > Date.now()) return cachedKeys.keys;
  const response = await fetch(keySetUrl, {
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok)
    throw new Error('Unable to fetch fal webhook verification keys');
  const { keys } = (await response.json()) as { keys: JsonWebKey[] };
  const verificationKeys = await Promise.all(
    keys
      .filter((key) => key.kty === 'OKP' && key.crv === 'Ed25519' && key.x)
      .map((key) =>
        crypto.subtle.importKey('jwk', key, 'Ed25519', false, ['verify'])
      )
  );
  if (!verificationKeys.length)
    throw new Error('fal returned no webhook verification keys');
  cachedKeys = { keys: verificationKeys, expires: Date.now() + 60 * 60 * 1000 };
  return verificationKeys;
}

export async function verifyFalWebhook(
  headers: Headers,
  rawBody: ArrayBuffer
): Promise<string | null> {
  const requestId = headers.get('x-fal-webhook-request-id');
  const userId = headers.get('x-fal-webhook-user-id');
  const timestamp = headers.get('x-fal-webhook-timestamp');
  const signature = headers.get('x-fal-webhook-signature');
  if (
    !requestId ||
    !userId ||
    !timestamp ||
    !/^\d{10}$/.test(timestamp) ||
    Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp)) > fiveMinutes ||
    !signature ||
    !/^[0-9a-f]{128}$/i.test(signature)
  ) {
    return null;
  }

  const hash = await crypto.subtle.digest('SHA-256', rawBody);
  const message = encoder.encode(
    [requestId, userId, timestamp, Buffer.from(hash).toString('hex')].join('\n')
  );
  const candidates = await getVerificationKeys();
  for (const key of candidates) {
    if (
      await crypto.subtle.verify(
        'Ed25519',
        key,
        Buffer.from(signature, 'hex'),
        message
      )
    ) {
      return requestId;
    }
  }
  return null;
}
