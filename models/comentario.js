const Sequelize = require('sequelize');

module.exports = (conexion) => {
    const ComentarioSchema = conexion.define('comentario', {
        idComentario: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        contenido: {
            type: Sequelize.TEXT,
            allowNull: false
        },
        fechaComentario: {
            type: Sequelize.DATE,
            defaultValue: Sequelize.NOW
        }
    });
    return ComentarioSchema;
};
