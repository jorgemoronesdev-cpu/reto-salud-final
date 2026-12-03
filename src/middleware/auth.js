const jwt = require('jsonwebtoken');

// Revisa que la petición traiga un token válido y guarda los datos del usuario en req.usuario
function verificarToken(req, res, next) {
  const encabezado = req.headers.authorization || '';
  const token = encabezado.startsWith('Bearer ') ? encabezado.slice(7) : null;

  if (!token) {
    return res.status(401).json({ mensaje: 'Acceso denegado: inicia sesión primero' });
  }

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    const mensaje = error.name === 'TokenExpiredError' ? 'Tu sesión expiró, inicia sesión de nuevo' : 'Token no válido';
    res.status(401).json({ mensaje });
  }
}

// Autorización por rol: soloRoles('admin') deja pasar solo a administradores
function soloRoles(...roles) {
  return (req, res, next) => {
    if (!req.usuario || !roles.includes(req.usuario.rol)) {
      return res.status(403).json({ mensaje: 'No tienes permiso para realizar esta acción' });
    }
    next();
  };
}

module.exports = { verificarToken, soloRoles };
