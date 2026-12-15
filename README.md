# Edgerunners — Mission Kit (`edgerunners-mission-kit`)

Módulo para **Foundry VTT 12** con el contenido del Mission Kit adaptado a **Cyberpunk RED** completo y al motor **Edgerunners 2070**: manuales, aventuras, pregenerados, PNJ, arsenal y escenas.

## Qué hace

**Contenido** (nueve compendios)
- **Resúmenes y ayudas:** resumen de reglas (siete páginas, 25 tablas) y guía visual de Night City 2076 con seis páginas de imagen, incluida «VD de las armas». Ambos se agrupan en «Ayudas del sistema». Los jugadores pueden leerlos.
- **Guía del DJ**, **Libro de reglas** y **Manual del edgerunner**: los dos manuales del Mission Kit, por apartados.
- **Aventuras:** Karaoke Night y The Jacket, para el DJ. The Jacket contiene revelaciones del anime.
- **Escenas y mapas:** 29 escenas, todas visibles en la barra de navegación.
- **Arsenal y hackeos rápidos:** objetos nativos de RED con capacidades del motor (armas inteligentes, de potencia y tecnológicas, munición inteligente mejorada, ciberequipo, neuropuertos…).
- **Pregenerados y PNJ:** siete personajes con el equipo de sus folios y los PNJ de las aventuras.
- **Dispositivos hackeables** de las aventuras (cámaras, foco, ascensor y la torreta del AV), para la consola «Red 2070» del motor.

**Asistente «Preparar Mission Kit»**
- Se abre al activar el módulo o desde su configuración. Cada parte se elige con una casilla, que indica si está completa, parcial o sin importar.
- Solo crea lo que falta: conserva los cambios de la mesa, aunque se renombren o muevan los documentos.
- Respeta los permisos nativos de Foundry: los resúmenes son para todos y el resto, solo para el DJ.

## Dependencias

| Tipo | Paquete | Versión |
|---|---|---|
| Plataforma | Foundry VTT | 12 (verificado 12.343) |
| Sistema | Cyberpunk RED – Core (`cyberpunk-red-core`) | v0.92.4 o posterior compatible |
| Módulo obligatorio | Edgerunners 2070 (`edgerunners-2070`) | 0.6.0 o posterior |
| Módulo obligatorio (a través del motor) | libWrapper (`lib-wrapper`) | cualquiera compatible con V12 |

**Se integra con (opcionales):**
- `cyberpunk-tr-esp`: traducción de los compendios de RED.
- `cyberpunk-red-core-esp`: libro básico en castellano para consulta.

**Lo usan:** `cyberpunk-generador`, de forma opcional, para la tienda de la «Partida de Edgerunners».

## Instalación

Desde el ZIP de la release, o desde la URL del manifiesto mientras el repositorio esté público:

```
https://github.com/Ellyjah/edgerunners-mission-kit/releases/latest/download/module.json
```

Para actualizar, cierra el mundo y haz una copia de seguridad antes de sustituir el módulo. Al volver a abrir el mundo, el asistente añade solo lo que falte. Detalles en `INSTALL.txt`; historial en `CHANGELOG.md`.

Versión 1.5.4: el resumen visual contiene Sistema, Combate, Daño y heridas, Netrunning y Ciberequipo y Humanidad, en ese orden. La detección general conserva cualquier copia existente. Para sustituir una copia antigua, el DJ puede borrarla manualmente y volver a importar Resúmenes y ayudas. Las nuevas importaciones de ambos journals van a Ayudas del sistema.
