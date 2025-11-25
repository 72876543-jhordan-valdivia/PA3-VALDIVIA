// =====================
// PROYECTO TIENDA INDIE
// =====================

// --------- CLASES Y POLIMORFISMO ---------
class Juego {
  constructor(id, nombre, precio, categoria) {
    this.id = id;
    this.nombre = nombre;
    this.precio = precio;
    this.categoria = categoria;
  }
  obtenerPrecioFinal() {
    return this.precio;
  }
}

class JuegoEdicionDeluxe extends Juego {
  constructor(id, nombre, precio, categoria, extra) {
    super(id, nombre, precio, categoria);
    this.extra = extra;
  }
  obtenerPrecioFinal() {
    let recargo = this.precio * 0.15;
    if (this.precio > 70) recargo = this.precio * 0.10;
    return this.precio + recargo;
  }
}

// --------- CATÁLOGO CON NUEVOS JUEGOS ---------
const catalogoJuegos = [
  new Juego(1, "The Binding of Isaac", 59.9, "roguelike"),
  new Juego(2, "Stardew Valley", 39.9, "sandbox"),
  new JuegoEdicionDeluxe(3, "Enter the Dungeon", 79.9, "roguelike", "soundtrack"),
  new Juego(4, "Cult of the Lamp", 29.9, "sandbox")
];

// --------- MAP PARA EL CARRITO ---------
const carrito = new Map();

// PROTOTIPO Cupón
function Cupon(descuentoPorcentaje) {
  this.descuento = descuentoPorcentaje;
}
Cupon.prototype.aplicar = function(total) {
  if (total <= 0) return 0;
  return total - total * (this.descuento / 100);
};

const cuponBienvenida = new Cupon(10);

// --------- ENCAPSULAMIENTO ---------
function crearGestorCarrito() {
  let totalItems = 0;

  function actualizarTotal() {
    totalItems = 0;
    carrito.forEach(info => totalItems += info.cantidad);
  }

  return {
    agregar(juego) {
      const e = carrito.get(juego.id);
      if (e) e.cantidad++;
      else carrito.set(juego.id, { juego, cantidad: 1 });
      actualizarTotal();
      pintarCarrito();
    },
    quitar(id) {
      const e = carrito.get(id);
      if (!e) return;
      e.cantidad--;
      if (e.cantidad <= 0) carrito.delete(id);
      actualizarTotal();
      pintarCarrito();
    },
    vaciar() {
      carrito.clear();
      actualizarTotal();
      pintarCarrito();
    },
    obtenerCantidadTotal() {
      return totalItems;
    },
    obtenerTotalAPagar() {
      let total = 0;
      carrito.forEach(info => total += info.juego.obtenerPrecioFinal() * info.cantidad);
      if (total >= 150) total = cuponBienvenida.aplicar(total);
      return total;
    }
  };
}

const gestorCarrito = crearGestorCarrito();

// --------- DOM ---------
function crearTarjetaJuego(juego) {
  const card = document.createElement("article");
  card.className = "card-juego";
  card.innerHTML = `
    <h3>${juego.nombre}</h3>
    <p class="categoria">${juego.categoria}</p>
    <p class="precio">S/ ${juego.obtenerPrecioFinal().toFixed(2)}</p>
    <button class="btn btn-agregar" data-id="${juego.id}">Agregar al carrito</button>
  `;
  return card;
}

function pintarCatalogo(lista = catalogoJuegos) {
  const cont = document.querySelector("#lista-juegos");
  if (!cont) return;
  cont.innerHTML = "";
  if (lista.length === 0) return (cont.innerHTML = "<p>No hay resultados.</p>");
  lista.forEach(j => cont.appendChild(crearTarjetaJuego(j)));
}

const pintarCarrito = () => {
  const cont = document.querySelector("#items-carrito");
  const totalSpan = document.querySelector("#total-carrito");
  const badge = document.querySelector("#badge-carrito");
  if (!cont) return;
  cont.innerHTML = "";
  for (const [id, info] of carrito) {
    cont.innerHTML += `
      <li>
        <span>${info.juego.nombre} (x${info.cantidad})</span>
        <div class="acciones">
          <button class="btn btn-sm btn-restar" data-id="${id}">-</button>
          <button class="btn btn-sm btn-sumar" data-id="${id}">+</button>
        </div>
      </li>`;
  }
  totalSpan.textContent = "S/ " + gestorCarrito.obtenerTotalAPagar().toFixed(2);
  badge.textContent = gestorCarrito.obtenerCantidadTotal();
};

// --------- EVENTOS ---------
function configurarEventosTienda() {
  const lista = document.querySelector("#lista-juegos");
  if (lista) {
    lista.addEventListener("click", e => {
      const btn = e.target.closest(".btn-agregar");
      if (!btn) return;
      const j = catalogoJuegos.find(x => x.id == btn.dataset.id);
      gestorCarrito.agregar(j);
    });
  }

  const items = document.querySelector("#items-carrito");
  if (items) {
    items.addEventListener("click", e => {
      const add = e.target.closest(".btn-sumar");
      const sub = e.target.closest(".btn-restar");
      if (add) gestorCarrito.agregar(catalogoJuegos.find(j => j.id == add.dataset.id));
      if (sub) gestorCarrito.quitar(Number(sub.dataset.id));
    });
  }

  const btnVaciar = document.querySelector("#btn-vaciar");
  if (btnVaciar) btnVaciar.addEventListener("click", () => gestorCarrito.vaciar());

  const input = document.querySelector("#buscar-juego");
  if (input) {
    input.addEventListener("keyup", () => {
      const texto = input.value.toLowerCase().trim();
      pintarCatalogo(catalogoJuegos.filter(j =>
        j.nombre.toLowerCase().includes(texto) || j.categoria.toLowerCase().includes(texto)
      ));
    });
  }
}

function configurarEventoScroll() {
  const header = document.querySelector(".header");
  if (!header) return;
  window.addEventListener("scroll", () =>
    header.classList.toggle("header--scrolled", window.scrollY > 50)
  );
}

function configurarEventosFormulario() {
  const form = document.querySelector("form");
  if (!form) return;
  form.addEventListener("focusin", e => {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) e.target.classList.add("input-focus");
  });
  form.addEventListener("focusout", e => {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) e.target.classList.remove("input-focus");
  });
  form.addEventListener("submit", e => {
    e.preventDefault();
    alert("Gracias por tu mensaje. 😄");
  });
}

// --------- CONTADOR HH:MM:SS ---------
function cuentaRegresiva(segundos) {
  if (segundos < 0) return;
  const span = document.querySelector("#contador-oferta");
  if (span) {
    const h = Math.floor(segundos / 3600);
    const m = Math.floor((segundos % 3600) / 60);
    const s = segundos % 60;
    span.textContent = 
      String(h).padStart(2, "0") + ":" +
      String(m).padStart(2, "0") + ":" +
      String(s).padStart(2, "0");
  }
  setTimeout(() => cuentaRegresiva(segundos - 1), 1000);
}

// --------- INIT ---------
function init() {
  pintarCatalogo();
  pintarCarrito();
  configurarEventosTienda();
  configurarEventoScroll();
  configurarEventosFormulario();
  const spanOferta = document.querySelector("#contador-oferta");
  if (spanOferta) cuentaRegresiva(86400); // 24h
}

window.addEventListener("load", init);