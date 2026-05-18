// Frontend/js/admin.js

const API_URL = "/api/admin";

document.addEventListener('DOMContentLoaded', () => {
    cargarEstadisticas();
    cargarInventario();

    // Lógica de búsqueda para el panel de administración
    const searchInput = document.getElementById('admin-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const rows = document.querySelectorAll('#inventory-tbody tr');
            
            rows.forEach(row => {
                // Se ocultan o muestran las filas según el texto contenido
                if (row.textContent.toLowerCase().includes(term)) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        });
    }
});

async function cargarEstadisticas() {
    try {
        const response = await fetch(`${API_URL}/stats`);
        const data = await response.json();
        
        document.getElementById('total-pedidos').textContent = data.total_pedidos || 0;
        
        // Formatear moneda, si viene null desde BD la DB, se usa 0
        const ventas = (data.total_ventas && data.total_ventas !== null) ? parseFloat(data.total_ventas) : 0;
        document.getElementById('total-ventas').textContent = `$${ventas.toFixed(2)}`;
    } catch (error) {
        console.error('Error cargando estadísticas:', error);
        document.getElementById('total-pedidos').textContent = 'Error';
        document.getElementById('total-ventas').textContent = 'Error';
    }
}

async function cargarInventario() {
    const tbody = document.getElementById('inventory-tbody');
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Cargando inventario...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/inventario`);
        const productos = await response.json();
        
        tbody.innerHTML = '';
        
        productos.forEach(producto => {
            const tr = document.createElement('tr');
            
            // Si el stock es null (nunca se ha registrado), mostramos 0
            const stockActual = producto.stock !== null ? producto.stock : 0;
            const precio = parseFloat(producto.precio).toFixed(2);
            
            tr.innerHTML = `
                <td>#${producto.id_producto}</td>
                <td>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <img src="${producto.imagen}" alt="${producto.nombre}" style="width: 40px; height: 40px; border-radius: 4px; object-fit: cover;">
                        ${producto.nombre}
                    </div>
                </td>
                <td>
                    <div class="stock-controls">
                        <span style="font-weight:600; opacity:.6;">$</span>
                        <input type="number" min="0" step="0.01" class="stock-input precio-input" id="precio-${producto.id_producto}" value="${precio}" style="width:80px;">
                        <button class="btn-save btn-precio" onclick="guardarPrecio(${producto.id_producto})" title="Guardar precio">💾 Precio</button>
                    </div>
                </td>
                <td>
                    <div class="stock-controls">
                        <button class="btn-icon" onclick="cambiarStock(${producto.id_producto}, -1)">-</button>
                        <input type="number" min="0" class="stock-input" id="stock-${producto.id_producto}" value="${stockActual}">
                        <button class="btn-icon" onclick="cambiarStock(${producto.id_producto}, 1)">+</button>
                    </div>
                </td>
                <td>
                    <button class="btn-save" onclick="guardarStock(${producto.id_producto})">Guardar Stock</button>
                    <button class="btn-danger" onclick="eliminarProducto(${producto.id_producto})">Eliminar</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error cargando inventario:', error);
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: #ef4444;">Error al cargar el inventario.</td></tr>';
    }
}

async function guardarStock(idProducto) {
    const inputId = `stock-${idProducto}`;
    const inputElement = document.getElementById(inputId);
    const nuevaCantidad = parseInt(inputElement.value);

    if (isNaN(nuevaCantidad) || nuevaCantidad < 0) {
        mostrarToast('Por favor, ingresa una cantidad válida (0 o mayor).', true);
        return;
    }

    try {
        const response = await fetch(`${API_URL}/inventario`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id_producto: idProducto,
                cantidad: nuevaCantidad
            })
        });

        if (response.ok) {
            mostrarToast('Inventario actualizado exitosamente.');
            // Opcional: Recargar o simplemente dejar el valor
            // cargarInventario(); 
        } else {
            mostrarToast('Error al actualizar el inventario.', true);
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarToast('Error de conexión.', true);
    }
}

async function guardarPrecio(idProducto) {
    const inputElement = document.getElementById(`precio-${idProducto}`);
    const nuevoPrecio = parseFloat(inputElement.value);

    if (isNaN(nuevoPrecio) || nuevoPrecio < 0) {
        mostrarToast('Por favor, ingresa un precio válido (mayor o igual a 0).', true);
        return;
    }

    try {
        const response = await fetch(`${API_URL}/productos/${idProducto}/precio`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ precio: nuevoPrecio })
        });

        if (response.ok) {
            mostrarToast(`✅ Precio actualizado a $${nuevoPrecio.toFixed(2)}`);
            // Marcar visualmente el input como guardado
            inputElement.style.borderColor = '#10b981';
            setTimeout(() => { inputElement.style.borderColor = ''; }, 2000);
        } else {
            mostrarToast('Error al actualizar el precio.', true);
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarToast('Error de conexión.', true);
    }
}

function mostrarToast(mensaje, esError = false) {
    const toast = document.getElementById('toast');
    toast.textContent = mensaje;
    
    if (esError) {
        toast.style.backgroundColor = '#ef4444'; // Rojo para error
    } else {
        toast.style.backgroundColor = '#10b981'; // Verde para éxito
    }
    
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Lógica de +/- Stock
function cambiarStock(idProducto, cambio) {
    const input = document.getElementById(`stock-${idProducto}`);
    let valor = parseInt(input.value) || 0;
    valor += cambio;
    if (valor < 0) valor = 0;
    input.value = valor;
    // Autoguardar
    guardarStock(idProducto);
}

// Lógica Modal Nuevo Producto
function abrirModalProducto() {
    document.getElementById('modal-producto').classList.add('show');
}

function cerrarModalProducto() {
    document.getElementById('modal-producto').classList.remove('show');
    document.getElementById('form-producto').reset();
}

async function crearProducto(e) {
    e.preventDefault();
    const nombre = document.getElementById('prod-nombre').value;
    const precio = document.getElementById('prod-precio').value;
    const id_categoria = document.getElementById('prod-categoria').value;
    const imagen_principal = document.getElementById('prod-imagen').value;

    try {
        const response = await fetch(`${API_URL}/productos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, precio, id_categoria, imagen_principal })
        });
        
        if (response.ok) {
            mostrarToast('Producto creado exitosamente');
            cerrarModalProducto();
            cargarInventario();
        } else {
            mostrarToast('Error al crear el producto', true);
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarToast('Error de conexión', true);
    }
}

async function eliminarProducto(idProducto) {
    if (!confirm('¿Estás seguro de que deseas eliminar este producto?')) return;

    try {
        const response = await fetch(`${API_URL}/productos/${idProducto}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            mostrarToast('Producto eliminado exitosamente');
            cargarInventario();
        } else {
            mostrarToast('Error al eliminar producto', true);
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarToast('Error de conexión', true);
    }
}
