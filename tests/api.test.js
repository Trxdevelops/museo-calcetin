// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest';
import { GET as list, POST } from '../app/api/socks/route';
import { GET as detail } from '../app/api/socks/[slug]/route';
import { resetSocks } from '../lib/socks';

const post = (body, type = 'application/json') =>
  POST(new Request('http://localhost/api/socks', { method: 'POST', body, headers: { 'Content-Type': type } }));
const get = (slug) => detail(new Request(`http://localhost/api/socks/${slug}`), { params: Promise.resolve({ slug }) });
const sock = { name: 'Pingüino Ártico', color: 'Azul', lostAt: '2025-02-01', story: 'Se fue nadando por el desagüe.' };

beforeEach(() => resetSocks());

describe('API /api/socks', () => {
  it('GET devuelve 200 con la colección inicial', async () => {
    const res = await list();
    expect(res.status).toBe(200);
    expect(await res.json()).toHaveLength(4);
  });

  it('POST válido devuelve 201, Location y el calcetín queda consultable', async () => {
    const res = await post(JSON.stringify(sock));
    expect(res.status).toBe(201);
    expect(res.headers.get('Location')).toBe('/api/socks/pinguino-artico');
    expect(await res.json()).toEqual({ ...sock, slug: 'pinguino-artico' });
    expect((await get('pinguino-artico')).status).toBe(200);
  });

  it('POST con JSON mal formado devuelve 400', async () => {
    const res = await post('{"name": ');
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: 'El cuerpo de la petición no es JSON válido' });
  });

  it('POST sin Content-Type JSON devuelve 415', async () => {
    expect((await post(JSON.stringify(sock), 'text/plain')).status).toBe(415);
  });

  it('POST con datos inválidos devuelve 422 con los errores', async () => {
    const res = await post(JSON.stringify({ ...sock, color: '' }));
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ errors: ['El campo color es obligatorio'] });
  });

  it('POST de un calcetín que ya existe devuelve 409 y no lo duplica', async () => {
    const res = await post(JSON.stringify({ ...sock, name: 'Rombo Solitario' }));
    expect(res.status).toBe(409);
    expect(await (await list()).json()).toHaveLength(4);
  });
});

describe('API /api/socks/[slug]', () => {
  it('GET devuelve 200 con el calcetín', async () => {
    const res = await get('rombo-solitario');
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ name: 'Rombo Solitario' });
  });

  it('GET de un slug inexistente devuelve 404', async () => {
    const res = await get('no-existe');
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'Este calcetín sigue en la lavadora' });
  });
});
