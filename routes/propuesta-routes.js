const router = require('express').Router();
const { Op } = require('sequelize');
const { Propuesta, Categoria, Usuario, Comentario } = require('../conexion.js');
a
function verificarSesion(req, res, next) {
    if (!req.session.usuario) {
        return res.redirect('/login');
    }
    next();
}
router.get('/', async (req, res) => {
    try {
        const totalPropuestas = await Propuesta.count();
        const atendidas = await Propuesta.count({ where: { estado: 'Atendida' } });
        const enProceso = await Propuesta.count({
            where: { estado: { [Op.in]: ['Aprobada', 'En proceso'] } }
        });

        const destacadas = await Propuesta.findAll({
            include: [Categoria, Usuario],
            order: [['votos', 'DESC']],
            limit: 3
        });

        const categorias = await Categoria.findAll({ order: [['nombre', 'ASC']] });

        res.render('pages/index', {
            stats: { totalPropuestas, atendidas, enProceso },
            destacadas,
            categorias
        });
    } catch (e) {
        res.status(500).send('Error al cargar inicio: ' + e);
    }
});

router.get('/listarPropuestas', async (req, res) => {
    try {
        const { categoria, estado, orden, buscar } = req.query;
        const where = {};

        if (categoria && categoria !== 'todas') {
            where.idCategoria = categoria;
        }
        if (estado && estado !== 'todos') {
            where.estado = estado;
        }
        if (buscar && buscar.trim() !== '') {
            where[Op.or] = [
                { titulo: { [Op.like]: `%${buscar.trim()}%` } },
                { descripcion: { [Op.like]: `%${buscar.trim()}%` } },
                { ubicacion: { [Op.like]: `%${buscar.trim()}%` } }
            ];
        }

        const order = orden === 'populares'
            ? [['votos', 'DESC'], ['fechaPublicacion', 'DESC']]
            : [['fechaPublicacion', 'DESC']];

        const propuestas = await Propuesta.findAll({
            where,
            include: [Categoria, Usuario],
            order
        });

        const categorias = await Categoria.findAll({ order: [['nombre', 'ASC']] });

        res.render('pages/listarPropuestas', {
            propuestas,
            categorias,
            filtros: {
                categoria: categoria || 'todas',
                estado: estado || 'todos',
                orden: orden || 'recientes',
                buscar: buscar || ''
            }
        });
    } catch (e) {
        res.status(500).send('Error en la consulta de propuestas: ' + e);
    }
});

router.get('/insertarPropuesta', verificarSesion, async (req, res) => {
    try {
        const categorias = await Categoria.findAll({ order: [['nombre', 'ASC']] });
        res.render('pages/insertarPropuesta', { categorias });
    } catch (e) {
        res.status(500).send('Error al cargar formulario: ' + e);
    }
});

router.post('/guardarPropuesta', verificarSesion, async (req, res) => {
    try {
        await Propuesta.create({
            titulo: req.body.titulo,
            descripcion: req.body.descripcion,
            ubicacion: req.body.ubicacion,
            imagenUrl: req.body.imagenUrl || '',
            idCategoria: req.body.idCategoria,
            idUsuario: req.session.usuario.idUsuario,
            estado: 'Recibida',
            votos: 1
        });
        res.redirect('/listarPropuestas');
    } catch (e) {
        res.status(400).send('Error al guardar propuesta: ' + e);
    }
});

router.get('/propuesta/:idPropuesta', async (req, res) => {
    try {
        const propuesta = await Propuesta.findByPk(req.params.idPropuesta, {
            include: [
                Categoria,
                Usuario,
                {
                    model: Comentario,
                    include: [Usuario]
                }
            ],
            order: [[Comentario, 'fechaComentario', 'DESC']]
        });

        if (!propuesta) {
            return res.status(404).send('Propuesta no encontrada');
        }

        res.render('pages/detallePropuesta', { propuesta });
    } catch (e) {
        res.status(500).send('Error al consultar detalle: ' + e);
    }
});

router.post('/comentarPropuesta/:idPropuesta', verificarSesion, async (req, res) => {
    try {
        await Comentario.create({
            contenido: req.body.contenido,
            idPropuesta: req.params.idPropuesta,
            idUsuario: req.session.usuario.idUsuario
        });
        res.redirect('/propuesta/' + req.params.idPropuesta);
    } catch (e) {
        res.status(400).send('Error al guardar comentario: ' + e);
    }
});

router.post('/votarPropuesta/:idPropuesta', async (req, res) => {
    try {
        const id = req.params.idPropuesta;
        if (!req.session.votadas) {
            req.session.votadas = [];
        }

        if (!req.session.votadas.includes(id)) {
            await Propuesta.increment('votos', { by: 1, where: { idPropuesta: id } });
            req.session.votadas.push(id);
        }

        const backUrl = req.get('Referer') || '/listarPropuestas';
        res.redirect(backUrl);
    } catch (e) {
        res.status(400).send('Error al registrar apoyo: ' + e);
    }
});

router.get('/misPropuestas', verificarSesion, async (req, res) => {
    try {
        const propuestas = await Propuesta.findAll({
            where: { idUsuario: req.session.usuario.idUsuario },
            include: [Categoria],
            order: [['fechaPublicacion', 'DESC']]
        });
        res.render('pages/misPropuestas', { propuestas });
    } catch (e) {
        res.status(500).send('Error al cargar tus propuestas: ' + e);
    }
});

router.get('/buscarPropuesta/:idPropuesta', verificarSesion, async (req, res) => {
    try {
        const propuesta = await Propuesta.findByPk(req.params.idPropuesta);
        if (!propuesta) {
            return res.status(404).send('Propuesta no encontrada');
        }

        if (propuesta.idUsuario !== req.session.usuario.idUsuario && req.session.usuario.rol !== 'admin') {
            return res.status(403).send('No tienes permiso para modificar esta propuesta');
        }

        const categorias = await Categoria.findAll({ order: [['nombre', 'ASC']] });
        res.render('pages/modificarPropuesta', { propuesta, categorias });
    } catch (e) {
        res.status(500).send('Error al buscar propuesta: ' + e);
    }
});
router.post('/modificarPropuesta/:idPropuesta', verificarSesion, async (req, res) => {
    try {
        const idPropuesta = req.params.idPropuesta;
        const propuesta = await Propuesta.findByPk(idPropuesta);

        if (!propuesta) {
            return res.status(404).send('Propuesta no encontrada');
        }

        if (propuesta.idUsuario !== req.session.usuario.idUsuario && req.session.usuario.rol !== 'admin') {
            return res.status(403).send('No tienes permiso para modificar esta propuesta');
        }

        const datosActualizados = {
            titulo: req.body.titulo,
            descripcion: req.body.descripcion,
            ubicacion: req.body.ubicacion,
            imagenUrl: req.body.imagenUrl || '',
            idCategoria: req.body.idCategoria
        };

        if (req.session.usuario.rol === 'admin' && req.body.estado) {
            datosActualizados.estado = req.body.estado;
            datosActualizados.comentarioAdmin = req.body.comentarioAdmin || '';
        }

        await Propuesta.update(datosActualizados, { where: { idPropuesta } });

        if (req.session.usuario.rol === 'admin') {
            return res.redirect('/admin');
        }
        res.redirect('/misPropuestas');
    } catch (e) {
        res.status(400).send('Error al modificar propuesta: ' + e);
    }
});

router.get('/eliminarPropuesta/:idPropuesta', verificarSesion, async (req, res) => {
    try {
        const idPropuesta = req.params.idPropuesta;
        const propuesta = await Propuesta.findByPk(idPropuesta);

        if (!propuesta) {
            return res.status(404).send('Propuesta no encontrada');
        }

        if (propuesta.idUsuario !== req.session.usuario.idUsuario && req.session.usuario.rol !== 'admin') {
            return res.status(403).send('No tienes permiso para eliminar esta propuesta');
        }

        await Propuesta.destroy({ where: { idPropuesta } });

        if (req.session.usuario.rol === 'admin') {
            return res.redirect('/admin');
        }
        res.redirect('/misPropuestas');
    } catch (e) {
        res.status(400).send('Error al eliminar propuesta: ' + e);
    }
});

module.exports = router;
