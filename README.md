# Invitación de casamiento

Invitación web con portada adaptable a celulares y pantallas grandes, cuenta regresiva, mapa, música y confirmación de asistencia por WhatsApp o correo electrónico. El sitio usa HTML, CSS y JavaScript. Se publica como un sitio estático, sin compilación ni servidor de aplicación.

## Archivos principales

| Archivo | Función |
| --- | --- |
| `index.html` | Estructura de la invitación, metadatos para compartir y configuración visual de la marca de agua. |
| `evento.json` | Datos del evento, contactos, textos, música, apariencia, partículas y leyenda de la marca de agua. |
| `app.js` | Carga la configuración y controla la cuenta regresiva, el mapa, el formulario, la música y los efectos. |
| `styles.css` | Composición, tipografías, estilos adaptables y presentación de la marca de agua. |
| `favicon.ico`, `alianzas-48.png` | Iconos del sitio. |
| `Cant-Help-Falling-in-Love_Cello+Piano.mp3` | Archivo de audio de la configuración incluida. |

## Vista previa local

Abrí una terminal en la carpeta del proyecto y levantá un servidor HTTP. Si tenés Python 3 en Windows, podés usar este comando.

```powershell
py -3 -m http.server 8000 --bind 127.0.0.1
```

Si tu instalación usa `python` o `python3`, reemplazá `py -3` por ese comando. Abrí [http://127.0.0.1:8000/](http://127.0.0.1:8000/). La página carga `evento.json` mediante una solicitud HTTP, así que abrir `index.html` con doble clic puede impedir que aparezca la invitación. Para validar el JSON desde la misma carpeta, ejecutá `py -3 -m json.tool evento.json`.

## Configuración de `evento.json`

Guardá el archivo como UTF-8, con comillas dobles para claves y textos, valores booleanos `true` o `false` y números con punto decimal. JSON admite la barra invertida como carácter de escape. Para rutas de archivos del sitio, usá barras normales, por ejemplo `"./musica/tema.mp3"`. Evitá comentarios y comas después del último elemento de cada bloque.

La página solicita el archivo de nuevo al recargar. En general, un texto vinculado al HTML y configurado como `""`, `null` o ausente oculta su elemento. Campos como las fechas, los contactos y la fuente de música tienen reglas propias.

### Nombres y textos principales

| Clave | Qué modifica |
| --- | --- |
| `novios.nombre1`, `novios.nombre2` | Nombres de la portada y del título de la pestaña una vez cargado el JSON. |
| `novios.conector` | Signo o palabra entre los nombres, por ejemplo `"&"` o `"y"`. |
| `encabezado` | Línea de invitación que aparece arriba de los nombres. |
| `frase` | Dedicatoria de la sección de detalles. |
| `pie` | Firma al final de la página. El signo `&` recibe un estilo propio. |

El título y la descripción que leen los servicios de vistas previas están en `index.html`. Para personalizar el enlace compartido, editá `<title>`, `meta name="description"`, `og:title` y `og:description`.

### Fecha, lugar y mapa

| Clave en `evento` | Formato y efecto |
| --- | --- |
| `fechaISO` | Fecha y hora de destino de la cuenta regresiva en formato ISO 8601 con zona horaria, por ejemplo `"2027-04-17T19:30:00-03:00"`. |
| `fechaTexto`, `horaTexto` | Rótulos visibles en la portada. Actualizalos junto con `fechaISO` cuando cambie el horario. |
| `mostrarCuentaRegresiva` | Con `false` se oculta el contador. Con `true` y una fecha futura válida se muestran días, horas y minutos. El contador se oculta al llegar la fecha. |
| `lugar`, `direccion` | Nombre del lugar y dirección que se leen en la invitación. |
| `lat`, `lng` | Latitud y longitud en grados decimales. Determinan tanto el marcador como el enlace **Cómo llegar**. Si falta cualquiera de las dos, se oculta el mapa y no aparece el enlace. |
| `zoomMapa` | Nivel inicial de acercamiento. El código usa `14` si se omite. |
| `mapaCredito` | Atribución visible debajo del mapa. Conservá los créditos de los proveedores de cartografía que se utilicen. |
| `vestimenta` | Código de vestimenta. Usá `""` si querés ocultar el renglón completo. |

El mapa interactivo carga al acercarse a la sección de ubicación. Usa MapLibre GL JS 5.6.2 desde jsDelivr y el estilo Positron de OpenFreeMap, con datos de OpenStreetMap. **Cómo llegar** abre Google Maps con las coordenadas y se mantiene disponible si el mapa integrado falla.

### Confirmación de asistencia

| Clave en `confirmacion` | Formato y efecto |
| --- | --- |
| `textoBoton` | Rótulo del botón de la portada y del botón de la barra flotante. |
| `fechaLimite` | Texto informativo que aparece en la portada y en el formulario. El sitio permite abrir y enviar una confirmación después de esa fecha. |
| `canal` | Canal que aparece seleccionado al iniciar, `"whatsapp"` o `"email"`. Si el preferido está vacío o no es válido, se selecciona el primero disponible. |
| `whatsapp` | Número internacional como texto con código de país y área. Usá una cadena de dígitos, sin prefijo `+` ni separadores. Para un celular argentino, incluí `549` seguido del código de área sin `0` y del número sin `15`. Una cadena vacía deshabilita el canal. |
| `email` | Identificador público que entrega FormSubmit al activar el correo destinatario. También admite una dirección de correo para hacer la activación inicial. Una cadena vacía deshabilita el canal. |
| `maxAsistentes` | Límite de asistentes por respuesta. Usá un entero positivo. El valor de respaldo es `20`. El formulario arranca en `1`. |
| `etiquetaNombre`, `ejemploNombre` | Etiqueta y ejemplo del campo para el nombre del invitado o el grupo familiar. |
| `etiquetaCantidad` | Etiqueta del selector de cantidad de asistentes. |
| `textoWhatsapp`, `textoEmail` | Rótulos opcionales del botón de envío y del selector. Por defecto dicen «Enviar por WhatsApp» y «Enviar por correo». |
| `mensajeGracias` | Mensaje que aparece cuando el formulario abre WhatsApp. |

Con ambos contactos configurados, el invitado puede cambiar de canal en el formulario. Si hay uno solo, se usa directamente. Si faltan ambos, el formulario muestra un aviso y oculta el envío.

El formulario prepara un mensaje con el nombre, la cantidad y la fecha y hora local del dispositivo del invitado. WhatsApp abre el mensaje con `wa.me` para que el invitado toque **Enviar**. El canal de correo envía esos mismos datos a FormSubmit desde la página y muestra el resultado del envío.

Para activar un nuevo destinatario, configurá su correo, publicá la invitación, enviá una confirmación de prueba por **Correo** y abrí el enlace de activación que FormSubmit envía a esa casilla. Sustituí el correo en `confirmacion.email` por el identificador que figura en ese mensaje. Publicá el cambio y verificá que una nueva confirmación llegue con el nombre y la cantidad. La dirección deja de aparecer en el JSON publicado, aunque puede seguir en versiones anteriores del repositorio. Consultá la [documentación de envío desde la página](https://formsubmit.co/ajax-documentation).

El estado anterior a esta integración está en el commit `523a7d8d75f3ad6fe22c2590053c3cf008c85789`.

### Música

| Clave en `musica` | Formato y efecto |
| --- | --- |
| `archivo` | URL o ruta relativa al audio. Si cargás otro archivo local, subilo también al repositorio y respetá mayúsculas y minúsculas en el nombre. |
| `youtube` | Alternativa cuando `archivo` está vacío. Admite enlaces de video con `?v=`, `youtu.be/`, `/embed/` o `/shorts/`. El video debe permitir reproducción integrada. |
| `autoplay` | Con `true` el sitio intenta reproducir al cargar y reintenta con una interacción si el navegador bloquea el audio. Con `false` espera el botón de música. |
| `volumen` | Número de `0` a `1`. Por ejemplo, `0.35` equivale al 35 %. El valor de respaldo es `0.22`. |
| `botonActivar`, `botonSilenciar`, `error` | Mensajes del control cuando la música está detenida, en reproducción o presenta un error. |

El audio local tiene prioridad sobre YouTube. Para ocultar el control de música, dejá `archivo` y `youtube` en `""`. Usá un audio que tengas permiso para publicar.

### Apariencia

| Clave en `apariencia` | Formato y efecto |
| --- | --- |
| `tipografiaNombres`, `tipografiaTitulos`, `tipografiaTexto` | Familias de Google Fonts. Se aplican a los nombres, títulos y texto general. Si las fuentes no cargan, se usan las familias de respaldo del navegador. |
| `escalaFuente` | Multiplicador positivo del tamaño base. `1` conserva el tamaño original. |
| `colorFondo`, `colorTexto`, `colorAcento` | Colores de la página en formato CSS, por ejemplo `"#a8844c"`. El acento también se usa en el marcador del mapa. |
| `colorBoton`, `colorTextoBoton` | Fondo y texto de los botones principales. |
| `mapaOpacidad` | Opacidad del marco y del mapa, de `0` a `1`. |
| `animacionFondo` | Con `false` se detiene el movimiento del fondo. El efecto de partículas se controla en su propio bloque. |

### Partículas

| Clave en `particulas` | Formato y efecto |
| --- | --- |
| `cantidad` | Acepta un entero o los niveles `"muy poco"` (10), `"poco"` (22), `"medio"` (40), `"un poco más"` (62) y `"mucho"` (95). Usá `0` para apagar todo el efecto. |
| `color` | Color hexadecimal de seis dígitos, por ejemplo `"#d8b57a"`. El código le agrega opacidad para dibujar los efectos. |
| `opacidad` | Intensidad general de `0` a `1`. |
| `polvo`, `bokeh`, `flares` | Activan, respectivamente, puntos finos, círculos desenfocados y destellos. Poné en `false` cada efecto que quieras quitar. |
| `velocidad` | Acepta `"muy lenta"`, `"lenta"`, `"media"` y `"rápida"`. Controla el desplazamiento del polvo y el bokeh. |

La página respeta la preferencia del dispositivo de reducir el movimiento, desactivando las partículas y las animaciones de CSS.

## Marca de agua

La versión incluida arranca en modo muestra, con una cuadrícula inclinada y la leyenda «Material promocional. No distribuir». La configuración se reparte entre el interruptor y el diseño en `index.html`, y la leyenda en `evento.json`.

### Activar o desactivar

Buscá `MODO_MUESTRA` en el bloque `<script>` al final de `index.html`. Para retirar toda la marca en la versión para invitados, cambiá la línea a:

```js
var MODO_MUESTRA = false
```

Con `true`, se genera una capa fija sobre la invitación, incluidas las secciones que se ven al desplazarse. La capa permite hacer clic o tocar los controles que quedan debajo. Es una marca visual del navegador y cualquier persona que tenga acceso a la página puede quitarla con las herramientas del navegador o leer el contenido publicado.

### Cambiar la leyenda

Editá `marcaAgua.texto` en `evento.json`. Por ejemplo:

```json
"marcaAgua": { "texto": "Material promocional. No distribuir" }
```

La leyenda se muestra en mayúsculas por CSS y se repite en 24 posiciones. La distribución pasa de tres columnas a dos en pantallas angostas. Si querés mostrar solo la cuadrícula, usá `MARCA_AGUA.texto.visible = false` en el objeto de configuración de `index.html` o cambiá el valor de `visible` dentro de su bloque `texto`.

### Ajustar la parte visual

Los valores de esta tabla son los que trae `index.html`. Los valores de `opacidad` van de `0` a `1`. La opacidad general se aplica encima de las opacidades de cada bloque. Las escalas son multiplicadores positivos y las inclinaciones son grados, con signo según el sentido de rotación.

| Clave en `MARCA_AGUA` | Valor incluido | Efecto |
| --- | --- | --- |
| `escala` | `1` | Escala de toda la capa. |
| `opacidad` | `0.8` | Opacidad de toda la capa. |
| `grilla.visible` | `true` | Muestra las dos series de líneas perpendiculares. |
| `grilla.inclinacion` | `65` | Rotación de la cuadrícula. |
| `grilla.escala` | `1.3` | Escala de la cuadrícula. |
| `grilla.opacidad` | `0.07` | Intensidad de las líneas. |
| `grilla.color` | `"#3d3128"` | Color de las líneas. |
| `grilla.grosor` | `1` | Ancho de cada línea, en píxeles antes de escalar. |
| `grilla.separacion` | `150` | Distancia de repetición de las líneas, en píxeles antes de escalar. Usá un valor mayor que el grosor. |
| `texto.visible` | `true` | Muestra la leyenda repetida. |
| `texto.inclinacion` | `-25` | Rotación de la leyenda, independiente de la cuadrícula. |
| `texto.escala` | `1.5` | Escala de la capa de texto. |
| `texto.opacidad` | `0.13` | Intensidad de la leyenda. |
| `texto.color` | `"#3d3128"` | Color de la leyenda. |
| `texto.tamano` | `12` | Tamaño de letra en píxeles antes de escalar. La familia se toma de `apariencia.tipografiaTitulos`. |

## Publicación en GitHub Pages

1. Revisá los datos que querés publicar. El número de WhatsApp de `evento.json` es de ejemplo. En el repositorio público, el JSON queda visible con los nombres, los contactos y la ubicación que cargues. Revisá también la música y el valor de `MODO_MUESTRA`.
2. Enviá la rama `main` al remoto configurado con `git push -u origin main`.
3. En el repositorio, entrá en **Settings → Pages**. En **Build and deployment**, elegí **Deploy from a branch**, seleccioná `main` y `/(root)`, y guardá. Consultá la [guía de publicación desde una rama](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
4. Cuando GitHub indique que la publicación terminó, abrí la URL de **Settings → Pages**. Para este repositorio, la dirección esperada es [https://fxtreme-studios.github.io/invitacion-asistencia/](https://fxtreme-studios.github.io/invitacion-asistencia/).
5. En celular y escritorio, comprobá el mapa y **Cómo llegar**, la cuenta regresiva, la música y ambos canales de confirmación. Verificá que el mensaje preparado llegue al contacto previsto cuando completes el envío.
