-- CreateTable
CREATE TABLE `usuarios` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nombre_usuario` VARCHAR(50) NOT NULL,
    `password_hash` VARCHAR(100) NOT NULL,
    `rol` ENUM('ADMIN', 'ADMINISTRATIVO', 'VENDEDOR') NOT NULL,
    `id_empleado` INTEGER NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `fecha_alta` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `uq_usuarios_nombre_usuario`(`nombre_usuario`),
    UNIQUE INDEX `uq_usuarios_id_empleado`(`id_empleado`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `usuarios` ADD CONSTRAINT `usuarios_id_empleado_fkey` FOREIGN KEY (`id_empleado`) REFERENCES `empleados`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
