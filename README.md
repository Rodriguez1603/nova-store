# NOVA Store

Catálogo interactivo desarrollado con Angular y la API pública de DummyJSON.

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

Publica el contenido de `dist/nova-store/browser` como un sitio estático. La compilación usa rutas relativas para funcionar también en un subdirectorio. Para la entrega, comparte la URL pública del sitio y la del repositorio y mantén el sitio accesible al menos 15 días.

## Decisiones de diseño

- Pantalla de carga minimalista: el isotipo de NOVA se dibuja mientras llega el catálogo real y luego da paso a la tienda.
- Portada y categorías con miniaturas de DummyJSON y acceso directo al catálogo.
- Tarjetas que destacan foto, nombre y precio para facilitar la comparación.
- Búsqueda inmediata, categorías y ordenamiento en una interfaz adaptable.
- Detalle en un diálogo con galería, disponible desde el teclado, para conservar la posición en el catálogo.

