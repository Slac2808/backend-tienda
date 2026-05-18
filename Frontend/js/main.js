let productos = [];

fetch("/productos")
    .then(response => response.json())
    .then(data => {
        productos = data;
        cargarProductos(productos);
    });

const contenedorProductos = document.querySelector("#contenedor-productos");
const botonesCategorias = document.querySelectorAll(".boton-categoria");
const tituloPrincipal = document.querySelector("#titulo-principal");
let botonesAgregar = document.querySelectorAll(".producto-agregar");
const numerito = document.querySelector("#numerito");
const inputBusqueda = document.querySelector("#input-busqueda");

botonesCategorias.forEach(boton => boton.addEventListener("click", () => {
    aside.classList.remove("aside-visible");
}));

// Lógica de Búsqueda
inputBusqueda.addEventListener("input", (e) => {
    const term = e.target.value.toLowerCase();
    
    // Filtrar por término de búsqueda
    let productosFiltrados = productos.filter(p => {
        const nombre = (p.titulo || p.nombre || "").toLowerCase();
        return nombre.includes(term);
    });

    // Mantener el filtro de categoría activo si no es "todos"
    const activeBtn = document.querySelector(".boton-categoria.active");
    if (activeBtn && activeBtn.id !== "todos") {
        productosFiltrados = productosFiltrados.filter(p => p.categoria.id === activeBtn.id);
    }
    
    cargarProductos(productosFiltrados);
});

// 🔥 FUNCIÓN QUE FALTABA
function cargarProductos(productosElegidos) {

    contenedorProductos.innerHTML = "";

    productosElegidos.forEach(producto => {

        const div = document.createElement("div");
        div.classList.add("producto");
        div.innerHTML = `
            <img class="producto-imagen" src="${producto.imagen}" alt="${producto.titulo}">
            <div class="producto-detalles">
                <h3 class="producto-titulo">${producto.titulo}</h3>
                <p class="producto-precio">$${producto.precio}</p>
                <p class="producto-inventario" style="font-size: 0.9rem; margin-top: -0.5rem; color: #666; margin-bottom: 1rem;">Disponibles: ${producto.inventario}</p>
                <button class="producto-agregar" id="${producto.id}">Agregar</button>
            </div>
        `;

        contenedorProductos.append(div);
    });

    actualizarBotonesAgregar();
}

// 🔥 FILTRO CORREGIDO (dinámico)
botonesCategorias.forEach(boton => {
    boton.addEventListener("click", (e) => {

        botonesCategorias.forEach(b => b.classList.remove("active"));
        e.currentTarget.classList.add("active");

        if (e.currentTarget.id !== "todos") {
            const categoriaBuscada = e.currentTarget.id;
            const productosFiltrados = productos.filter(p => p.categoria.id === categoriaBuscada);
            tituloPrincipal.innerText = e.currentTarget.innerText;
            cargarProductos(productosFiltrados);
        } else {
            tituloPrincipal.innerText = "Todos los productos";
            cargarProductos(productos);
        }

    });
});

function actualizarBotonesAgregar() {
    botonesAgregar = document.querySelectorAll(".producto-agregar");

    botonesAgregar.forEach(boton => {
        boton.addEventListener("click", agregarAlCarrito);
    });
}

let productosEnCarrito = JSON.parse(localStorage.getItem("productos-en-carrito")) || [];

function agregarAlCarrito(e) {

    const idBoton = e.currentTarget.id;
    const productoAgregado = productos.find(p => p.id === idBoton);

    if(productosEnCarrito.some(p => p.id === idBoton)) {
        const index = productosEnCarrito.findIndex(p => p.id === idBoton);
        productosEnCarrito[index].cantidad++;
    } else {
        productoAgregado.cantidad = 1;
        productosEnCarrito.push(productoAgregado);
    }

    actualizarNumerito();
    localStorage.setItem("productos-en-carrito", JSON.stringify(productosEnCarrito));
}

function actualizarNumerito() {
    let total = productosEnCarrito.reduce((acc, p) => acc + p.cantidad, 0);
    numerito.innerText = total;
}