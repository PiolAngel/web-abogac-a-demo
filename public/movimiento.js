const cabecera = document.querySelector('.cabecera');
const botonMenu = document.querySelector('.menu-boton');
const menu = document.querySelector('#menu-principal');
const enlaces = Array.from(menu.querySelectorAll('a'));
const secciones = enlaces.map((enlace) => document.querySelector(enlace.hash));
const desdeElFinal = secciones.slice().reverse();
const vistaMovil = window.matchMedia('(max-width: 699px)');
let seccionElegida = null;

cabecera.classList.add('menu-listo');
botonMenu.hidden = false;

function mostrarMenu(abierto) {
  botonMenu.setAttribute('aria-expanded', String(abierto));
}

botonMenu.addEventListener('click', () => {
  mostrarMenu(botonMenu.getAttribute('aria-expanded') === 'false');
});

for (const enlace of [...enlaces, document.querySelector('.hero .contacto')]) {
  enlace.addEventListener('click', (evento) => {
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;

    evento.preventDefault();
    const hash = enlace.hash;
    const seccion = document.querySelector(hash);
    if (vistaMovil.matches) mostrarMenu(false);

    if (location.hash !== hash) history.pushState(null, '', hash);
    elegirSeccion(hash);
    const destino = hash === '#inicio' ? document.querySelector('h1') : seccion;
    destino.focus({ preventScroll: true });
    const margen = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    window.scrollTo({ top: hash === '#inicio' ? 0 : window.scrollY + seccion.getBoundingClientRect().top - margen });
  });
}

cabecera.addEventListener('keydown', (evento) => {
  if (evento.key !== 'Escape' || botonMenu.getAttribute('aria-expanded') !== 'true') return;

  mostrarMenu(false);
  botonMenu.focus();
});

vistaMovil.addEventListener('change', () => mostrarMenu(false));

function elegirSeccion(hash) {
  const indice = enlaces.findIndex((enlace) => enlace.hash === hash);
  seccionElegida = secciones[indice] ?? null;
  solicitarActualizacion();
}

function seguirDesplazamiento() {
  seccionElegida = null;
}

function actualizarSeccionActiva() {
  const linea = cabecera.getBoundingClientRect().bottom + 24;
  const alFinal = window.scrollY > 0 &&
    window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const visible = alFinal ? desdeElFinal[0] :
    desdeElFinal.find((seccion) => seccion.getBoundingClientRect().top <= linea);
  const activa = seccionElegida ?? visible;
  const enlaceActivo = enlaces[secciones.indexOf(activa)] ?? enlaces[0];
  if (enlaceActivo.hasAttribute('aria-current')) return;

  menu.querySelector('[aria-current]')?.removeAttribute('aria-current');
  enlaceActivo.setAttribute('aria-current', 'location');
}

let actualizacionPendiente = false;
function solicitarActualizacion() {
  if (actualizacionPendiente) return;

  actualizacionPendiente = true;
  requestAnimationFrame(() => {
    actualizacionPendiente = false;
    actualizarSeccionActiva();
  });
}

window.addEventListener('scroll', solicitarActualizacion, { passive: true });
window.addEventListener('resize', solicitarActualizacion);
window.addEventListener('hashchange', () => elegirSeccion(location.hash));
window.addEventListener('wheel', seguirDesplazamiento, { passive: true });
window.addEventListener('touchmove', seguirDesplazamiento, { passive: true });
window.addEventListener('keydown', (evento) => {
  if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(evento.key)) {
    seguirDesplazamiento();
  }
});
elegirSeccion(location.hash);

const botonCopiar = document.querySelector('#copiar-correo');
const correo = document.querySelector('#correo-contacto');
const estadoCopia = document.querySelector('#estado-copia');

if (botonCopiar) {
  botonCopiar.hidden = false;
  botonCopiar.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(correo.textContent.trim());
      estadoCopia.textContent = 'Correo copiado.';
    } catch {
      const rango = document.createRange();
      rango.selectNodeContents(correo);
      const seleccion = window.getSelection();
      seleccion.removeAllRanges();
      seleccion.addRange(rango);
      estadoCopia.textContent = 'Correo seleccionado. Podés copiarlo desde el menú de tu dispositivo.';
    }
  });
}

const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)');

if (!movimientoReducido.matches && 'IntersectionObserver' in window) {
  const entradas = new IntersectionObserver((elementos, observador) => {
    for (const elemento of elementos) {
      if (!elemento.isIntersecting) continue;

      elemento.target.classList.add('entrada-visible');
      observador.unobserve(elemento.target);
    }
  }, { threshold: 0.15 });

  document.querySelectorAll('[data-entrada]').forEach((elemento) => entradas.observe(elemento));
}
