import api from './api';

const authService = {
  // Registro de usuario
  register: async (userData) => {
    // Convertir email a correo (formato esperado por backend)
    const dataToSend = {
      nombre: userData.nombre,
      correo: userData.email,
      contrasena: userData.password,
      tipoUsuario: userData.tipoUsuario || 'Adoptante',
      telefono: userData.telefono,
      direccion: userData.direccion
    };
    const response = await api.post('/auth/registro', dataToSend);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },

  // Inicio de sesión
  login: async (credentials) => {
    // Convertir email a correo (formato esperado por backend)
    const dataToSend = {
      correo: credentials.email,
      contrasena: credentials.password
    };
    const response = await api.post('/auth/login', dataToSend);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },

  // Obtener perfil (para validar sesión al recargar)
  getProfile: async () => {
    const response = await api.get('/auth/perfil');
    return response.data;
  },

  // Actualizar perfil
  updateProfile: async (profileData) => {
    const response = await api.put('/auth/perfil', profileData);
    return response.data;
  },

  // Cerrar sesión
  logout: () => {
    localStorage.removeItem('token');
  }
};

export default authService;