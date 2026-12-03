const Sequelize = require('sequelize');

module.exports = (conexion) => {
    const PropuestaSchema = conexion.define('propuesta', {
        idPropuesta: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        titulo: {
            type: Sequelize.STRING(150),
            allowNull: false
        },
        descripcion: {
            type: Sequelize.TEXT,
            allowNull: false
        },
        ubicacion: {
            type: Sequelize.STRING(150),
            allowNull: false
        },
        imagenUrl: {
            type: Sequelize.STRING(500),
            allowNull: true
        },
        estado: {
            type: Sequelize.ENUM('Recibida', 'En revisión', 'Aprobada', 'En proceso', 'Atendida', 'Rechazada'),
            defaultValue: 'Recibida'
        },
        votos: {
            type: Sequelize.INTEGER,
            defaultValue: 0
        },
        comentarioAdmin: {
            type: Sequelize.TEXT,
            allowNull: true
        },
        fechaPublicacion: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
        }
    });
    return PropuestaSchema;
};
