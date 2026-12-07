import Link from 'next/link';
import ReportSockForm from '../../components/ReportSockForm';
import { formatDate, getSocks } from '../../lib/socks';

export const metadata = { title: 'Colección' };
// Los datos cambian en tiempo de ejecución (POST), así que no se prerenderiza en el build.
export const dynamic = 'force-dynamic';

// Server Component: lee los datos en el servidor y solo envía HTML; el formulario es la única isla de cliente.
export default async function CalcetinesPage() {
  const socks = await getSocks();
  return (
    <>
      <h1 className="text-3xl font-bold">La colección ({socks.length} {socks.length === 1 ? 'pieza' : 'piezas'})</h1>
      <ul className="space-y-2">
        {socks.map((sock) => (
          <li key={sock.slug}>
            <Link href={`/calcetines/${sock.slug}`} className="underline">{sock.name}</Link> — {sock.color}, perdido el{' '}
            {formatDate(sock.lostAt)}
          </li>
        ))}
      </ul>
      <ReportSockForm />
    </>
  );
}
