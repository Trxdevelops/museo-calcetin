# Museo del Calcetín Perdido

Todo el mundo lo ha vivido alguna vez: entran dos calcetines en la lavadora y sale uno. Este proyecto es un pequeño museo dedicado a esos calcetines que nunca volvieron. Cada pieza de la colección tiene un nombre, un color, la fecha en que desapareció y una historia, casi siempre trágica y un poco ridícula. Quien visite la web puede recorrer la colección, abrir la ficha de cada calcetín y denunciar una nueva desaparición desde un formulario. Está hecho con Next.js usando el App Router, React en JavaScript y Tailwind CSS.

## Cómo ejecutarlo

Después de clonar el repositorio basta con instalar las dependencias con `npm install` y arrancar el servidor de desarrollo con `npm run dev`, que deja la web disponible en http://localhost:3000. Los tests se ejecutan con `npm test` y el linter con `npm run lint`. Para probar la versión de producción hay que compilar con `npm run build` y después arrancarla con `npm start`.

## Cómo está organizado

La carpeta `app` contiene las rutas. En su raíz están el layout principal, que pinta la cabecera y el pie, la portada, la página de error 404 general y la página de error que Next muestra si falla el propio layout. Dentro de `app/calcetines` vive la sala del museo: tiene su propio layout anidado, la página con la lista de calcetines y el formulario, y una página de error con un botón para reintentar. La ficha de cada calcetín es una ruta dinámica, `app/calcetines/[slug]`, que genera su título y descripción a partir del calcetín y que, si el calcetín no existe, muestra un aviso propio diciendo que sigue en la lavadora.

El API está en `app/api/socks`. Fuera de `app` quedan el formulario, que es el único componente propio y está en `components/ReportSockForm.jsx`, la lógica de datos y validación en `lib/socks.js`, la función que usan las páginas para pedir datos al API en `lib/api.js`, y los tests en la carpeta `tests`.

## Servidor y cliente

Todas las páginas y layouts son componentes de servidor. Cuando alguien abre la colección o una ficha, la página pide los datos al propio API con `fetch` desde el servidor y sin caché, de modo que siempre muestra lo último que se ha guardado. Si el API responde que el calcetín no existe, la página llama a `notFound()`, y si responde con cualquier otro error, lo lanza para que lo recoja la página de error de la sala. Al navegador solo llega HTML.

El único componente que se ejecuta en el navegador es el formulario, y por eso es el único que lleva la directiva `'use client'`. Lo necesita porque guarda estado, responde al envío del formulario y, cuando el calcetín se ha guardado, pide al servidor que vuelva a pintar la lista con `router.refresh()`. Las dos páginas de error también son de cliente, pero no por decisión propia: Next obliga a que lo sean porque funcionan como límites de error de React y reciben una función para reintentar.

## El API

Una petición GET a `/api/socks` devuelve la colección completa con el código 200. Para añadir un calcetín se envía un POST a esa misma ruta con un JSON que lleve el nombre, el color, la fecha de desaparición en formato año, mes y día, y la historia. Si todo va bien, la respuesta es un 201 con el calcetín creado y una cabecera `Location` que apunta a su dirección. Si el cuerpo no se declara como JSON, la respuesta es un 415; si se declara pero no se puede leer, un 400; si algún campo no pasa la validación, un 422 con la lista de errores; y si ya existe un calcetín con ese nombre, un 409. Por último, una petición GET a `/api/socks/` seguida del identificador de un calcetín devuelve ese calcetín con un 200, o un 404 si no está en el museo.

La validación recorta los espacios sobrantes, exige que estén todos los campos, limita el nombre a 60 caracteres, el color a 30 y la historia a 500, comprueba que la fecha exista de verdad y no esté en el futuro, y genera el identificador a partir del nombre quitando tildes y signos.

## Dónde se guardan los datos

En producción los calcetines se guardan en una base de datos Redis de Upstash, contratada desde el Marketplace de Vercel con el plan gratuito. Es necesaria porque en Vercel cada página y cada ruta del API se ejecutan como funciones independientes que no comparten memoria, así que sin una base de datos común los calcetines nuevos se perderían. La primera vez que se consulta la colección se cargan los cuatro calcetines iniciales, y al añadir uno nuevo se usa una operación de Redis que solo escribe si ese calcetín no existía, lo que evita duplicados. Cuando no hay credenciales de Redis, como ocurre al ejecutar los tests, los datos se guardan en memoria. Para usar la base de datos real en local hay que descargar las variables de entorno con `vercel env pull .env.local`.

## Tests

Los tests usan Vitest y Testing Library. Comprueban los casos límite de la validación, todos los códigos de respuesta del API, el comportamiento de la colección y de la ficha cuando el API responde bien, cuando responde que no existe y cuando falla, y el formulario tal como lo usaría una persona: rellenándolo y enviándolo para ver el mensaje de éxito, los errores de validación, el aviso cuando no hay conexión y el botón desactivado mientras se envía.

## Declaración de uso de IA

Este proyecto se ha desarrollado con ayuda de Claude, de Anthropic, a través de Claude Code. La herramienta generó la estructura, el código, los tests y este documento a partir de instrucciones detalladas sobre los requisitos y la rúbrica. El resultado se comprobó ejecutando los tests, el linter y la compilación, y probando a mano las páginas y el API tanto en local como en producción.

## URL de producción

La web está desplegada en Vercel y se puede visitar en https://museo-calcetin.vercel.app.
