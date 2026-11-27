# Portfolio v2 · Teo Carrero Valls

Versión 2 de mi portfolio: **https://teocarrero.github.io/portfolio-v2/**

(La versión 1, más sobria, sigue en [`portfolio`](https://github.com/teocarrero/portfolio).)

Soy estudiante de 2º de ASIX en La Salle Gràcia. Esta web está hecha **a mano con HTML, CSS y JavaScript puro**: sin frameworks, sin librerías y sin build. Todo lo que se mueve está programado desde cero.

## Qué hay dentro

- **Arranque tipo BIOS** y cursor personalizado.
- **Globo 3D** en `canvas` (puntos en espiral de Fibonacci + arco de Sant Feliu a Dublín) que se puede arrastrar.
- **Nube 3D de tecnologías** que reacciona al ratón.
- **Simulador de red estilo CCNA**: haz ping entre equipos, mira cómo baja el TTL al cruzar el router y corta cables para ver `Destination Host Unreachable` (búsqueda de ruta con BFS).
- **Simulador IoT**: ESP32 + DHT11 → broker MQTT → Home Assistant, con automatización del ventilador con histéresis.
- **Terminal interactiva** (`help`, `neofetch`, `ping`, `traceroute`, `nmap`, historial, Tab…).
- **Paleta de comandos** con `Ctrl/⌘ + K`.
- **ES / CA**, 4 temas de color, modo CRT y algún secreto (pista: Konami).
- Respeta `prefers-reduced-motion` y pausa los efectos cuando no se ven.

## Estructura

```
index.html
assets/style.css
assets/app.js
```

Se abre directamente con doble clic en `index.html`, o con GitHub Pages.
