# 1.5.10 — 2026-12-15 · escala del Nomad V

- Al arrastrar el Nomad V de Wrench al mapa, la nueva loseta ocupa 3 × 6 casillas. Conserva la proporción de la ilustración original. Las losetas ya colocadas conservan su tamaño.

# 1.5.9 — 2026-12-15 · VD de las armas

- El resumen visual incorpora «06 · VD de las armas», con las tablas de ataque normal y fuego automático por distancia. Selecciona «Resúmenes y ayudas» en «Preparar Mission Kit» para añadirla a una guía que ya está en el mundo.
- Actualiza también **Edgerunners 2070 a 0.9.2** para corregir la recarga de las dos recámaras de la Satara de Maven desde su ficha.

# 1.5.8 — 2026-12-15 · Nomad V de Wrench

- El Nomad V sustituye la furgoneta original de Wrench. Es un objeto de tipo vehículo con el perfil básico de coche compacto de RED. Si Wrench ya está en el mundo, selecciona «Personajes pregenerados» en «Preparar Mission Kit» para aplicar la sustitución a su ficha.
- El objeto usa la ilustración cenital aportada por el director. El DJ puede arrastrarlo desde la sección de vehículos de Wrench a una escena para colocar esa misma imagen como loseta de 2 × 4 casillas.

# 1.5.7 — 2026-11-17 · preparación pendiente de los pregenerados

- Corrección H02 de la auditoría global de Codex. Si una importación se interrumpe después de crear un personaje y antes de prepararlo (armas cargadas y Humanidad inicial elegida), el siguiente intento completa esa preparación en lugar de dar el personaje por conservado.
- Los actores llevan una marca de preparación pendiente desde que se crean hasta que se preparan. Las fichas ya preparadas, aunque se editen en partida, no se tocan.

# 1.5.6 — 2026-11-17 · muros y luces de Karaoke Night

- «Mapa · Bouncing Benny’s»: 24 muros, 8 puertas y 12 luces, con nivel de oscuridad 0,8.
- «Mapa · Aparcamiento de Rancho Coronado»: 4 luces y nivel de oscuridad 1.
- Hechos por el director en su mundo y copiados con las mismas coordenadas (misma geometría de escena). Llegan al importar la escena en un mundo nuevo; una escena ya importada se conserva tal cual.

# 1.5.5 — 2026-11-17 · carpetas en verde

- Las carpetas del Kit (mundo y compendios) usan el verde de la paleta Edgerunners (`#70b931`) en lugar del rojo de RED, que queda para el Core.
- Al volver a preparar el Kit en un mundo, las carpetas del Kit que conserven el rojo anterior pasan a verde; un color elegido por el DJ no se toca.

# 1.5.4 — Ayudas del sistema

- Resumen visual con cinco páginas de imagen, en el orden aportado y con nombres sin numeración añadida.
- Ambos journals de ayudas en Ayudas del sistema, dentro del compendio y al importarlos al mundo.
- Se utiliza la detección general de contenidos.

# 1.5.3 — 2026-11-11

- Imágenes de alta calidad de los siete pregenerados (aportadas por el director):
  - ficha: la ilustración completa, en `assets/pregens/<nombre>.webp` (1600 px de alto como máximo);
  - token: solo el retrato, recortado de la ilustración nueva, circular con fondo blanco y borde negro, a 400 px (antes 150 px). Conserva el nombre de archivo, así que los tokens ya colocados y los actores importados lo muestran sin reimportar.
- Sin más cambios.

# 1.5.2 — 2026-11-11

- Ventana «Preparar Mission Kit» con la paleta de Edgerunners, la de las hojas 2070 (amarillo, lima, verde y negro), en lugar del carmesí. Mismo diseño y opciones; el botón de importar usa el degradado con texto negro.
- Sin más cambios.

# 1.5.1 — 2026-11-11

- Corrige un error de la 1.5.0 en el importador: los pregenerados y los PNJ se colocaban todos en una carpeta «07 · Pregenerados y PNJ» en lugar de en «01 · Pregenerados», «02 · Karaoke Night · PNJ» y «03 · The Jacket · PNJ». Los dispositivos siguen en su subcarpeta de cada aventura. Escenas, objetos y journals no estaban afectados.
- Sin más cambios: compendios y contenidos idénticos a 1.5.0.

# 1.5.0 — 2026-11-11

- Dispositivos hackeables de las aventuras, para la consola «Red 2070» del motor 0.6.0: cámara de la puerta trasera (Karaoke Night, VD 8), foco industrial (VD 6), cámara de seguridad maltrecha (VD 9), ascensor de mantenimiento averiado (VD 9) y torreta del AV (VD 12) en The Jacket. Se importan con su aventura, en la subcarpeta «Dispositivos» de sus PNJ.
- La torreta del AV se puede controlar: al hackearla, el jugador del netrunner recibe la propiedad de su ficha y dispara con la tirada normal de RED (base 12 en Armas pesadas, 6d6, CdT 1, tres disparos). Al liberarla desde la consola recupera sus permisos. El Kit no indica su tabla de VD: usa la de fusil de asalto.
- «Perro del infierno», como en el libro básico, en lugar de «Sabueso» en los ejemplos de arquitecturas de neuropuerto.
- Nota del DJ en Adam Smasher: el regenerador de hielo personal no está automatizado.
- Requiere Edgerunners 2070 0.6.0.

# 1.4.1 — 2026-11-08

- Todas las escenas se muestran en la barra de navegación, para cambiar de escena desde la propia barra (petición del director). En el compendio, las 29 escenas tienen marcada «Mostrar en la barra de navegación».
- El asistente importa las escenas con esa opción marcada, aunque siguen sin activarse.
- En los mundos donde ya se importaron, el DJ activo la marca automáticamente una sola vez al iniciar. Solo cambia esa opción; el resto de cada escena se conserva.
- Sin más cambios: el resto de compendios, contenidos y mecánicas son idénticos a 1.4.0.

# 1.4.0 — 2026-11-08

- Nuevo resumen de reglas: siete páginas,25 tablas y800 celdas.
- Guía visual original de Night City2076 como journal de imagen en el mismo compendio.
- Casilla «Resúmenes y ayudas», sola o combinada con otras partes; lectura para jugadores y ubicación en la raíz del módulo.
- Detección completa/parcial de las siete selecciones y125 documentos. Reconoce importaciones manuales y conserva documentos renombrados o movidos.
- Reimportar añade solo lo que falta, preservando fichas, inventario, notas, objetos y escenas. No crea carpetas vacías ni reconfigura escenas existentes.
- Pruebas en Foundry12.343/REDv0.92.4/motor0.5.4: importación completa, repetición sin cambios y recuperación exacta de siete documentos ausentes.
- Sin cambios en las mecánicas del motor ni en los compendios de actores, objetos, aventuras y escenas.

# Revisión1.4.0-preview.3 — sin publicar

- Detección completa/parcial para todas las selecciones y los125 documentos.
- Reconoce procedencia de importaciones manuales y conserva documentos renombrados o movidos.
- Repetir no crea carpetas vacías ni modifica vínculos de escenas ya existentes.

# Revisión1.4.0-preview.2 — sin publicar

- Guía visual original de Night City2076 añadida al compendio del resumen.
- Casilla Resúmenes y ayudas: importa ambas entradas, solas o con otras partes.
- Detecta importaciones parciales y conserva los cambios del DJ.
- La selección exclusiva crea únicamente esos dos journals, sin añadir la guía del DJ.

# Revisión1.4.0-preview.1 — sin publicar

- Resumen compartido de reglas: un journal en la raíz, siete páginas y25 tablas.
- Nueva selección de importación; aventuras y resto de permisos conservados.
- Guía e instrucciones actualizadas; cifras internas de cobertura ajustadas a los documentos actuales.
- Instalación provisional enV12 para revisión visual antes de commit, push y release.

# Cambios

## 1.3.0 — 2026-11-06 (P03H, revisión de estructura)

Reorganización completa según la revisión del director (REV-ESTRUCTURA-20261106).

- **Journals por apartados, no por página del PDF (MK-01):** The Jacket, el Manual, «Cómo jugar» y las tarjetas se reconstruyen por apartados del libro. Los apartados cortos de un mismo bloque se agrupan; ninguna frase queda partida entre páginas. De 363 páginas se pasa a 157.
- **Títulos limpios y sin números delante (MK-02):** Foundry ya numera las páginas.
- **Sin facsímiles ni cotejos (MK-03):** se retiran las 169 imágenes de páginas del PDF y sus journals.
- **Sin folios de pregenerados (MK-04)**, sin índices duplicados ni «cobertura» (MK-05): el compendio de inicio queda en una «Guía del DJ».
- **Sin texto del proceso (MK-06):** ni «Fuente: PDF», ni avisos repetidos, ni notas de trabajo. Las referencias «página N» del Libro de reglas y de The Jacket son ahora enlaces al apartado.
- **PNJ (MK-07):** las páginas de PNJ enlazan a su actor y conservan solo rol, ciberequipo y rasgos; los valores están en la ficha. Las notas de los PNJ se limpian igual.
- **Orden de capítulos correlativo (MK-08).**
- **Escenas (MK-10):** nombres revisados, orden de juego y una carpeta por aventura (más «Escenas comunes») al importar y dentro del compendio. Las ilustraciones conservan en la pestaña de escenas la numeración de su archivo («1.5 · Recepción de Honest Stan’s»), como guía para el DJ; la barra superior muestra el nombre sin número.
- **Ajustes posteriores:** la etiqueta de The Jacket en el selector dice «spoilers del anime»; tres remisiones de The Jacket al Libro de reglas (páginas 11, 15 y 19) son ahora enlaces a su apartado.
- **Carpetas en los compendios (MK-11):** actores por aventura y objetos por tipo.
- **Notas de los PJ (MK-12):** solo las diferencias propias de cada personaje.


## 1.2.0 — 2026-11-06

- Nombre e ID del paquete: Edgerunners — Mission Kit (`edgerunners-mission-kit`).
- Migración de referencias, rutas, marcas de importación y ajustes guardados; conserva los IDs y las modificaciones del DJ.
- Retirada de la carpeta anterior de compendios únicamente si está vacía.
- Mismo contenido y mecánicas de la 1.1.1. Auditoría independiente en Foundry 12.343, RED v0.92.4 y motor 0.5.1: 927 objetos válidos, 48 ataques y 1.331 enlaces correctos.

## 1.1.1 — 2026-11-05 (P03F, prueba real en producción)

- **Rol activo de los actores (CA-26):** las fichas importadas mostraban vacío el recuadro «Rol». RED solo lo rellena cuando se añade un rol a un actor que ya existe. Ahora los 21 actores con rol traen definido su rol activo.
- **Rol de red de los netrunners (CA-26):** Bluescreen, Netrunner enemigo y Rocky Erikson traen también su rol de red, para que las acciones de red nativas de RED no pidan configurarlo antes de usarlas.
- Probado en la V12 real: activación y desactivación desde el gestor de módulos, con dependencias y recarga.

## 1.1.0 — 2026-11-05 (P03F)

Corrige los hallazgos de la auditoría de la 1.0.0 y añade un selector de importación. Lo preparó Claude por orden del director, con Codex no disponible.

### Correcciones
- **Precios de armas (CA-20):** 10 armas tenían el precio genérico de RED en lugar del coste del libro. Se corrigen en el catálogo y en las fichas: Yukimura 500, Shingen 1.000, Unity 500, Zhuo 1.000, Crusher 1.000, Lexington 1.000, Omaha 500, Burya 1.000, Grad 500 y Nekomata 1.000.
- **Ataques cuerpo a cuerpo de PNJ (CA-21):** cinco PNJ no podían atacar cuerpo a cuerpo porque les faltaba la habilidad. Ahora atacan con la base del perfil: Gonk de Maelstrom y Stingball 12, Matón de Rocky 11, Gonk edgerunner 13 y Gonk Valentino 10.
- **AudioVox de Thorn (CA-22):** el +2 a tocar instrumento ahora se aplica (13). La habilidad recupera su nombre canónico y se sigue mostrando como «Tocar instrumento (guitarra)».
- **Icono de los hackeos rápidos (CA-23):** se sustituye un icono que no existía por uno de Foundry.
- **`INSTALL.txt` (CA-24):** actualizado.
- **Restos editoriales (CA-25):** se retiran las casillas impresas de las transcripciones de cuatro perfiles de The Jacket. El esquema de Karaoke Night muestra ahora las fases y los números de página.
- **Preparación de armas (I-3):** la preparación de recámaras ya no se ejecuta dos veces durante la importación.

### Novedades
- **Ventana «Preparar Mission Kit»**, con la paleta del Kit y selección múltiple de manual de reglas, manual del edgerunner, pregenerados, arsenal, Karaoke Night y The Jacket.
  - Se abre al DJ al activar el módulo.
  - También se abre desde la configuración del módulo y desde el botón de ajustes.
  - Indica qué partes están ya en el mundo.
- **Aviso en la ficha de cada pregenerado** con las diferencias respecto al folio impreso (EMP derivada y roles de RED completo).
- **Compatibilidad:** admite cualquier versión posterior del motor (≥ 0.5.1) y de RED (≥ v0.92.4). Foundry queda limitado a la 12, igual que el motor.

### Compatibilidad de la API
`importBundle({adventure, includeLibrary, humanity})`, la forma de la 1.0, sigue funcionando. Se añade `importBundle({parts:[…], humanity})`.

## 1.0.0 — 2026-11-05 (P03E)

Primera versión completa, preparada por Codex: 38 journals / 363 páginas, 22 actores, 47 objetos y 29 escenas.
