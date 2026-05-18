CREATE DATABASE IF NOT EXISTS `tienda en linea`;
USE `tienda en linea`;

-- Tabla categorias
CREATE TABLE IF NOT EXISTS `categorias` (
    `id_categoria` INT AUTO_INCREMENT PRIMARY KEY,
    `nombre` VARCHAR(100) NOT NULL,
    `id_frontend` VARCHAR(50) NOT NULL
);

-- Tabla productos
CREATE TABLE IF NOT EXISTS `productos` (
    `id_producto` INT AUTO_INCREMENT PRIMARY KEY,
    `id_string` VARCHAR(50) NOT NULL,
    `nombre` VARCHAR(100) NOT NULL,
    `imagen_principal` VARCHAR(255) NOT NULL,
    `precio` DECIMAL(10,2) NOT NULL,
    `id_categoria` INT,
    `activo` TINYINT(1) DEFAULT 1,
    FOREIGN KEY (`id_categoria`) REFERENCES `categorias`(`id_categoria`)
);

-- Otras tablas requeridas (estructuras básicas)
CREATE TABLE IF NOT EXISTS `usuarios` (
    `id_usuario` INT AUTO_INCREMENT PRIMARY KEY,
    `nombre` VARCHAR(100),
    `email` VARCHAR(100) UNIQUE,
    `password` VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS `roles` (
    `id_rol` INT AUTO_INCREMENT PRIMARY KEY,
    `nombre_rol` VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS `clientes` (
    `id_cliente` INT AUTO_INCREMENT PRIMARY KEY,
    `id_usuario` INT,
    `direccion` VARCHAR(255),
    `telefono` VARCHAR(20),
    FOREIGN KEY (`id_usuario`) REFERENCES `usuarios`(`id_usuario`)
);

CREATE TABLE IF NOT EXISTS `carrito` (
    `id_carrito` INT AUTO_INCREMENT PRIMARY KEY,
    `id_cliente` INT,
    `fecha_creacion` DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`id_cliente`) REFERENCES `clientes`(`id_cliente`)
);

CREATE TABLE IF NOT EXISTS `carrito_detalle` (
    `id_detalle` INT AUTO_INCREMENT PRIMARY KEY,
    `id_carrito` INT,
    `id_producto` INT,
    `cantidad` INT NOT NULL,
    FOREIGN KEY (`id_carrito`) REFERENCES `carrito`(`id_carrito`),
    FOREIGN KEY (`id_producto`) REFERENCES `productos`(`id_producto`)
);

CREATE TABLE IF NOT EXISTS `pedido` (
    `id_pedido` INT AUTO_INCREMENT PRIMARY KEY,
    `id_cliente` INT,
    `fecha_pedido` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `total` DECIMAL(10,2),
    `estado` VARCHAR(50),
    FOREIGN KEY (`id_cliente`) REFERENCES `clientes`(`id_cliente`)
);

CREATE TABLE IF NOT EXISTS `pedido_detalle` (
    `id_detalle` INT AUTO_INCREMENT PRIMARY KEY,
    `id_pedido` INT,
    `id_producto` INT,
    `cantidad` INT,
    `precio_unitario` DECIMAL(10,2),
    FOREIGN KEY (`id_pedido`) REFERENCES `pedido`(`id_pedido`),
    FOREIGN KEY (`id_producto`) REFERENCES `productos`(`id_producto`)
);

CREATE TABLE IF NOT EXISTS `inventario` (
    `id_inventario` INT AUTO_INCREMENT PRIMARY KEY,
    `id_producto` INT,
    `cantidad_disponible` INT,
    `ultima_actualizacion` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`id_producto`) REFERENCES `productos`(`id_producto`)
);

-- Insertar datos de prueba
INSERT INTO `categorias` (`id_categoria`, `nombre`, `id_frontend`) VALUES
(1, 'Útiles', 'utiles'),
(2, 'Material de Laboratorio', 'laboratorio'),
(3, 'Componentes', 'componentes'),
(4, 'Libros', 'libros');

INSERT INTO `productos` (`id_string`, `nombre`, `imagen_principal`, `precio`, `id_categoria`) VALUES
('abrigo-01', 'ADATA SU630', './img/abrigos/01.jpg', 1000.00, 1),
('abrigo-02', 'KINGSTON A400', './img/abrigos/02.jpg', 1000.00, 1),
('abrigo-03', 'KINGSTON SSD NV3', './img/abrigos/03.jpg', 1000.00, 1),
('abrigo-04', 'Abrigo 04', './img/abrigos/04.jpg', 1000.00, 1),
('abrigo-05', 'Abrigo 05', './img/abrigos/05.jpg', 1000.00, 1),

('camiseta-01', 'Camiseta 01', './img/camisetas/01.jpg', 1000.00, 2),
('camiseta-02', 'Camiseta 02', './img/camisetas/02.jpg', 1000.00, 2),
('camiseta-03', 'Camiseta 03', './img/camisetas/03.jpg', 1000.00, 2),
('camiseta-04', 'Camiseta 04', './img/camisetas/04.jpg', 1000.00, 2),
('camiseta-05', 'Camiseta 05', './img/camisetas/05.jpg', 1000.00, 2),
('camiseta-06', 'Camiseta 06', './img/camisetas/06.jpg', 1000.00, 2),
('camiseta-07', 'Camiseta 07', './img/camisetas/07.jpg', 1000.00, 2),
('camiseta-08', 'Camiseta 08', './img/camisetas/08.jpg', 1000.00, 2),

('pantalon-01', 'Pantalón 01', './img/pantalones/01.jpg', 1000.00, 3),
('pantalon-02', 'Pantalón 02', './img/pantalones/02.jpg', 1000.00, 3),
('pantalon-03', 'Pantalón 03', './img/pantalones/03.jpg', 1000.00, 3),

('pantalon-04', 'Libro 01', './img/pantalones/04.jpg', 1500.00, 4),
('pantalon-05', 'Libro 02', './img/pantalones/05.jpg', 2000.00, 4);
