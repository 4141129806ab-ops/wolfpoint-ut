require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');

const propuestaRoutes = require('./routes/propuesta-routes');
const adminRoutes = require('./routes/admin-routes');
const authRoutes = require('./routes/auth-routes');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    secret: process.env.SESSION_SECRET || 'wolfpoint_ut_secreto_2026',
    resave: false,
    saveUninitialized: false
}));

app.use((req, res, next) => {
    res.locals.usuarioActual = req.session.usuario || null;
    res.locals.rutaActual = req.path;
    next();
});

app.use('/', authRoutes);
app.use('/', propuestaRoutes);
app.use('/admin', adminRoutes);

const port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log('Servidor WOLFPOINT UT iniciado en el puerto: ' + port);
});
