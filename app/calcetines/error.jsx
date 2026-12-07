// Next exige 'use client' en error.jsx: es un Error Boundary de React y recibe reset(), que se ejecuta en el navegador.
'use client';

import { useEffect } from 'react';

export default function CalcetinesError({ error, reset }) {
  useEffect(() => console.error(error), [error]);
  return (
    <>
      <h1 className="text-3xl font-bold">La lavadora se ha atascado</h1>
      <p>Algo ha fallado al cargar la colección.{error.digest && ` (Ref.: ${error.digest})`}</p>
      <button onClick={reset} className="border px-4">Centrifugar de nuevo</button>
    </>
  );
}
