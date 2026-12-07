import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ReportSockForm from '../components/ReportSockForm';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));

const fetchMock = vi.fn();
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('fetch', fetchMock);
});

async function fillAndSubmit() {
  const user = userEvent.setup();
  render(<ReportSockForm />);
  await user.type(screen.getByLabelText('Nombre'), 'Pingüino Ártico');
  await user.type(screen.getByLabelText('Color'), 'Azul');
  await user.type(screen.getByLabelText('Fecha de desaparición'), '2025-02-01');
  await user.type(screen.getByLabelText('Historia'), 'Se fue nadando.');
  await user.click(screen.getByRole('button', { name: 'Enviar al museo' }));
}

describe('ReportSockForm', () => {
  it('envía el calcetín, muestra el éxito y refresca la lista', async () => {
    fetchMock.mockResolvedValue(Response.json({ name: 'Pingüino Ártico', slug: 'pinguino-artico' }, { status: 201 }));
    await fillAndSubmit();

    expect(await screen.findByRole('status')).toHaveTextContent('«Pingüino Ártico» ya forma parte de la colección.');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/socks');
    expect(JSON.parse(init.body)).toEqual({ name: 'Pingüino Ártico', color: 'Azul', lostAt: '2025-02-01', story: 'Se fue nadando.' });
    expect(refresh).toHaveBeenCalledOnce();
    expect(screen.getByLabelText('Nombre')).toHaveValue('');
  });

  it('muestra los errores de validación (422) y no refresca', async () => {
    fetchMock.mockResolvedValue(Response.json({ errors: ['El campo color no puede superar 30 caracteres'] }, { status: 422 }));
    await fillAndSubmit();

    expect(await screen.findByRole('alert')).toHaveTextContent('El campo color no puede superar 30 caracteres');
    expect(refresh).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Nombre')).toHaveValue('Pingüino Ártico');
  });

  it('avisa si no hay conexión con el servidor', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    await fillAndSubmit();

    expect(await screen.findByRole('alert')).toHaveTextContent('No hemos podido contactar con el museo');
    expect(screen.getByRole('button', { name: 'Enviar al museo' })).toBeEnabled();
  });

  it('desactiva el botón mientras se envía para evitar duplicados', async () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    await fillAndSubmit();

    expect(screen.getByRole('button', { name: 'Enviando…' })).toBeDisabled();
  });
});
