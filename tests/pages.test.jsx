import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import SockPage, { generateMetadata } from '../app/calcetines/[slug]/page';

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

const props = (slug) => ({ params: Promise.resolve({ slug }) });

describe('Ficha de calcetín /calcetines/[slug]', () => {
  it('muestra la ficha del calcetín con la fecha en español', async () => {
    render(await SockPage(props('rombo-solitario')));
    expect(screen.getByRole('heading', { name: 'Rombo Solitario' })).toBeInTheDocument();
    expect(screen.getByText(/14 de marzo de 2019/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '← Volver a la colección' })).toHaveAttribute('href', '/calcetines');
  });

  it('lanza notFound() si el calcetín no existe', async () => {
    await expect(SockPage(props('no-existe'))).rejects.toThrow('NEXT_NOT_FOUND');
    expect(await generateMetadata(props('no-existe'))).toEqual({ title: 'Calcetín no encontrado' });
  });

  it('usa el nombre y la historia del calcetín como metadatos', async () => {
    expect(await generateMetadata(props('ejecutivo-gris'))).toMatchObject({
      title: 'Ejecutivo Gris',
      description: expect.stringContaining('tres semanas'),
    });
  });
});
