const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();

app.use(cors());
app.use(express.json());

// 🔌 conexión MySQL
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root",
    database: "tienda_online"
});

db.connect(err => {
    if (err) {
        console.log("❌ Error conexión:", err);
    } else {
        console.log("✅ Conectado a MySQL");
    }
});

// 🔥 endpoint productos (CORREGIDO)
app.get("/productos", (req, res) => {
    const sql = `
        SELECT 
            id_producto AS id,
            nombre AS titulo,
            imagen_principal AS imagen,
            precio,
            id_categoria
        FROM productos
        WHERE activo = 1
    `;

    db.query(sql, (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).send(err);
        }

        const productos = result.map(p => ({
            id: p.id.toString(),
            titulo: p.titulo,
            imagen: p.imagen,
            precio: p.precio,
            categoria: {
                id: p.id_categoria.toString(),
                nombre: "abrigos" // temporal
            }
        }));

        res.json(productos);
    });
});

app.listen(3000, () => {
    console.log("🚀 Servidor en http://localhost:3000");
});