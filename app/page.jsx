import Link from 'next/link';

export default function Home() {
  return (
    <>
      <h1 className="text-3xl font-bold">Bienvenido al Museo del Calcetín Perdido</h1>
      <p>Entran dos a la lavadora, sale uno. Aquí recordamos a los que nunca volvieron.</p>
      <Link href="/calcetines" className="underline">Visitar la Sala de los Desparejados →</Link>
    </>
  );
}
