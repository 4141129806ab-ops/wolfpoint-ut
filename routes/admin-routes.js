const router = require('express').Router();
const { Op } = require('sequelize');
const { Propuesta, Categoria, Usuario, conexion } = require('../conexion.js');


function verificarAdmin(req, res, next) {
    if (!req.session.usuario || req.session.usuario.rol !== 'admin') {
        return res.redirect('/login');
    }
    next();
}


router.get('/', verificarAdmin, async (req, res) => {
    try {
        const propuestas = await Propuesta.findAll({
            include: [Categoria, Usuario],
            order: [['fechaPublicacion', 'DESC']]
        });

        const total = propuestas.length;
        const atendidas = propuestas.filter(p => p.estado === 'Atendida').length;
        const pendientes = propuestas.filter(p => ['Recibida', 'En revisión', 'Aprobada', 'En proceso'].includes(p.estado)).length;
        const rechazadas = propuestas.filter(p => p.estado === 'Rechazada').length;

        const categoriasStats = await Propuesta.findAll({
            attributes: [
                'idCategoria',
                [conexion.fn('COUNT', conexion.col('propuesta.idPropuesta')), 'cantidad']
            ],
            include: [{ model: Categoria, attributes: ['nombre', 'icono'] }],
            group: ['propuesta.idCategoria', 'categorium.idCategoria']
        });

        res.render('pages/admin', {
            propuestas,
            stats: { total, atendidas, pendientes, rechazadas },
            categoriasStats
        });
    } catch (e) {
        res.status(500).send('Error al cargar panel administrativo: ' + e);
    }
});

router.post('/actualizarEstado/:idPropuesta', verificarAdmin, async (req, res) => {
    try {
        await Propuesta.update(
            {
                estado: req.body.estado,
                comentarioAdmin: req.body.comentarioAdmin || ''
            },
            { where: { idPropuesta: req.params.idPropuesta } }
        );
        res.redirect('/admin');
    } catch (e) {
        res.status(400).send('Error al actualizar estado: ' + e);
    }
});

// (CRUD)
router.get('/categorias', verificarAdmin, async (req, res) => {
    try {
        const categorias = await Categoria.findAll({ order: [['nombre', 'ASC']] });
        res.render('pages/categorias', { categorias });
    } catch (e) {
        res.status(500).send('Error al listar categorías: ' + e);
    }
});

router.post('/guardarCategoria', verificarAdmin, async (req, res) => {
    try {
        await Categoria.create({
            nombre: req.body.nombre,
            icono: req.body.icono || 'bi-lightbulb',
            descripcion: req.body.descripcion || ''
        });
        res.redirect('/admin/categorias');
    } catch (e) {
        res.status(400).send('Error al crear categoría: ' + e);
    }
});

router.post('/modificarCategoria/:idCategoria', verificarAdmin, async (req, res) => {
    try {
        await Categoria.update(
            {
                nombre: req.body.nombre,
                icono: req.body.icono || 'bi-lightbulb',
                descripcion: req.body.descripcion || ''
            },
            { where: { idCategoria: req.params.idCategoria } }
        );
        res.redirect('/admin/categorias');
    } catch (e) {
        res.status(400).send('Error al modificar categoría: ' + e);
    }
});

router.get('/eliminarCategoria/:idCategoria', verificarAdmin, async (req, res) => {
    try {
        await Categoria.destroy({ where: { idCategoria: req.params.idCategoria } });
        res.redirect('/admin/categorias');
    } catch (e) {
        res.status(400).send('No se puede eliminar la categoría porque tiene propuestas asociadas.');
    }
});

router.get('/usuarios', verificarAdmin, async (req, res) => {
    try {
        const usuarios = await Usuario.findAll({ order: [['idUsuario', 'ASC']] });
        res.render('pages/usuarios', { usuarios });
    } catch (e) {
        res.status(500).send('Error al listar usuarios: ' + e);
    }
});

router.post('/cambiarRol/:idUsuario', verificarAdmin, async (req, res) => {
    try {
        await Usuario.update(
            { rol: req.body.rol },
            { where: { idUsuario: req.params.idUsuario } }
        );
        res.redirect('/admin/usuarios');
    } catch (e) {
        res.status(400).send('Error al cambiar rol: ' + e);
    }
});

module.exports = router;
