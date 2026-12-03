const Usuario = require('../models/Usuario');

async function listarUsuarios(req, res, next) {
  try {
    const usuarios = await Usuario.find().select('-password').sort({ createdAt: 1 });
    res.json(usuarios);
  } catch (error) {
    next(error);
  }
}

async function cambiarRol(req, res, next) {
  try {
    if (req.params.id === String(req.usuario.id)) {
      return res.status(400).json({ mensaje: 'No puedes cambiar tu propio rol' });
    }

    const usuario = await Usuario.findById(req.params.id).select('-password');
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

    usuario.rol = req.body.rol;
    await usuario.save();
    res.json(usuario);
  } catch (error) {
    next(error);
  }
}

module.exports = { listarUsuarios, cambiarRol };
