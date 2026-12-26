import { signUp } from '@/core/auth/client';

/**
 * The login form does not ask for a display name. Better Auth requires one
 * when creating an email/password account, so derive a harmless default from
 * the email address for the first account creation.
 */
function getDefaultNameFromEmail(email: string) {
  const localPart = email.split('@')[0]?.trim();
  return localPart || 'User';
}

export async function signUpFromLoginForm({
  email,
  password,
  onSuccess,
  onError,
}: {
  email: string;
  password: string;
  onSuccess: () => void | Promise<void>;
  onError: (error: any) => void | Promise<void>;
}) {
  await signUp.email(
    {
      email,
      password,
      name: getDefaultNameFromEmail(email),
    },
    {
      onRequest: () => {},
      onResponse: () => {},
      onSuccess,
      onError,
    }
  );
}

export function isInvalidEmailPasswordError(error: any) {
  return Number(error?.error?.status) === 401;
}
