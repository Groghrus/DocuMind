import { getRequestConfig } from 'next-intl/server';
import { cookies, headers } from 'next/headers';
import { routing } from './routing';

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const headerStore = await headers();

  let locale = cookieStore.get('locale')?.value;

  if (!locale) {
    const accept = headerStore.get('accept-language') || '';
    const preferred = accept
      .split(',')
      .map((p) => p.trim().split(';')[0].toLowerCase())
      .map((l) => l.split('-')[0]);
    locale = preferred.find((l) => routing.locales.includes(l as any));
  }

  if (!locale || !routing.locales.includes(locale as any)) {
    locale = routing.defaultLocale;
  }

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
