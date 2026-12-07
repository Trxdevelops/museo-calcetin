import { addSock, getSocks, validateSock } from '../../../lib/socks';

export async function GET() {
  return Response.json(await getSocks());
}

export async function POST(request) {
  if (!request.headers.get('content-type')?.includes('application/json')) {
    return Response.json({ error: 'Envía el calcetín como application/json' }, { status: 415 });
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'El cuerpo de la petición no es JSON válido' }, { status: 400 });
  }
  const result = validateSock(body);
  if (!result.ok) return Response.json({ errors: result.errors }, { status: 422 });
  if (!(await addSock(result.sock))) {
    return Response.json({ error: 'Ese calcetín ya está expuesto en el museo' }, { status: 409 });
  }
  return Response.json(result.sock, { status: 201, headers: { Location: `/api/socks/${result.sock.slug}` } });
}
