const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "root",
    database: "tienda en linea",
    port: 3306
});

// Mapa exacto de nombre en BD -> ruta de imagen real
const imagenes = {
    // LABORATORIO
    "Arduino uno":            "./img/Laboratorio/ArduinoUno.jpg",
    "Paquete de Jumpers":     "./img/Laboratorio/Paquete de Jumpers.jpg",
    "ESP32":                  "./img/Laboratorio/ESP32.jpg",
    "LEDS":                   "./img/Laboratorio/LEDS.jpg",
    "LN2898":                 "./img/Laboratorio/LN2898.jpg",
    "Sensor de temperatura":  "./img/Laboratorio/Sensor de temperatura.jpg",
    "Sensor de Humedad":      "./img/Laboratorio/Sensor de Humedad.jpg",
    "Sensor ultrasónico":     "./img/Laboratorio/Sensor ultrasonico.jpg",
    "Resistencias":           "./img/Laboratorio/Resistencias.jpg",
    "Protoboard":             "./img/Laboratorio/Protoboard.jpg",
    "Teclado matricial":      "./img/Laboratorio/Teclado Matricial.jpg",
    "Cable USB":              "./img/Laboratorio/Cable USB.jpg",
    "Servo motor":            "./img/Laboratorio/Servomotor.jpg",
    "Sensor de Luz":          "./img/Laboratorio/Sensor de luz.jpg",
    "Pilas AA":               "./img/Laboratorio/Pilas AA.jpg",
    "Cautín tipo lápiz":      "./img/Laboratorio/Cautin tipo Lapiz.jpg",

    // COMPONENTES
    "Kingston SSD A400":          "./img/Componentes/Kingston SSD A400.jpg",
    "Adata Ultimate SU630":       "./img/Componentes/Adata Ultimate SU630.jpg",
    "Kingston SSD NV3":           "./img/Componentes/Kingston SSD NV3.jpg",
    "Memoria RAM DDR3":           "./img/Componentes/Memoria RAM DDR3.jpg",
    "Memoria RAM DDR4":           "./img/Componentes/Memoria RAM DDR4.jpg",
    "Memoria RAM DDR5":           "./img/Componentes/Memoria RAM DDR5.jpg",
    "Aire comprimido":            "./img/Componentes/Aire Comprimido.jpg",
    "Alcohol isopropílico":       "./img/Componentes/Alcohol isopropílico.jpg",
    "Pila 2032":                  "./img/Componentes/Pila 2032.jpg",
    "Procesador AMD Ryzen 3":     "./img/Componentes/Procesador AMD Ryzen 3.jpg",
    "Procesador AMD Ryzen 5":     "./img/Componentes/Procesador AMD Ryzen 5.jpg",
    "Procesador AMD Ryzen 7":     "./img/Componentes/Procesador AMD Ryzen 7.jpg",
    "Procesador AMD Ryzen 9":     "./img/Componentes/Procesador AMD Ryzen 9.jpg",
    "Procesador INTEL Core i3":   "./img/Componentes/Procesador INTEL Core i3.jpg",
    "Procesador INTEL Core i5":   "./img/Componentes/Procesador INTEL Core i5.jpg",
    "Procesador INTEL Core i7":   "./img/Componentes/Procesador INTEL Core i7.jpg",
    "Audífonos":                  "./img/Componentes/Audífonos.jpg",
    "Memoria USB":                "./img/Componentes/Memoria USB.jpg",

    // ÚTILES
    "Cuaderno Profesional Cuadro 7MM": "./img/Útiles/Cuaderno Profesional Cuadro 7MM.jpg",
    "Cuaderno Profesional Cuadro 5MM": "./img/Útiles/Cuaderno Profesional Cuadro 5MM.jpg",
    "Plumas BIC":                      "./img/Útiles/Plumas BIC.jpg",
    "Lápices":                         "./img/Útiles/Lápices.jpg",
    "Carpetas":                        "./img/Útiles/Carpetas.jpg",
    "Post-its":                        "./img/Útiles/Post-its.jpg",
    "Tijeras":                         "./img/Útiles/Tijeras.jpg",
    "Pegamento":                       "./img/Útiles/Pegamento.jpg",
    "Mochila":                         "./img/Útiles/Mochila.jpg",
    "Goma":                            "./img/Útiles/Goma.jpg",
    "Sacapuntas":                      "./img/Útiles/Sacapuntas.jpg",
    "Calculadora científica":          "./img/Útiles/Calculadora científica.jpg",
    "Juego de Geometría":              "./img/Útiles/Juego de Geometría.jpg",
    "Botella de Agua":                 "./img/Útiles/Botella de Agua.jpg",
    "Hojas Blancas":                   "./img/Útiles/Hojas Blancas.jpg",
    "Plumones":                        "./img/Útiles/Plumones.jpg",
    "Colores":                         "./img/Útiles/Colores.jpg",
    "Bolsa de Regalo":                 "./img/Útiles/Bolsa de Regalo.jpg",
    "Marcatextos":                     "./img/Útiles/Marcatextos.jpg",
    "Corrector":                       "./img/Útiles/Corrector.jpg",
    "Cartulina":                       "./img/Útiles/Cartulina.jpg",
    "Papel Bond":                      "./img/Útiles/Papel Bond.jpg",
    "Solicitud de Empleo":             "./img/Útiles/Solicitud de Empleo.jpg",
    "Cuentas T":                       "./img/Útiles/Cuentas T.jpg",

    // LIBROS
    "World Link Bas1 With The Spark Platform":  "./img/Libros/World Link Bas1 With The Spark Platform.jpg",
    "World Link Bas2 With The Spark Platform":  "./img/Libros/World Link Bas2 With The Spark Platform.jpg",
    "World Link Inter1 With The Spark Platform":"./img/Libros/World Link Inter1 With The Spark Platform.jpg",
    "World Link Inter2 With The Spark Platform":"./img/Libros/World Link Inter2 With The Spark Platform.jpg",
    "World Link Inter3 With The Spark Platform":"./img/Libros/World Link Inter3 With The Spark Platform.jpg",
    "Speakout 3e":                              "./img/Libros/Speakout 3e.jpg",
    "Matemáticas IV Algebra Lineal":            "./img/Libros/Matemáticas IV Algebra Lineal.jpg",
    "Calculo de Varias Variables":              "./img/Libros/Calculo de Varias Variables.jpg",
    "Ecuaciones Diferenciales":                 "./img/Libros/Ecuaciones Diferenciales.jpg",
    "Calculo de una Variable":                  "./img/Libros/Calculo de una Variable.jpg",
    "Descubriendo la Química":                  "./img/Libros/Descubriendo la Química.jpg",
    "Calculo Diferencial en Competencias":      "./img/Libros/Calculo Diferencial en Competencias.jpg",
    "Mecanica Vcetorial para Ingenieros":       "./img/Libros/Mecanica Vectorial para Ingenieros.jpg",
    "Ciencia e Ingeniería de Materiales":       "./img/Libros/Ciencia e Ingeniería de Materiales.jpg",
};

db.connect(err => {
    if (err) throw err;
    console.log("✅ Conectado. Actualizando imágenes...\n");

    const nombres = Object.keys(imagenes);
    let actualizados = 0;
    let pendientes = nombres.length;

    nombres.forEach(nombre => {
        const ruta = imagenes[nombre];
        const sql = "UPDATE productos SET imagen_principal = ? WHERE nombre = ? AND activo = 1";
        db.query(sql, [ruta, nombre], (err, result) => {
            if (err) {
                console.error(`❌ Error en "${nombre}":`, err.message);
            } else if (result.affectedRows > 0) {
                console.log(`✅ "${nombre}" -> ${ruta}`);
                actualizados++;
            } else {
                console.warn(`⚠️  No encontrado en BD: "${nombre}"`);
            }
            pendientes--;
            if (pendientes === 0) {
                console.log(`\n🎉 Terminado. ${actualizados}/${nombres.length} imágenes actualizadas.`);
                db.end();
            }
        });
    });
});
