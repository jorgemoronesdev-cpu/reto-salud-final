// Envía las peticiones al backend agregando el token guardado en el navegador
export async function pedir(url, opciones = {}) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;

  const respuesta = await fetch(url, { ...opciones, headers });
  const datos = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    const error = new Error(datos.mensaje || 'Ocurrió un error');
    error.status = respuesta.status;
    throw error;
  }
  return datos;
}
