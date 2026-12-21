# NOVA Store

Catálogo interactivo desarrollado con Angular y la API pública de DummyJSON, con detalle de producto y reservación para recoger en tienda.

## Ejecutar

Requisitos: Node.js 22.12+ o 24 y npm.

```sh
npm ci
npm start
```

Abre http://localhost:4200.

## Compilar y publicar

```sh
npm run build
```

Publica el contenido de `dist/nova-store/browser` como un sitio estático. La aplicación usa rutas (`/producto/:id`, `/reservar/:id`, `/reservas`), así que el servidor debe responder `index.html` en cualquier ruta; `vercel.json` ya lo configura.

## Estructura

```
src/app
├── app.ts / app.html        Encabezado, buscador, pie y <router-outlet>
├── app.routes.ts            Rutas de la aplicación
├── data/                    Modelo, servicios y disponibilidad simulada
├── loader/                  Pantalla de carga
├── catalog/                 Catálogo y tarjeta de producto
├── product/                 Página de detalle
└── reservation/             Reservación y "Mis reservas"
```

## Segunda prueba: cambios

- Tarjetas con descripción, calificación, descuento, existencias y dos acciones claras: ver detalle y reservar.
- Detalle en su propia página con URL, galería, precio con ahorro, especificaciones, opiniones y productos relacionados. Al volver, el catálogo conserva filtros y posición.
- Reservación en tres pasos: cantidad, fecha y horario (disponibilidad simulada), resumen y confirmación con código. Las reservas se guardan en el navegador y se pueden cancelar en "Mis reservas".
- El ámbar se reserva para la acción principal de cada pantalla; el azul para marca y acciones secundarias; el verde para estados positivos.

## Decisiones de diseño

- Pantalla de carga minimalista: el isotipo de NOVA se dibuja mientras llega el catálogo real y luego da paso a la tienda.
- Portada y categorías con miniaturas de DummyJSON y acceso directo al catálogo.
- Tarjetas que destacan foto, nombre y precio para facilitar la comparación.
- Búsqueda inmediata, categorías y ordenamiento en una interfaz adaptable.
- Detalle en una página propia para poder compartir el enlace de un producto y usar el botón Atrás del navegador.

