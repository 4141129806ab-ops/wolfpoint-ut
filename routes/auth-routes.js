const router = require('express').Router();
const { Usuario } = require('../conexion.js');

router.get('/login', (req, res) => {
    res.render('pages/login', { error: null });
});

router.post('/login', async (req, res) => {
    try {
        const { correo, password } = req.body;
        const usuario = await Usuario.findOne({ where: { correo, password } });

        if (!usuario) {
            return res.render('pages/login', {
                error: 'Correo o contraseña incorrectos. Verifica tus datos o usa una cuenta demo.'
            });
        }

        req.session.usuario = {
            idUsuario: usuario.idUsuario,
            nombre: usuario.nombre,
            correo: usuario.correo,
            matricula: usuario.matricula,
            rol: usuario.rol
        };

        if (usuario.rol === 'admin') {
            return res.redirect('/admin');
        }
        return res.redirect('/listarPropuestas');
    } catch (e) {
        res.status(500).send('Error al iniciar sesión: ' + e);
    }
});

router.get('/registro', (req, res) => {
    res.render('pages/registro', { error: null });
});

router.post('/registro', async (req, res) => {
    try {
        const { nombre, correo, matricula, password } = req.body;
        const existente = await Usuario.findOne({ where: { correo } });

        if (existente) {
            return res.render('pages/registro', {
                error: 'Ya existe una cuenta registrada con ese correo.'
            });
        }

        const nuevoUsuario = await Usuario.create({
            nombre,
            correo,
            matricula,
            password,
            rol: 'estudiante'
        });

        req.session.usuario = {
            idUsuario: nuevoUsuario.idUsuario,
            nombre: nuevoUsuario.nombre,
            correo: nuevoUsuario.correo,
            matricula: nuevoUsuario.matricula,
            rol: nuevoUsuario.rol
        };

        res.redirect('/listarPropuestas');
    } catch (e) {
        res.status(400).send('Error al registrar usuario: ' + e);
    }
});

router.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});

module.exports = router;
