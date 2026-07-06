//Inicializacion en el DOM HTML
document.addEventListener('DOMContentLoaded', () => {
    BibliotecaVisual.iniciar();
});


window.BibliotecaVisual = {

    // Extraer 2 colores por imagen
    _extraerColoresResplandor: (elementoImg, funcionRetorno) => {
        const alternativa = () => funcionRetorno('rgba(255,255,255,0.55)', 'rgba(255,255,255,0.25)');

        try {
            const fuente = elementoImg.currentSrc || elementoImg.src;
            const sonda = new Image();
            sonda.crossOrigin = 'anonymous';

            sonda.onload = () => {
                try {
                    const tamanio = 40; // reducimos la imagen para muestrear rápido
                    const lienzo = document.createElement('canvas');
                    lienzo.width = tamanio;
                    lienzo.height = tamanio;
                    const contexto = lienzo.getContext('2d');
                    contexto.drawImage(sonda, 0, 0, tamanio, tamanio);

                    const { data: datos } = contexto.getImageData(0, 0, tamanio, tamanio);
                    const agrupaciones = {};

                    for (let i = 0; i < datos.length; i += 4) {
                        const rojo = datos[i], verde = datos[i + 1], azul = datos[i + 2], alfa = datos[i + 3];
                        if (alfa < 128) continue;

                        //se descartan tonos blancos y negros
                        const maximo = Math.max(rojo, verde, azul), minimo = Math.min(rojo, verde, azul);
                        const luminosidad = (maximo + minimo) / 2;
                        const saturacion = maximo === minimo ? 0 : (maximo - minimo) / (255 - Math.abs(2 * luminosidad - 255));
                        if (luminosidad < 20 || luminosidad > 235) continue;

                        //se agrupan colores similares
                        const clave = [Math.round(rojo / 24), Math.round(verde / 24), Math.round(azul / 24)].join(',');
                        if (!agrupaciones[clave]) agrupaciones[clave] = { r: 0, g: 0, b: 0, conteo: 0, sat: saturacion };
                        agrupaciones[clave].r += rojo;
                        agrupaciones[clave].g += verde;
                        agrupaciones[clave].b += azul;
                        agrupaciones[clave].conteo += 1;
                    }

                    const ordenados = Object.values(agrupaciones)
                        .map(grupo => ({
                            r: Math.round(grupo.r / grupo.conteo),
                            g: Math.round(grupo.g / grupo.conteo),
                            b: Math.round(grupo.b / grupo.conteo),
                            puntuacion: grupo.conteo * (0.4 + grupo.sat) //se prioriza frecuencia + saturación
                        }))
                        .sort((a, b) => b.puntuacion - a.puntuacion);

                    if (!ordenados.length) return alternativa();

                    const c1 = ordenados[0];
                    const c2 = ordenados.find(c => Math.abs(c.r - c1.r) + Math.abs(c.g - c1.g) + Math.abs(c.b - c1.b) > 90) || ordenados[Math.min(1, ordenados.length - 1)];

                    funcionRetorno(
                        `rgba(${c1.r}, ${c1.g}, ${c1.b}, 0.65)`,
                        `rgba(${c2.r}, ${c2.g}, ${c2.b}, 0.35)`
                    );
                } catch (error) {
                    // getImageData puede fallar
                    alternativa();
                    //Prueba en consola
                    console.log(funcionRetorno);
                }
            };

            sonda.onerror = alternativa;
            sonda.src = fuente;
            //Prueba en consola
            console.log(funcionRetorno);
        } catch (error) {
            alternativa();
            //Prueba en consola
            console.log(funcionRetorno);
        }
    },

    iniciar: () => {
        document.querySelectorAll('[data-carousel]').forEach(carrusel => {
            const diapositivas = carrusel.querySelector('.slides');
            const imagenesReales = Array.from(diapositivas.querySelectorAll('img'));
            const total = imagenesReales.length;

            if (total === 0) return;

            //se clona el primer y último slide en cada extremo para hacer el loop
            const primerClon = imagenesReales[0].cloneNode(true);
            const ultimoClon = imagenesReales[total - 1].cloneNode(true);
            primerClon.setAttribute('data-clone', 'true');
            ultimoClon.setAttribute('data-clone', 'true');

            diapositivas.appendChild(primerClon);
            diapositivas.insertBefore(ultimoClon, imagenesReales[0]);

            // index=1 es primera imagen real, index 0 es el clon de la ultima diapositiva
            let indice = 1;
            let estaReiniciando = false;

            const establecerTransicionHabilitada = (habilitada) => {
                diapositivas.style.transition = habilitada ? '' : 'none';
            };

            const actualizar = () => {
                diapositivas.style.transform = `translateX(-${indice * 100}vw)`;
            };

            //se posiciona el carrusel en la primer imagen sin animar
            establecerTransicionHabilitada(false);
            actualizar();
            void diapositivas.offsetWidth; //se fuerza el cambio antes de reactivar la transición
            establecerTransicionHabilitada(true);

            const irA = (nuevoIndice) => {
                if (estaReiniciando) return;
                indice = nuevoIndice;
                actualizar();
            };

            // --- Reproducción automática ---
            const INTERVALO_AUTOREPRODUCCION = 4000; //4 seg entre cada avance
            let temporizadorAutoreproduccion = null;

            const iniciarAutoreproduccion = () => {
                detenerAutoreproduccion();
                temporizadorAutoreproduccion = setInterval(() => {
                    irA(indice + 1);
                }, INTERVALO_AUTOREPRODUCCION);
            };

            const detenerAutoreproduccion = () => {
                if (temporizadorAutoreproduccion) {
                    clearInterval(temporizadorAutoreproduccion);
                    temporizadorAutoreproduccion = null;
                }
            };

            // Pausamos al pasar el mouse por encima y reanudamos al salir
            carrusel.addEventListener('mouseenter', detenerAutoreproduccion);
            carrusel.addEventListener('mouseleave', iniciarAutoreproduccion);

            iniciarAutoreproduccion();

            // Aseguramos que los botones estén dentro del contenedor actual
            const botonSiguiente = carrusel.querySelector('.next');
            const botonAnterior = carrusel.querySelector('.prev');
            if (botonSiguiente) {
                botonSiguiente.onclick = (evento) => {
                    evento.stopPropagation();
                    irA(indice + 1);
                    iniciarAutoreproduccion(); //se reinicia el conteo por interactuar manual
                };
            }
            if (botonAnterior) {
                botonAnterior.onclick = (evento) => {
                    evento.stopPropagation();
                    irA(indice - 1);
                    iniciarAutoreproduccion();
                };
            }

            // Al terminar la animación, si se queda sobre un clon, salta sin transición a la imagen real equivalente
            diapositivas.addEventListener('transitionend', (evento) => {
                if (evento.propertyName !== 'transform') return;

                if (indice === total + 1 || indice === 0) {
                    estaReiniciando = true;
                    establecerTransicionHabilitada(false);
                    indice = indice === total + 1 ? 1 : total;
                    actualizar();
                    void diapositivas.offsetWidth;
                    establecerTransicionHabilitada(true);
                    estaReiniciando = false;
                }
            });

            // Evento para abrir el modal al hacer clic en imagen
            carrusel.addEventListener('click', (evento) => {
                if (evento.target.tagName === 'IMG') {
                    const imagenClickeada = evento.target;
                    detenerAutoreproduccion();

                    const modal = document.createElement('div');
                    modal.className = 'vlib-modal';
                    modal.style.display = 'flex';

                    const imagenModal = document.createElement('img');
                    imagenModal.src = imagenClickeada.src;
                    imagenModal.alt = imagenClickeada.alt || '';
                    modal.appendChild(imagenModal);

                    modal.onclick = () => {
                        modal.remove();
                        iniciarAutoreproduccion(); //se reanuda al cerrar el modal
                    };
                    document.body.appendChild(modal);

                    //se calculan los colores dominantes de la imagen y se aplican como brillo
                    window.BibliotecaVisual._extraerColoresResplandor(imagenClickeada, (resplandorFuerte, resplandorSuave) => {
                        modal.style.setProperty('--glow-color-1', resplandorFuerte);
                        modal.style.setProperty('--glow-color-2', resplandorSuave);
                        modal.classList.add('vlib-modal--glow-ready');
                    });
                }
            });
        });
    }
};