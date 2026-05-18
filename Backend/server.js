require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();

const path = require("path");

app.use(cors());
app.use(express.json());

// Servir archivos estáticos del Frontend
app.use(express.static(path.join(__dirname, "../Frontend")));

// 🔌 conexión MySQL
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT
});

db.connect(err => {
    if (err) {
        console.log("❌ Error conexión:", err);
    } else {
        console.log("✅ Conectado a MySQL 'tienda en linea'");
    }
});

// 🔥 endpoint productos
app.get("/productos", (req, res) => {
    const sql = `
        SELECT 
            p.id_string AS id,
            p.nombre AS titulo,
            p.imagen_principal AS imagen,
            p.precio,
            c.nombre AS categoria_nombre,
            c.id_frontend AS categoria_id,
            COALESCE(i.cantidad_disponible, 0) AS inventario
        FROM productos p
        JOIN categorias c ON p.id_categoria = c.id_categoria
        LEFT JOIN inventario i ON p.id_producto = i.id_producto
        WHERE p.activo = 1
    `;

    db.query(sql, (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).send(err);
        }

        const productos = result.map(p => ({
            id: p.id,
            titulo: p.titulo,
            imagen: p.imagen,
            precio: parseFloat(p.precio),
            inventario: p.inventario,
            categoria: {
                id: p.categoria_id,
                nombre: p.categoria_nombre
            }
        }));

        res.json(productos);
    });
});

// 🔥 endpoints de administración

app.get("/api/admin/stats", (req, res) => {
    const sql = `
        SELECT 
            (SELECT COUNT(*) FROM pedido) AS total_pedidos,
            (SELECT SUM(total) FROM pedido) AS total_ventas
    `;
    db.query(sql, (err, result) => {
        if (err) return res.status(500).send(err);
        res.json({
            total_pedidos: result[0].total_pedidos || 0,
            total_ventas: result[0].total_ventas || 0
        });
    });
});

app.get("/api/admin/inventario", (req, res) => {
    const sql = `
        SELECT 
            p.id_producto, 
            p.nombre, 
            p.precio, 
            p.imagen_principal AS imagen,
            i.cantidad_disponible AS stock
        FROM productos p
        LEFT JOIN inventario i ON p.id_producto = i.id_producto
        WHERE p.activo = 1
    `;
    db.query(sql, (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result);
    });
});

app.put("/api/admin/inventario", (req, res) => {
    const { id_producto, cantidad } = req.body;
    if (!id_producto || cantidad === undefined) {
        return res.status(400).json({ error: "Faltan datos requeridos" });
    }

    const checkSql = "SELECT * FROM inventario WHERE id_producto = ?";
    db.query(checkSql, [id_producto], (err, results) => {
        if (err) return res.status(500).send(err);

        if (results.length > 0) {
            const updateSql = "UPDATE inventario SET cantidad_disponible = ? WHERE id_producto = ?";
            db.query(updateSql, [cantidad, id_producto], (err) => {
                if (err) return res.status(500).send(err);
                res.json({ message: "Inventario actualizado exitosamente" });
            });
        } else {
            const insertSql = "INSERT INTO inventario (id_producto, cantidad_disponible) VALUES (?, ?)";
            db.query(insertSql, [id_producto, cantidad], (err) => {
                if (err) return res.status(500).send(err);
                res.json({ message: "Inventario registrado exitosamente" });
            });
        }
    });
});

app.post("/api/comprar", (req, res) => {
    const { carrito } = req.body;
    if (!carrito || carrito.length === 0) {
        return res.status(400).json({ error: "El carrito está vacío" });
    }

    let total = 0;
    carrito.forEach(item => {
        total += item.precio * item.cantidad;
    });

    db.query("INSERT INTO pedido (total, estado) VALUES (?, 'Completado')", [total], (err, result) => {
        if (err) return res.status(500).send(err);
        
        const id_pedido = result.insertId;

        carrito.forEach(item => {
            const getProdSql = "SELECT id_producto FROM productos WHERE id_string = ?";
            db.query(getProdSql, [item.id], (err, rows) => {
                if (!err && rows.length > 0) {
                    const real_id = rows[0].id_producto;
                    
                    db.query("INSERT INTO pedido_detalle (id_pedido, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)",
                        [id_pedido, real_id, item.cantidad, item.precio]);
                    
                    db.query("UPDATE inventario SET cantidad_disponible = cantidad_disponible - ? WHERE id_producto = ?",
                        [item.cantidad, real_id]);
                }
            });
        });

        res.json({ message: "Compra realizada con éxito", id_pedido });
    });
});

app.post("/api/admin/productos", (req, res) => {
    const { nombre, precio, id_categoria, imagen_principal } = req.body;
    if (!nombre || !precio || !id_categoria) {
        return res.status(400).json({ error: "Faltan datos requeridos" });
    }

    // Generar un id_string simple basado en el nombre
    const id_string = nombre.toLowerCase().replace(/\s+/g, '-') + '-' + Math.floor(Math.random() * 1000);

    const sql = "INSERT INTO productos (id_string, nombre, imagen_principal, precio, id_categoria, activo) VALUES (?, ?, ?, ?, ?, 1)";
    db.query(sql, [id_string, nombre, imagen_principal || './img/placeholder.jpg', precio, id_categoria], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json({ message: "Producto creado", id_producto: result.insertId });
    });
});

// ✏️ Actualizar precio de un producto
app.put("/api/admin/productos/:id/precio", (req, res) => {
    const { id } = req.params;
    const { precio } = req.body;

    if (!precio || isNaN(precio) || parseFloat(precio) < 0) {
        return res.status(400).json({ error: "Precio inválido" });
    }

    const sql = "UPDATE productos SET precio = ? WHERE id_producto = ?";
    db.query(sql, [parseFloat(precio), id], (err, result) => {
        if (err) return res.status(500).send(err);
        if (result.affectedRows === 0) return res.status(404).json({ error: "Producto no encontrado" });
        res.json({ message: "Precio actualizado exitosamente", nuevo_precio: parseFloat(precio) });
    });
});

app.delete("/api/admin/productos/:id", (req, res) => {
    const { id } = req.params;
    
    // Eliminamos del inventario primero si existe para evitar problemas, aunque con soft delete en productos igual es buena practica
    db.query("DELETE FROM inventario WHERE id_producto = ?", [id], (err) => {
        if (err) return res.status(500).send(err);
        
        // Usamos Soft Delete (activo = 0) para no romper el historial de compras y carritos
        db.query("UPDATE productos SET activo = 0 WHERE id_producto = ?", [id], (err) => {
            if (err) return res.status(500).send(err);
            res.json({ message: "Producto eliminado (inactivo)" });
        });
    });
});

const os = require("os");

const PORT = 3000;
app.listen(PORT, "0.0.0.0", () => {
    const networkInterfaces = os.networkInterfaces();
    let localIp = "localhost";

    Object.keys(networkInterfaces).forEach((interfaceName) => {
        networkInterfaces[interfaceName].forEach((iface) => {
            if (iface.family === "IPv4" && !iface.internal) {
                localIp = iface.address;
            }
        });
    });

    console.log(`🚀 Servidor iniciado exitosamente`);
    console.log(`💻 Local:   http://localhost:${PORT}`);
    console.log(`📱 Celular: http://${localIp}:${PORT}`);
    console.log(`\n(Asegúrate de que tu celular esté conectado al mismo Wi-Fi que esta PC)`);
});
