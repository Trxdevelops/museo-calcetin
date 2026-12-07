// Next exige 'use client' en global-error: sustituye al layout raíz cuando este falla y recibe reset().
'use client';

export default function GlobalError({ reset }) {
  return (
    <html lang="es">
      <body>
        <h1>Se ha inundado el museo</h1>
        <button onClick={reset}>Achicar agua y reintentar</button>
      </body>
    </html>
  );
}
