import Link from 'next/link';

export default function NotFound() {
  return (
    <>
      <h1 className="text-3xl font-bold">Esta sala no existe</h1>
      <p>Como el otro calcetín: la buscamos por todas partes y no apareció.</p>
      <Link href="/" className="underline">← Volver a la entrada</Link>
    </>
  );
}
