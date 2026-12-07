import { Redis } from '@upstash/redis';

const SEED = [
  { slug: 'rombo-solitario', name: 'Rombo Solitario', color: 'Granate', lostAt: '2019-03-14', story: 'Entró en un programa de 40º con su gemelo. Solo salió el gemelo, que desde entonces no habla del tema.' },
  { slug: 'tobillero-fugitivo', name: 'Tobillero Fugitivo', color: 'Blanco', lostAt: '2021-07-02', story: 'Visto por última vez trepando por el filtro de pelusas. Se sospecha que tenía un plan desde hacía meses.' },
  { slug: 'navideno-de-renos', name: 'Navideño de Renos', color: 'Rojo y verde', lostAt: '2022-12-26', story: 'Desapareció el día después de Navidad. La familia cree que volvió al Polo Norte a pedir un aumento.' },
  { slug: 'ejecutivo-gris', name: 'Ejecutivo Gris', color: 'Gris marengo', lostAt: '2024-01-08', story: 'Tan discreto que nadie notó su ausencia hasta tres semanas después. Ni su pareja.' },
];

const KEY = 'socks';
const seed = () => Object.fromEntries(SEED.map((s) => [s.slug, { ...s }]));

// En Vercel los calcetines se guardan en Redis (Upstash), compartido por todas las funciones e instancias.
// Sin Redis configurado (npm run dev, tests) viven en memoria.
const redis = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL ? Redis.fromEnv() : null;
const memory = () => (globalThis.socks ??= seed());

async function all() {
  if (!redis) return memory();
  const data = await redis.hgetall(KEY);
  if (data && Object.keys(data).length) return data;
  await redis.hset(KEY, seed());
  return seed();
}

export async function getSocks() {
  return Object.values(await all()).sort((a, b) => a.lostAt.localeCompare(b.lostAt));
}

export async function getSock(slug) {
  return (await all())[slug];
}

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const MAX = { name: 60, color: 30, story: 500 };

export const slugify = (text) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** Devuelve { ok: true, sock } con los datos limpios o { ok: false, errors }. */
export function validateSock(input) {
  const data = input && typeof input === 'object' ? input : {};
  const field = (key) => (typeof data[key] === 'string' ? data[key].trim() : '');
  const sock = { slug: '', name: field('name'), color: field('color'), lostAt: field('lostAt'), story: field('story') };
  const errors = [];

  for (const [key, max] of Object.entries(MAX)) {
    if (!sock[key]) errors.push(`El campo ${key} es obligatorio`);
    else if (sock[key].length > max) errors.push(`El campo ${key} no puede superar ${max} caracteres`);
  }
  const date = new Date(sock.lostAt);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(sock.lostAt) || Number.isNaN(+date) || date.toISOString().slice(0, 10) !== sock.lostAt) {
    errors.push('El campo lostAt debe ser una fecha AAAA-MM-DD');
  } else if (sock.lostAt > new Date(Date.now() + 14 * 3600_000).toISOString().slice(0, 10)) {
    // Se compara con la fecha de UTC+14: así nadie ve rechazado "hoy" por su huso horario.
    errors.push('Un calcetín no puede perderse en el futuro (todavía)');
  }
  sock.slug = slugify(sock.name);
  if (sock.name && !sock.slug) errors.push('El nombre debe contener letras o números');

  return errors.length ? { ok: false, errors } : { ok: true, sock };
}

/** Devuelve false si ya existe un calcetín con ese slug. */
export async function addSock(sock) {
  if (!redis) {
    if (memory()[sock.slug]) return false;
    memory()[sock.slug] = sock;
    return true;
  }
  await all(); // asegura que la colección inicial está sembrada
  return (await redis.hsetnx(KEY, sock.slug, sock)) === 1;
}

export function resetSocks() {
  globalThis.socks = seed();
}
