import { headers } from 'next/headers';

// Las páginas leen los datos a través del propio API con fetch en el servidor.
export async function fetchSocks(path = '') {
  const h = await headers();
  const res = await fetch(`${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}/api/socks${path}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`El API respondió ${res.status}`);
  return res.json();
}
