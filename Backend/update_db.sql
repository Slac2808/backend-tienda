USE `tienda en linea`;

-- Expandir el catálogo con nuevos productos
INSERT INTO `productos` (`id_string`, `nombre`, `imagen_principal`, `precio`, `id_categoria`) VALUES
('util-06', 'Calculadora Científica', './img/abrigos/01.jpg', 450.00, 1),
('util-07', 'Set de Reglas', './img/abrigos/02.jpg', 150.00, 1),

('lab-09', 'Microscopio Escolar', './img/camisetas/01.jpg', 3200.00, 2),
('lab-10', 'Tubos de Ensayo x10', './img/camisetas/02.jpg', 250.00, 2),

('comp-06', 'Arduino Uno R3', './img/pantalones/01.jpg', 550.00, 3),
('comp-07', 'Módulo Bluetooth HC-05', './img/pantalones/02.jpg', 180.00, 3),

('libro-03', 'Física Universitaria Vol 1', './img/pantalones/04.jpg', 1200.00, 4),
('libro-04', 'Química General', './img/pantalones/05.jpg', 980.00, 4);

-- Llenar el inventario para todos los productos existentes (asumiendo que los IDs de producto van del 1 en adelante)
-- Usaremos un INSERT IGNORE o REPLACE, o simplemente vaciamos y llenamos si es seguro.
-- Mejor vaciar la tabla de inventario y re-insertar para todos los productos actuales.
TRUNCATE TABLE `inventario`;

INSERT INTO `inventario` (`id_producto`, `cantidad_disponible`)
SELECT `id_producto`, FLOOR(RAND() * 50) + 5 -- Asignar un inventario aleatorio entre 5 y 54 a cada producto
FROM `productos`;
