import { afterEach, describe, expect, it, vi } from 'vitest';
import { validateSock } from '../lib/socks';

const valid = { name: 'Calcetín Ñoño', color: 'Rosa', lostAt: '2024-05-01', story: 'Se fue sin despedirse.' };

describe('validateSock', () => {
  afterEach(() => vi.useRealTimers());

  it('recorta espacios y genera un slug sin tildes ni eñes', () => {
    expect(validateSock({ ...valid, name: '  Calcetín Ñoño  ', color: ' Rosa ' })).toEqual({
      ok: true,
      sock: { ...valid, slug: 'calcetin-nono' },
    });
  });

  it('rechaza campos vacíos o formados solo por espacios', () => {
    expect(validateSock({ ...valid, name: '   ', story: '' })).toEqual({
      ok: false,
      errors: ['El campo name es obligatorio', 'El campo story es obligatorio'],
    });
  });

  it('acepta la longitud máxima exacta y rechaza un carácter más', () => {
    expect(validateSock({ ...valid, name: 'a'.repeat(60) }).ok).toBe(true);
    expect(validateSock({ ...valid, name: 'a'.repeat(61) })).toEqual({
      ok: false,
      errors: ['El campo name no puede superar 60 caracteres'],
    });
  });

  it.each(['2024-02-31', '01/05/2024', 'ayer'])('rechaza la fecha inválida %s', (lostAt) => {
    expect(validateSock({ ...valid, lostAt })).toEqual({ ok: false, errors: ['El campo lostAt debe ser una fecha AAAA-MM-DD'] });
  });

  it('acepta la fecha de hoy y rechaza fechas futuras', () => {
    vi.useFakeTimers({ now: new Date('2025-06-10T12:00:00Z') });
    expect(validateSock({ ...valid, lostAt: '2025-06-10' }).ok).toBe(true);
    expect(validateSock({ ...valid, lostAt: '2025-06-12' })).toEqual({
      ok: false,
      errors: ['Un calcetín no puede perderse en el futuro (todavía)'],
    });
  });

  it('rechaza un nombre sin letras ni números (slug vacío)', () => {
    expect(validateSock({ ...valid, name: '¡¿?!' })).toEqual({ ok: false, errors: ['El nombre debe contener letras o números'] });
  });

  it.each([null, 'texto', 42, { name: 123 }])('rechaza entradas que no son objetos válidos: %j', (input) => {
    const result = validateSock(input);
    expect(result.ok).toBe(false);
    expect(result.errors).toHaveLength(4);
  });
});
