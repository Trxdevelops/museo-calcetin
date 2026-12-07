import Link from 'next/link';

export default function SockNotFound() {
  return (
    <>
      <h1 className="text-3xl font-bold">Este calcetín sigue en la lavadora</h1>
      <p>Aún no ha llegado al museo. Prueba a mirar detrás del tambor.</p>
      <Link href="/calcetines" className="underline">← Volver a la colección</Link>
    </>
  );
}
