const Sequelize = require('sequelize');

module.exports = (conexion) => {
    const UsuarioSchema = conexion.define('usuario', {
        idUsuario: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nombre: {
            type: Sequelize.STRING(120),
            allowNull: false
        },
        correo: {
            type: Sequelize.STRING(120),
            allowNull: false,
            unique: true
        },
        matricula: {
            type: Sequelize.STRING(40),
            allowNull: true
        },
        password: {
            type: Sequelize.STRING(120),
            allowNull: false
        },
        rol: {
            type: Sequelize.ENUM('estudiante', 'admin'),
            defaultValue: 'estudiante'
        }
    });
    return UsuarioSchema;
};
