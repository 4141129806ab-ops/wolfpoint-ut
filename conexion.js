require('dotenv').config();
const Sequelize = require('sequelize');

const categoriaModel = require('./models/categoria.js');
const usuarioModel = require('./models/usuario.js');
const propuestaModel = require('./models/propuesta.js');
const comentarioModel = require('./models/comentario.js');

// Conexión 
const dbName = process.env.DB_NAME || 'wolfpoint_ut';
const dbUser = process.env.DB_USER || 'wolfuser';
const dbPass = process.env.DB_PASSWORD || 'admin123';
const dbHost = process.env.DB_HOST || 'localhost';
const dbPort = process.env.DB_PORT || 3306;

const conexion = new Sequelize(dbName, dbUser, dbPass, {
    host: dbHost,
    port: dbPort,
    dialect: 'mysql',
    logging: false,
    dialectOptions: process.env.DB_SSL === 'true' ? {
        ssl: {
            require: true,
            rejectUnauthorized: false
        }
    } : {
        allowPublicKeyRetrieval: true
    }
});

const Categoria = categoriaModel(conexion);
const Usuario = usuarioModel(conexion);
const Propuesta = propuestaModel(conexion);
const Comentario = comentarioModel(conexion);

Categoria.hasMany(Propuesta, { foreignKey: 'idCategoria', onDelete: 'RESTRICT' });
Propuesta.belongsTo(Categoria, { foreignKey: 'idCategoria' });

Usuario.hasMany(Propuesta, { foreignKey: 'idUsuario', onDelete: 'CASCADE' });
Propuesta.belongsTo(Usuario, { foreignKey: 'idUsuario' });

Propuesta.hasMany(Comentario, { foreignKey: 'idPropuesta', onDelete: 'CASCADE' });
Comentario.belongsTo(Propuesta, { foreignKey: 'idPropuesta' });

Usuario.hasMany(Comentario, { foreignKey: 'idUsuario', onDelete: 'CASCADE' });
Comentario.belongsTo(Usuario, { foreignKey: 'idUsuario' });

async function inicializarDatos() {
    const totalCategorias = await Categoria.count();
    if (totalCategorias === 0) {
        await Categoria.bulkCreate([
            { nombre: 'Infraestructura', icono: 'bi-building-gear', descripcion: 'Reparación de salones, bancas, puertas, mobiliario y espacios comunes.' },
            { nombre: 'Limpieza y mantenimiento', icono: 'bi-stars', descripcion: 'Reportes de baños, acumulación de basura, áreas descuidadas y mantenimiento general.' },
            { nombre: 'Tecnología', icono: 'bi-laptop', descripcion: 'Problemas de internet, equipos de cómputo, proyectores y recursos tecnológicos.' },
            { nombre: 'Áreas comunes', icono: 'bi-tree', descripcion: 'Propuestas para mejorar espacios de descanso, jardines y zonas recreativas.' },
            { nombre: 'Seguridad', icono: 'bi-shield-check', descripcion: 'Iluminación, señalización y condiciones de seguridad en el campus.' },
            { nombre: 'Servicios universitarios', icono: 'bi-cup-hot', descripcion: 'Mejoras en cafetería, atención escolar y otros servicios.' },
            { nombre: 'Actividades y comunidad', icono: 'bi-trophy', descripcion: 'Torneos, eventos culturales, actividades recreativas y propuestas estudiantiles.' },
            { nombre: 'Medio ambiente', icono: 'bi-recycle', descripcion: 'Reciclaje, ahorro de agua y cuidado de las instalaciones.' }
        ]);
    }

    const totalUsuarios = await Usuario.count();
    if (totalUsuarios === 0) {
        await Usuario.bulkCreate([
            {
                nombre: 'Administrador UT',
                correo: 'admin.iti00@utsjr.edu.mx',
                matricula: 'ADMIN-2026',
                password: 'admin123',
                rol: 'admin'
            },
            {
                nombre: 'Ana Martínez',
                correo: 'belengm.iti25@utsjr.edu.mx',
                matricula: '2025179033',
                password: '123456',
                rol: 'estudiante'
            },
            {
                nombre: 'Luz Nieto',
                correo: 'americazn.iti25@utsjr.edu.mx',
                matricula: '2025179003',
                password: '123456',
                rol: 'estudiante'
            }
        ]);
    }

    const totalPropuestas = await Propuesta.count();
    if (totalPropuestas === 0) {
        const categorias = await Categoria.findAll();
        const usuarios = await Usuario.findAll();
        const est1 = usuarios.find(u => u.rol === 'estudiante') || usuarios[0];
        const est2 = usuarios[2] || est1;

        const catTec = categorias.find(c => c.nombre === 'Tecnología') || categorias[0];
        const catAreas = categorias.find(c => c.nombre === 'Áreas comunes') || categorias[0];
        const catSeg = categorias.find(c => c.nombre === 'Seguridad') || categorias[0];
        const catAmb = categorias.find(c => c.nombre === 'Medio ambiente') || categorias[0];

        await Propuesta.bulkCreate([
            {
                titulo: 'Mejorar cobertura Wi-Fi en los Laboratorios',
                descripcion: 'En los laboratorios, más especificamente en los del Edificio F la señal de internet se desconecta o tarda en cargar durante las prácticas. Se propone instalar un repetidor adicional en el pasillo central.',
                ubicacion: 'Edificio F - Ambas plantas',
                imagenUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTckAw0-_VaJAGG1Q2UdBp7FCDQFZfobVNK98S86NWQ0A&s',
                estado: 'En proceso',
                votos: 73,
                comentarioAdmin: 'El departamento de Sistemas esta evaluando la instalación.',
                idCategoria: catTec.idCategoria,
                idUsuario: est1.idUsuario
            },
            {
                titulo: 'Mesas con sombra y conectores',
                descripcion: 'Colocar mesas dentro de la escuela con techado ligero y contactos eléctricos para poder trabajar en equipo al aire libre.',
                ubicacion: 'Dentro de la escuela, en áreas verdes y explanadas',
                imagenUrl: 'https://i0.wp.com/anton.com.mx/wp-content/uploads/2020/12/mini_UTSJR-min.jpg?fit=1200%2C650&ssl=1',
                estado: 'Aprobada',
                votos: 52,
                comentarioAdmin: 'Propuesta aprobada por el comité de infraestructura para la siguiente etapa de mantenimiento.',
                idCategoria: catAreas.idCategoria,
                idUsuario: est2.idUsuario
            },
            {
                titulo: 'Iluminación en el estacionamiento',
                descripcion: 'Algunas luminarias del estacionamiento están fundidas, lo que dificulta la visibilidad en el turno vespertino.',
                ubicacion: 'Estacionamiento',
                imagenUrl: 'https://oem.com.mx/elsoldesanjuandelrio/img/18199092/1567344752/BASE_LANDSCAPE/1200/image.webp',
                estado: 'Atendida',
                votos: 100,
                comentarioAdmin: 'Ya se reemplazaron las luminarias.',
                idCategoria: catSeg.idCategoria,
                idUsuario: est1.idUsuario
            },
            {
                titulo: 'Estaciones de reciclaje y rellenado de termos',
                descripcion: 'Instalar botes diferenciados para PET/aluminio/Papel y bebederos adicionales para rellenar termos y reducir el uso de botellas desechables.',
                ubicacion: 'Dentro de la escuela, en áreas comunes y pasillos',
                imagenUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTsYMTicWU-QVlIzPE_ZV1nJSr4ZYZnN-SSE1ADxmOsZ-GCkCdLFZvZSzAz&s=10',
                estado: 'Atendida',
                votos: 126,
                comentarioAdmin: '',
                idCategoria: catAmb.idCategoria,
                idUsuario: est2.idUsuario
            }
        ]);
    }
}

conexion.sync({ force: false })
    .then(async () => {
        console.log('Conexión exitosa con MySQL');
        await inicializarDatos();
        console.log('Datos iniciales verificados');
    })
    .catch((e) => {
        console.log('Error de conexión: ' + e);
    });

module.exports = {
    conexion,
    Categoria,
    Usuario,
    Propuesta,
    Comentario
};
