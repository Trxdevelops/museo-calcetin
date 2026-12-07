// Único Client Component de la app: necesita estado (useState), manejar el envío del formulario
// en el navegador y useRouter() para pedir al servidor la lista actualizada tras el POST.
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ReportSockForm() {
  const router = useRouter();
  const [message, setMessage] = useState(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    try {
      const res = await fetch('/api/socks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.errors?.join('. ') ?? data.error);
      setMessage({ ok: true, text: `«${data.name}» ya forma parte de la colección.` });
      form.reset();
      router.refresh();
    } catch (error) {
      const network = error instanceof TypeError || error instanceof SyntaxError || !error.message;
      setMessage({ ok: false, text: network ? 'No hemos podido contactar con el museo. Inténtalo de nuevo.' : error.message });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <h2 className="text-xl font-bold">Denunciar un calcetín desaparecido</h2>
      <label className="block">Nombre <input name="name" required className="w-full border" /></label>
      <label className="block">Color <input name="color" required className="w-full border" /></label>
      <label className="block">Fecha de desaparición <input name="lostAt" type="date" required className="w-full border" /></label>
      <label className="block">Historia <textarea name="story" required className="w-full border" /></label>
      <button type="submit" disabled={pending} className="border px-4">{pending ? 'Enviando…' : 'Enviar al museo'}</button>
      {message && <p role={message.ok ? 'status' : 'alert'}>{message.text}</p>}
    </form>
  );
}
