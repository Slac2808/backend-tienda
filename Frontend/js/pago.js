const productosEnCarrito = JSON.parse(localStorage.getItem("productos-en-carrito")) || [];
const totalPagar = document.querySelector("#total-pagar");
const formPago = document.querySelector("#pago-form");

if (productosEnCarrito.length === 0) {
    window.location.href = "./carrito.html";
}

// Calcular total
const total = productosEnCarrito.reduce((acc, p) => acc + (p.precio * p.cantidad), 0);
totalPagar.innerText = `$${total.toFixed(2)} USD`;

// Actualización dinámica de la tarjeta
const inputNombre = document.querySelector("#nombre");
const inputTarjeta = document.querySelector("#tarjeta");
const inputVencimiento = document.querySelector("#vencimiento");

const displayNombre = document.querySelector("#card-name-display");
const displayTarjeta = document.querySelector("#card-number-display");
const displayVencimiento = document.querySelector("#card-date-display");

inputNombre.addEventListener("input", (e) => {
    displayNombre.innerText = e.target.value.trim() || "Tu Nombre";
});

inputTarjeta.addEventListener("input", (e) => {
    let val = e.target.value.replace(/\D/g, "");
    let formatted = val.match(/.{1,4}/g)?.join(" ") || "•••• •••• •••• ••••";
    displayTarjeta.innerText = formatted;
});

inputVencimiento.addEventListener("input", (e) => {
    displayVencimiento.innerText = e.target.value.trim() || "MM/AA";
});

formPago.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Pequeña validación visual de carga
    const btn = formPago.querySelector(".boton-pagar");
    const originalText = btn.innerText;
    btn.innerText = "Procesando...";
    btn.disabled = true;

    try {
        const response = await fetch("/api/comprar", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ carrito: productosEnCarrito })
        });

        const data = await response.json();

        if (response.ok) {
            // Vaciar carrito
            localStorage.setItem("productos-en-carrito", JSON.stringify([]));

            Swal.fire({
                title: '¡Pago Exitoso!',
                text: 'Tu compra ha sido procesada y el inventario actualizado.',
                icon: 'success',
                confirmButtonText: 'Genial'
            }).then(() => {
                window.location.href = "./index.html";
            });
        } else {
            throw new Error(data.error || "Error al procesar la compra");
        }
    } catch (error) {
        Swal.fire({
            title: 'Error',
            text: error.message,
            icon: 'error',
            confirmButtonText: 'Reintentar'
        });
        btn.innerText = originalText;
        btn.disabled = false;
    }
});
