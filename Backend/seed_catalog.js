const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root",
    database: "tienda en linea",
    port: 3306
});

const catalogo = [
    // LABORATORIO (id_categoria = 2)
    ...["Arduino uno", "Paquete de Jumpers", "ESP32", "LEDS", "LN2898", "Sensor de temperatura", "Sensor de Humedad", "Sensor ultrasónico", "Resistencias", "Protoboard", "Teclado matricial", "Cable USB", "Servo motor", "Sensor de Luz", "Pilas AA", "Cautín tipo lápiz"].map(nombre => ({ nombre, id_categoria: 2, id_string: `lab-${nombre.replace(/\s+/g, '-').toLowerCase()}`, img: "./img/placeholder.jpg", precio: 150 })),
    
    // COMPONENTES (id_categoria = 3)
    ...["Kingston SSD A400", "Adata Ultimate SU630", "Kingston SSD NV3", "Memoria RAM DDR3", "Memoria RAM DDR4", "Memoria RAM DDR5", "Aire comprimido", "Alcohol isopropílico", "Pila 2032", "Procesador AMD Ryzen 3", "Procesador AMD Ryzen 5", "Procesador AMD Ryzen 7", "Procesador AMD Ryzen 9", "Procesador INTEL Core i3", "Procesador INTEL Core i5", "Procesador INTEL Core i7", "Audífonos", "Memoria USB"].map(nombre => ({ nombre, id_categoria: 3, id_string: `comp-${nombre.replace(/\s+/g, '-').toLowerCase()}`, img: "./img/placeholder.jpg", precio: 800 })),

    // ÚTILES (id_categoria = 1)
    ...["Cuaderno Profesional Cuadro 7MM", "Cuaderno Profesional Cuadro 5MM", "Plumas BIC", "Lápices", "Carpetas", "Post-its", "Tijeras", "Pegamento", "Mochila", "Goma", "Sacapuntas", "Calculadora científica", "Juego de Geometría", "Botella de Agua", "Hojas Blancas", "Plumones", "Colores", "Bolsa de Regalo", "Marcatextos", "Corrector", "Cartulina", "Papel Bond", "Solicitud de Empleo", "Cuentas T"].map(nombre => ({ nombre, id_categoria: 1, id_string: `util-${nombre.replace(/\s+/g, '-').toLowerCase()}`, img: "./img/placeholder.jpg", precio: 50 })),

    // LIBROS (id_categoria = 4)
    ...["World Link Bas1 With The Spark Platform", "World Link Bas2 With The Spark Platform", "World Link Inter1 With The Spark Platform", "World Link Inter2 With The Spark Platform", "World Link Inter3 With The Spark Platform", "Speakout 3e", "Matemáticas IV Algebra Lineal", "Calculo de Varias Variables", "Ecuaciones Diferenciales", "Calculo de una Variable", "Descubriendo la Química", "Calculo Diferencial en Competencias", "Mecanica Vcetorial para Ingenieros", "Ciencia e Ingeniería de Materiales"].map(nombre => ({ nombre, id_categoria: 4, id_string: `lib-${nombre.replace(/\s+/g, '-').toLowerCase()}`, img: "./img/placeholder.jpg", precio: 300 }))
];

db.connect(err => {
    if (err) throw err;
    console.log("Conectado a BD. Iniciando seed...");

    // 1. Desactivar todos los productos actuales
    db.query("UPDATE productos SET activo = 0", (err) => {
        if (err) throw err;
        console.log("Catálogo anterior desactivado.");

        // 2. Insertar los nuevos
        let insertados = 0;
        catalogo.forEach(p => {
            const sql = "INSERT INTO productos (id_string, nombre, imagen_principal, precio, id_categoria, activo) VALUES (?, ?, ?, ?, ?, 1)";
            db.query(sql, [p.id_string, p.nombre, p.img, p.precio, p.id_categoria], (err, result) => {
                if (err) throw err;
                
                // 3. Añadir inventario
                const invSql = "INSERT INTO inventario (id_producto, cantidad_disponible) VALUES (?, 100)";
                db.query(invSql, [result.insertId], (err) => {
                    if (err) throw err;
                    
                    insertados++;
                    if (insertados === catalogo.length) {
                        console.log("¡Catálogo nuevo insertado con éxito!");
                        db.end();
                    }
                });
            });
        });
    });
});
