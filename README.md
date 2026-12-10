# Portafolio Web — Fernando Enrique Gómez Rodríguez

Portafolio personal enfocado en **Redes, Infraestructura y Ciberseguridad**, diseñado con una estética de plano técnico (*Blueprint & Cobre*) y desarrollado desde cero sin frameworks externos.

 **Sitio en vivo:** [fernandogr16.github.io/portafolio-web](https://fernandogr16.github.io/portafolio-web/)

![Vista previa del portafolio](assets/img/og-cover.png)

## Características principales

- **Terminal interactiva (CLI):** Simulación estilo Linux / Cisco IOS con comandos funcionales (`help`, `whoami`, `show projects`, `show certs`, `skills`, `ping github`, `sketch`, `clear`), historial con flechas `↑`/`↓` y autocompletado con `Tab`.
- **Calculadora de Subneteo IPv4 (CIDR):** Cálculo en tiempo real de dirección de red, máscara, wildcard, broadcast, rango de hosts útiles, clase/tipo y representación binaria.
- **Catálogo de proyectos filtrable:** Filtro dinámico por categoría (*Redes e Infraestructura*, *Desarrollo Web / VoIP*, *Hardware / IA*) y modal técnico con diagrama de arquitectura de 2 nodos para el despliegue de nube privada en **OpenStack**.
- **Trayectoria y certificaciones verificables:** Línea de tiempo académica y acceso directo en PDF a certificaciones de **Cisco Networking Academy (ITESI)** y **Google**.
- **Diseño accesible y responsivo:** Navegación por teclado, etiquetas ARIA, página `404.html` personalizada con simulación de *traceroute* y soporte para `prefers-reduced-motion`.

## Tecnologías utilizadas

- **Estructura y semántica:** HTML5, datos estructurados JSON-LD (`schema.org/Person`), metadatos Open Graph y Twitter Card.
- **Estilos:** CSS3 moderno (Custom Properties, Grid, Flexbox, animaciones SVG y HUD de coordenadas).
- **Interactividad:** JavaScript Vanilla (ES6+), Canvas 2D para topología de red animada e `IntersectionObserver`.

## Estructura del proyecto

```text
portafolio-web/
├── index.html          # Estructura principal y metadatos SEO
├── 404.html            # Página de error personalizada estilo traceroute
├── README.md           # Documentación del repositorio
├── css/
│   └── styles.css      # Sistema de diseño Blueprint & Cobre
├── js/
│   └── main.js         # Lógica de terminal CLI, calculadora CIDR, filtros y modal
├── assets/
│   └── img/
│       ├── favicon.svg # Ícono vectorial
│       └── og-cover.png# Portada para vistas previas al compartir
└── docs/
    ├── 01_CV_Harvard_Gomez_Rodriguez_Fernando_Enrique.pdf
    └── certs/          # Certificaciones en PDF