import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SockPage, { generateMetadata } from '../app/calcetines/[slug]/page';
import CalcetinesPage from '../app/calcetines/page';

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
  useRouter: () => ({ refresh: vi.fn() }),
}));
vi.mock('next/headers', () => ({ headers: async () => new Headers({ host: 'museo.test', 'x-forwarded-proto': 'https' }) }));

const rombo = { slug: 'rombo-solitario', name: 'Rombo Solitario', color: 'Granate', lostAt: '2019-03-14', story: 'Solo salió el gemelo.' };
const fetchMock = vi.fn();
const props = (slug) => ({ params: Promise.resolve({ slug }) });

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

describe('Colección /calcetines', () => {
  it('pide la lista al API desde el servidor y la muestra', async () => {
    fetchMock.mockResolvedValue(Response.json([rombo]));
    render(await CalcetinesPage());

    expect(fetchMock).toHaveBeenCalledWith('https://museo.test/api/socks', { cache: 'no-store' });
    expect(screen.getByRole('heading', { name: 'La colección (1 pieza)' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Rombo Solitario' })).toHaveAttribute('href', '/calcetines/rombo-solitario');
  });

  it('lanza un error (para error.jsx) si el API falla', async () => {
    fetchMock.mockResolvedValue(new Response('boom', { status: 500 }));
    await expect(CalcetinesPage()).rejects.toThrow('El API respondió 500');
  });
});

describe('Ficha de calcetín /calcetines/[slug]', () => {
  it('muestra la ficha del calcetín con la fecha en español', async () => {
    fetchMock.mockResolvedValue(Response.json(rombo));
    render(await SockPage(props('rombo-solitario')));

    expect(screen.getByRole('heading', { name: 'Rombo Solitario' })).toBeInTheDocument();
    expect(screen.getByText(/14 de marzo de 2019/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '← Volver a la colección' })).toHaveAttribute('href', '/calcetines');
  });

  it('lanza notFound() si el API responde 404', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'no' }, { status: 404 }));
    await expect(SockPage(props('no-existe'))).rejects.toThrow('NEXT_NOT_FOUND');
  });

  it('usa el nombre y la historia como metadatos, o un título de no encontrado', async () => {
    fetchMock.mockResolvedValueOnce(Response.json(rombo));
    expect(await generateMetadata(props('rombo-solitario'))).toEqual({ title: 'Rombo Solitario', description: 'Solo salió el gemelo.' });
    fetchMock.mockResolvedValueOnce(Response.json({ error: 'no' }, { status: 404 }));
    expect(await generateMetadata(props('no-existe'))).toEqual({ title: 'Calcetín no encontrado' });
  });
});
