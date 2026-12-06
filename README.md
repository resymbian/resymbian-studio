# Resymbian Studio

Sitio en Astro con dos herramientas locales para Nokia Symbian:

- **Imagen y GIF**: recorta, recoloca y escala una imagen dentro de la resolución exacta de
  cualquiera de los 107 Nokia Symbian S60/Symbian^3 de la base de datos. Exporta PNG, JPG o GIF
  animado y muestra la reducción y la parte visible de la imagen.
- **Audio**: convierte a WAV PCM o AAC-LC (ADTS) calculando los ajustes para un tamaño objetivo en KB.

Todo se procesa en el navegador: no hay subida de archivos ni backend.

## Comandos

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/
npm run preview  # sirve la versión compilada
```

## Notas

- Los GIF animados se decodifican y recomponen fotograma a fotograma antes de recortar.
- AAC usa WebCodecs cuando el navegador lo soporta y, si no, un codificador WASM local que se carga
  solo la primera vez que se exporta AAC.
- El listado de pantallas está en `src/data/devices.ts`.
