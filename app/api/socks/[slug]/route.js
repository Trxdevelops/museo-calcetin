import { getSock } from '../../../../lib/socks';

export async function GET(_request, { params }) {
  const sock = await getSock((await params).slug);
  return sock ? Response.json(sock) : Response.json({ error: 'Este calcetín sigue en la lavadora' }, { status: 404 });
}
