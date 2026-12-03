function manejarErrores(error, req, res, next) {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ mensaje: 'El JSON enviado no es válido' });
  }
  if (error.name === 'CastError' || error.name === 'ValidationError') {
    return res.status(400).json({ mensaje: 'Datos no válidos' });
  }
  if (error.code === 11000) {
    return res.status(409).json({ mensaje: 'Ese registro ya existe' });
  }
  console.error(error);
  res.status(500).json({ mensaje: 'Error interno del servidor' });
}

module.exports = manejarErrores;
