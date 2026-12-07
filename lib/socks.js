import { cache } from 'react';

const SEED = [
  { slug: 'rombo-solitario', name: 'Rombo Solitario', color: 'Granate', lostAt: '2019-03-14', story: 'Entró en un programa de 40º con su gemelo. Solo salió el gemelo, que desde entonces no habla del tema.' },
  { slug: 'tobillero-fugitivo', name: 'Tobillero Fugitivo', color: 'Blanco', lostAt: '2021-07-02', story: 'Visto por última vez trepando por el filtro de pelusas. Se sospecha que tenía un plan desde hacía meses.' },
  { slug: 'navideno-de-renos', name: 'Navideño de Renos', color: 'Rojo y verde', lostAt: '2022-12-26', story: 'Desapareció el día después de Navidad. La familia cree que volvió al Polo Norte a pedir un aumento.' },
  { slug: 'ejecutivo-gris', name: 'Ejecutivo Gris', color: 'Gris marengo', lostAt: '2024-01-08', story: 'Tan discreto que nadie notó su ausencia hasta tres semanas después. Ni su pareja.' },
];

// Datos en memoria: se guardan en globalThis para que páginas y Route Handlers compartan la misma lista.
const list = () => (globalThis.socks ??= SEED.map((s) => ({ ...s })));

export async function getSocks() {
  return list();
}

// cache(): generateMetadata y la página piden el mismo calcetín y se resuelve una sola vez por petición.
export const getSock = cache(async (slug) => list().find((s) => s.slug === slug));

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
  if (list().some((s) => s.slug === sock.slug)) return false;
  list().push(sock);
  return true;
}

export function resetSocks() {
  globalThis.socks = SEED.map((s) => ({ ...s }));
}
