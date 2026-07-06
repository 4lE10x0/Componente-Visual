# 🎠 Carrusel Full-Screen con Resplandor Dinámico

**Estudiante:** Edwin Alexis Esperanza Chavez
**Verano 2026 Programacion Web** **Hora: 10:00 - 13:00**

Con diferentes librerias externas se pueden hacer diferentes tipos de carruseles, que funcionan perfectamente para cualquier web, pero cuando alguien tiene idea de usar carruseles grandes para un sitio web llamativo, para eso se desarrollo este carrusel de imágenes a pantalla completa, que fuera de que cuenta con un **loop infinito**, **autoreproducción**, este contiene un **modal de vista ampliada** que calcula los colores dominantes de cada imagen para generar un efecto de resplandor (*glow*) alrededor de ella al hacer clic.

## 📌 ¿Qué problema resuelve?

Mostrar galerías de imágenes de forma inmersiva (a todo el ancho y alto de la pantalla) es algo común en portafolios, landing pages y sitios de fotografía, pero la mayoría de soluciones existentes:

- Requieren librerías externas pesadas (Swiper, Slick, etc.) para algo que puede resolverse en JS puro.
- No ofrecen loop infinito real (sin "salto" visible al llegar al final).
- No ofrecen una vista ampliada atractiva de cada imagen.

Este componente resuelve estos tres puntos en **HTML, CSS y JavaScript vanilla**, sin dependencias externas:

- 🔁 Loop infinito real usando clonado de slides (técnica de "infinite carousel").
- ⏱️ Autoreproducción configurable que se pausa al pasar el mouse.
- 🖱️ Navegación manual con flechas.
- 🔍 Modal de imagen ampliada con **resplandor de color dinámico**, calculado en tiempo real analizando los píxeles de la imagen mediante `canvas`.
- 📱 Diseño responsivo, con ajustes específicos para pantallas táctiles.

---

## 🖼️ Capturas de pantalla

Carrusel en pantalla completa:
![carrusel funcionando](https://i.postimg.cc/QxfQK8TK/Captura-de-pantalla-2026-07-05-134510.png)

> Modal con resplandor dinámico según los colores de la imagen:
>
> ![Modal con glow](https://i.postimg.cc/1zG46Bd3/Captura-de-pantalla-2026-07-05-140618.png)

> Consola del navegador (sin errores, extracción de color en ejecución):
>
> ![Consola](https://i.postimg.cc/2yZdg67y/Captura-de-pantalla-2026-07-05-162841.png)

---

## 📦 Instalación

No requiere `npm`, `build tools` ni dependencias externas. Solo copia los archivos del proyecto dentro de tu proyecto HTML respetando esta estructura de carpetas:

```
tu-proyecto/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
└── img/
    ├── imagen1.jpg
    ├── imagen2.jpg
    └── ...
```

Luego, dentro del `<head>`, incluye la hoja de estilos:

```html
<link rel="stylesheet" href="css/style.css">
```

Y preferiblemente al principio del `<body>`, incluye el script:

```html
<script src="js/app.js"></script>
```

> ⚠️ El componente usa `crossOrigin = 'anonymous'` para leer los píxeles de las imágenes con `canvas`. Si tus imágenes están en un dominio externo, ese servidor debe permitir CORS, o el resplandor usará un color por defecto.

---

## 🚀 Uso

### 1. Estructura HTML mínima

El carrusel se activa mediante el atributo `data-carousel`. Dentro debe existir un contenedor `.slides` con las imágenes, y (opcionalmente) los botones de navegación `.prev` y `.next`:

```html
<div class="carousel" data-carousel>
    <div class="slides">
        <img src="img/foto1.jpg" alt="Descripción de la imagen 1">
        <img src="img/foto2.jpg" alt="Descripción de la imagen 2">
        <img src="img/foto3.jpg" alt="Descripción de la imagen 3">
    </div>
    <button class="nav prev">❮</button>
    <button class="nav next">❯</button>
</div>
```

### 2. Inicialización

El componente se expone globalmente como `BibliotecaVisual`. Debes llamarlo una vez el DOM esté listo:

```html
<script src="js/app.js"></script>
<body>
    <!--resto del codigo-->
</body>
```

El archivo `app.js` inicializa el componente

```js
document.addEventListener('DOMContentLoaded', () => {
    BibliotecaVisual.iniciar();
});

//Resto del codigo...
```

`iniciar()` busca **todos** los elementos con `data-carousel` en la página, así que puedes tener más de un carrusel:

```html
<div class="carousel" data-carousel>
    <!-- carrusel 1 -->
</div>

<div class="carousel" data-carousel>
    <!-- carrusel 2, se inicializa igual con una sola llamada a iniciar() -->
</div>
```

### 3. Ejemplo completo (`index.html`)

```html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Carrusel Full-Screen</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    <script src="js/app.js"></script>
    <div class="carousel" data-carousel>
        <div class="slides">
            <img src="img/paisaje1.jpg" alt="Atardecer en el Coliseo">
            <img src="img/paisaje2.jpg" alt="Imagen 2">
            <img src="img/paisaje3.jpg" alt="Imagen 3">
        </div>
        <button class="nav prev">❮</button>
        <button class="nav next">❯</button>
    </div>
</body>
</html>
```

### 4. Interacción con las imágenes

- Al hacer clic sobre cualquier imagen del carrusel, se abre un **modal** con la imagen ampliada.
- El modal calcula automáticamente los dos colores dominantes de la imagen y los aplica como resplandor (`box-shadow` animado):

```js
window.BibliotecaVisual._extraerColoresResplandor(imagenClickeada, (resplandorFuerte, resplandorSuave) => {
    modal.style.setProperty('--glow-color-1', resplandorFuerte);
    modal.style.setProperty('--glow-color-2', resplandorSuave);
    modal.classList.add('vlib-modal--glow-ready');
});
```

- Para cerrar el modal, basta con hacer clic en cualquier parte de él.

### 5. Personalizar el intervalo de autoreproducción

Dentro de `app.js`, puedes ajustar cada cuántos milisegundos avanza el carrusel automáticamente modificando esta constante:

```js
const INTERVALO_AUTOREPRODUCCION = 4000; // 4 segundos entre cada avance
```

---

## ⚙️ Comportamiento técnico

| Característica | Detalle |
|---|---|
| Loop infinito | Se clona la primera y última imagen en cada extremo para simular un desplazamiento continuo sin saltos visuales. |
| Autoreproducción | Se pausa automáticamente al pasar el mouse sobre el carrusel (`mouseenter`) y se reanuda al salir (`mouseleave`). |
| Navegación manual | Los botones `.prev` y `.next` reinician el temporizador de autoreproducción al usarse. |
| Extracción de color | Se muestrea la imagen en un `canvas` de 40x40px, se descartan tonos muy claros/oscuros, y se agrupan colores similares para encontrar los dos tonos dominantes más representativos. |
| Responsivo | En pantallas de hasta 768px, las flechas de navegación son semi-visibles por defecto (no dependen de `hover`) y el resplandor del modal se reduce para mejorar el rendimiento en móviles. |
---

## 📝 Notas
- Si `getImageData` falla (por ejemplo, por restricciones de CORS con imágenes de otro dominio), se aplica automáticamente un color de resplandor por defecto en tono blanco.