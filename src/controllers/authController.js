const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

// Todo usuario que se registra desde la app es "medico". El rol admin solo se asigna desde la base de datos.
async function registrar(req, res, next) {
  try {
    const { nombre, correo, password } = req.body;

    const existe = await Usuario.findOne({ correo: correo.toLowerCase() });
    if (existe) {
      return res.status(409).json({ mensaje: 'Ese correo ya está registrado' });
    }

    const hash = await bcrypt.hash(password, 10);
    const usuario = await Usuario.create({ nombre, correo, password: hash, rol: 'medico' });

    res.status(201).json({
      mensaje: 'Usuario registrado',
      usuario: { id: usuario._id, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol }
    });
  } catch (error) {
    next(error);
  }
}

async function iniciarSesion(req, res, next) {
  try {
    const { correo, password } = req.body;

    const usuario = await Usuario.findOne({ correo: correo.toLowerCase() });
    const correcto = usuario && (await bcrypt.compare(password, usuario.password));
    if (!correcto) {
      return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
    }

    const token = jwt.sign({ id: usuario._id, nombre: usuario.nombre, rol: usuario.rol }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES || '2h'
    });

    res.json({ mensaje: 'Sesión iniciada', token, usuario: { id: usuario._id, nombre: usuario.nombre, rol: usuario.rol } });
  } catch (error) {
    next(error);
  }
}

// El token vive en el navegador; el cliente lo borra. Aquí solo se confirma.
function cerrarSesion(req, res) {
  res.json({ mensaje: 'Sesión cerrada' });
}

module.exports = { registrar, iniciarSesion, cerrarSesion };
