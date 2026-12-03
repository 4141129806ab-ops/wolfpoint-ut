const Sequelize = require('sequelize');

module.exports = (conexion) => {
    const CategoriaSchema = conexion.define('categoria', {
        idCategoria: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nombre: {
            type: Sequelize.STRING(100),
            allowNull: false
        },
        icono: {
            type: Sequelize.STRING(60),
            defaultValue: 'bi-lightbulb'
        },
        descripcion: {
            type: Sequelize.STRING(255),
            allowNull: true
        }
    });
    return CategoriaSchema;
};
