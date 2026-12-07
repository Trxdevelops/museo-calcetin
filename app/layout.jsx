import Link from 'next/link';
import './globals.css';

export const metadata = {
  title: { default: 'Museo del Calcetín Perdido', template: '%s · Museo del Calcetín Perdido' },
  description: 'La única colección del mundo dedicada a los calcetines que la lavadora se llevó.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className="mx-auto max-w-2xl space-y-6 p-6">
        <header className="flex justify-between font-bold">
          <Link href="/">🧦 Museo del Calcetín Perdido</Link>
          <nav><Link href="/calcetines">Colección</Link></nav>
        </header>
        <main className="space-y-4">{children}</main>
        <footer>Ningún calcetín fue emparejado durante la creación de esta web.</footer>
      </body>
    </html>
  );
}
