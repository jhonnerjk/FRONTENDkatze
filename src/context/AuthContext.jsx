import { createContext, useEffect, useState, useContext } from 'react';
import authService from '../services/authService';

// 1. Creamos el contexto
const AuthContext = createContext(null);

// 2. Creamos el Proveedor (El componente que envuelve la app)
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Al cargar la app, verificamos si existe un token
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const userData = await authService.getProfile();
        setUser({
          _id: userData.id,
          nombre: userData.nombre,
          correo: userData.correo,
          tipoUsuario: userData.tipoUsuario,
          telefono: userData.telefono,
          direccion: userData.direccion,
          fotoPerfil: userData.fotoPerfil
        });
      } catch (error) {
        console.error("Sesión inválida", error);
        authService.logout();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Funciones de acción
  const login = async (credentials) => {
    const data = await authService.login(credentials);
    // El backend devuelve: { id, nombre, correo, tipoUsuario, token }
    setUser({
      _id: data.id,
      nombre: data.nombre,
      correo: data.correo,
      tipoUsuario: data.tipoUsuario,
      telefono: data.telefono,
      direccion: data.direccion,
      fotoPerfil: data.fotoPerfil
    });
    return data;
  };

  const register = async (userData) => {
    const data = await authService.register(userData);
    // El backend devuelve: { id, nombre, correo, tipoUsuario, token }
    setUser({
      _id: data.id,
      nombre: data.nombre,
      correo: data.correo,
      tipoUsuario: data.tipoUsuario,
      telefono: data.telefono,
      direccion: data.direccion,
      fotoPerfil: data.fotoPerfil
    });
    return data;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  // Valores que exportamos a toda la app
  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    userRole: user?.tipoUsuario // Útil para proteger rutas después
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// 3. El Hook personalizado (Aquí estaba tu error probablemente)
// Esto nos permite usar "useAuth()" en cualquier componente
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    // En lugar de lanzar error, devolvemos un objeto por defecto
    console.warn("useAuth debe usarse dentro de un AuthProvider");
    return {
      user: null,
      loading: false,
      login: () => Promise.reject(new Error("AuthProvider no disponible")),
      register: () => Promise.reject(new Error("AuthProvider no disponible")),
      logout: () => {},
      isAuthenticated: false,
      userRole: null
    };
  }
  return context;
};