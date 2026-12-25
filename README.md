# LOPsar Hub

Portal y herramientas para rodajes. Sitio: https://lopsar.github.io/LOPsarHub/

- `index.html`: portada, acceso y buscador.
- `kit/apps.js`: catálogo. Para sumar una app, agrega una línea aquí y crea su carpeta con `index.html` y `app.js`.
- `kit/info.js`: puestos, etapas, pasos de uso y relaciones de cada app. Alimenta la portada, la guía y «Sigue con».
- `kit/kit.js`: cuenta, guardado en Firestore, rodaje activo, compartir, fotos, PDF y Excel.
- `kit/kit.css`: sistema visual.
- `sw.js`: permite abrir las apps sin señal después de la primera visita.

## Datos en Firestore (proyecto inventario-tai)

- `users/{uid}/h_{app}/{id}`: datos privados de cada persona.
- `hub_shared/{id}`: rodajes compartidos y todo lo que les pertenece (`owner`, `members`).
- Las colecciones que se mueven al compartir están en `DATA`, en `kit/apps.js`.

El protocolo Bluetooth de la app Luces se basa en la documentación de NeewerLite (MIT, © 2021 Xu Lian).
Nanlite: protocolo documentado por vmedea. Aputure y amaran: Bluetooth Mesh estándar (`luces/malla.js`) con el mensaje 0x26 documentado por wesbos/amaran-BLE-control (MIT) y ESP-LIGHTING-DESK. Una marca nueva se agrega en `luces/marcas.js`.
