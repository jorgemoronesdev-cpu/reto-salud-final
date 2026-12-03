const mongoose = require('mongoose');
const sembrar = require('./sembrar');

let conexion = null;

async function conectarDB() {
  if (mongoose.connection.readyState === 1 && conexion) {
    return conexion;
  }
  if (!conexion) {
    conexion = mongoose
      .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 })
      .then(() => sembrar())
      .catch((error) => {
        conexion = null;
        throw error;
      });
  }
  return conexion;
}

module.exports = conectarDB;
