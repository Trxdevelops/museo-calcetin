import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchSocks } from '../../../lib/api';
import { formatDate } from '../../../lib/socks';

export async function generateMetadata({ params }) {
  const sock = await fetchSocks(`/${encodeURIComponent((await params).slug)}`);
  return sock ? { title: sock.name, description: sock.story } : { title: 'Calcetín no encontrado' };
}

export default async function SockPage({ params }) {
  const sock = await fetchSocks(`/${encodeURIComponent((await params).slug)}`);
  if (!sock) notFound();
  return (
    <article className="space-y-2">
      <h1 className="text-3xl font-bold">{sock.name}</h1>
      <p>Color: {sock.color} · Perdido el {formatDate(sock.lostAt)}</p>
      <p>{sock.story}</p>
      <Link href="/calcetines" className="underline">← Volver a la colección</Link>
    </article>
  );
}
