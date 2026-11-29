-- CreateTable
CREATE TABLE `provincias` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(100) NOT NULL,

    UNIQUE INDEX `uq_provincias_nombre`(`nombre`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `localidades` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre` VARCHAR(100) NOT NULL,
    `codigo_postal` VARCHAR(10) NOT NULL,
    `id_provincia` INTEGER NOT NULL,

    UNIQUE INDEX `uq_localidades_nombre_provincia`(`nombre`, `id_provincia`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `localidades` ADD CONSTRAINT `localidades_id_provincia_fkey` FOREIGN KEY (`id_provincia`) REFERENCES `provincias`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- Datos iniciales (agregado a mano): las 24 provincias y algunas localidades de ejemplo.
INSERT INTO `provincias` (`id`, `nombre`) VALUES
(1, 'Buenos Aires'),
(2, 'Catamarca'),
(3, 'Chaco'),
(4, 'Chubut'),
(5, 'Ciudad Autonoma de Buenos Aires'),
(6, 'Cordoba'),
(7, 'Corrientes'),
(8, 'Entre Rios'),
(9, 'Formosa'),
(10, 'Jujuy'),
(11, 'La Pampa'),
(12, 'La Rioja'),
(13, 'Mendoza'),
(14, 'Misiones'),
(15, 'Neuquen'),
(16, 'Rio Negro'),
(17, 'Salta'),
(18, 'San Juan'),
(19, 'San Luis'),
(20, 'Santa Cruz'),
(21, 'Santa Fe'),
(22, 'Santiago del Estero'),
(23, 'Tierra del Fuego'),
(24, 'Tucuman');

INSERT INTO `localidades` (`id`, `nombre`, `codigo_postal`, `id_provincia`) VALUES
(1, 'Neuquen', '8300', 15),
(2, 'Plottier', '8316', 15),
(3, 'Centenario', '8309', 15),
(4, 'Cipolletti', '8324', 16),
(5, 'General Roca', '8332', 16),
(6, 'Allen', '8328', 16),
(7, 'Cinco Saltos', '8318', 16),
(8, 'Viedma', '8500', 16),
(9, 'San Carlos de Bariloche', '8400', 16),
(10, 'Ciudad Autonoma de Buenos Aires', '1000', 5),
(11, 'Cordoba', '5000', 6),
(12, 'Rosario', '2000', 21),
(13, 'Mendoza', '5500', 13);

-- AlterTable: cada tabla recibe su id_localidad (todavia conviven con las columnas de texto)
ALTER TABLE `proveedores` ADD COLUMN `id_localidad` INTEGER NULL;
ALTER TABLE `clientes` ADD COLUMN `id_localidad` INTEGER NULL;
ALTER TABLE `empleados` ADD COLUMN `id_localidad` INTEGER NULL;

-- Traspaso de datos (agregado a mano): se vincula cada fila con la localidad que coincide en
-- nombre y provincia. Las filas cuya localidad no este cargada quedan con id_localidad NULL.
UPDATE `proveedores` t JOIN `provincias` p ON p.`nombre` = t.`provincia` JOIN `localidades` l ON l.`nombre` = t.`localidad` AND l.`id_provincia` = p.`id` SET t.`id_localidad` = l.`id`;
UPDATE `clientes` t JOIN `provincias` p ON p.`nombre` = t.`provincia` JOIN `localidades` l ON l.`nombre` = t.`localidad` AND l.`id_provincia` = p.`id` SET t.`id_localidad` = l.`id`;
UPDATE `empleados` t JOIN `provincias` p ON p.`nombre` = t.`provincia` JOIN `localidades` l ON l.`nombre` = t.`localidad` AND l.`id_provincia` = p.`id` SET t.`id_localidad` = l.`id`;

-- AlterTable: ya traspasados los datos, se eliminan las columnas de texto repetidas
ALTER TABLE `proveedores` DROP COLUMN `localidad`, DROP COLUMN `provincia`, DROP COLUMN `codigo_postal`;
ALTER TABLE `clientes` DROP COLUMN `localidad`, DROP COLUMN `provincia`, DROP COLUMN `codigo_postal`;
ALTER TABLE `empleados` DROP COLUMN `localidad`, DROP COLUMN `provincia`;

-- AddForeignKey
ALTER TABLE `proveedores` ADD CONSTRAINT `proveedores_id_localidad_fkey` FOREIGN KEY (`id_localidad`) REFERENCES `localidades`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `clientes` ADD CONSTRAINT `clientes_id_localidad_fkey` FOREIGN KEY (`id_localidad`) REFERENCES `localidades`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE `empleados` ADD CONSTRAINT `empleados_id_localidad_fkey` FOREIGN KEY (`id_localidad`) REFERENCES `localidades`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
