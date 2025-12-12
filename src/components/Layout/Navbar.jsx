import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import solicitudService from '../../services/solicitudService';
import NotificationBell from './NotificationBell';
import io from 'socket.io-client';
import katzeLogo from '../../assets/katze-logo.svg';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [pendingSolicitudes, setPendingSolicitudes] = useState(0);
  const location = useLocation();
  const { isAuthenticated, user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();

  const loadPendingSolicitudes = async () => {
    try {
      const response = await solicitudService.getRecibidas();
      const pendingCount = response.filter(s => s.estadoSolicitud === 'Enviada').length;
      setPendingSolicitudes(pendingCount);
    } catch (error) {
      console.error('Error loading solicitudes:', error);
    }
  };

  useEffect(() => {
    if (isAuthenticated && (user?.tipoUsuario === 'Rescatista' || user?.tipoUsuario === 'Administrador')) {
      loadPendingSolicitudes();
      
      // Recargar cada 30 segundos
      const interval = setInterval(loadPendingSolicitudes, 30000);
      
      // Escuchar eventos de Socket.io para nuevas solicitudes
      const socket = io('http://localhost:5000');
      socket.on('nueva-notificacion', (data) => {
        if (data.tipo === 'solicitud' && data.usuarioId === user._id) {
          loadPendingSolicitudes();
        }
      });
      
      return () => {
        clearInterval(interval);
        socket.disconnect();
      };
    }
  }, [isAuthenticated, user]);

  const navLinks = [
    { name: 'Inicio', path: '/' },
    { name: 'Adoptar', path: '/mascotas' },
    { name: 'Comunidad', path: '/comunidad' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className={`fixed top-0 w-full z-50 backdrop-blur-md border-b shadow-sm transition-all duration-300 ${
      darkMode 
        ? 'bg-gray-900/95 border-gray-800' 
        : 'bg-white/90 border-gray-100'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-20 justify-between">
          {/* Logo */}
          <Link to="/" className="inline-flex items-center gap-3 group">
            <img src={katzeLogo} alt="Katze" className="h-12 w-auto drop-shadow-sm" />
            <div className="leading-tight">
              <span className={`block font-display font-extrabold text-2xl group-hover:text-[#ec7113] transition-colors ${
                darkMode ? 'text-white' : 'text-[#221810]'
              }`}>
                Katze
              </span>
              <span className={`text-xs font-medium ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                Comunidad de apoyo al felino
              </span>
            </div>
          </Link>

          {/* Desktop Menu centrado */}
          <div className="hidden md:flex absolute left-1/2 transform -translate-x-1/2 space-x-10 items-center">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`font-medium text-sm transition-colors duration-200 ${
                  isActive(link.path)
                    ? 'text-primary'
                    : darkMode 
                      ? 'text-gray-300 hover:text-primary'
                      : 'text-gray-600 hover:text-primary'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Auth Buttons (Desktop) - Más espaciado */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className={`p-3 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 ${
                darkMode 
                  ? 'bg-white text-gray-900 hover:bg-gray-100 shadow-white/20' 
                  : 'bg-gray-800 text-white hover:bg-gray-900 shadow-gray-800/30'
              }`}
              title={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            >
              <span className="text-xl">{darkMode ? '☀️' : '🌙'}</span>
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <NotificationBell />
                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-3 px-4 py-2.5 bg-gradient-to-r from-[#ec7113] to-orange-500 text-white rounded-xl font-medium text-sm hover:shadow-lg hover:shadow-orange-200 transition-all"
                  >
                  <span className="text-lg">👤</span>
                  <span>Hola, {user?.nombre}</span>
                  <svg className={`w-4 h-4 transition-transform ${profileOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                {profileOpen && (
                  <div className={`absolute right-0 mt-2 w-64 rounded-xl shadow-xl border py-2 z-50 ${
                    darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'
                  }`}>
                    <div className={`px-4 py-3 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                      <p className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-[#221810]'}`}>{user?.nombre}</p>
                      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{user?.correo}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 bg-[#ec7113] text-white text-xs rounded-full">
                        {user?.tipoUsuario}
                      </span>
                    </div>
                    {user?.tipoUsuario !== 'Administrador' && (
                      <Link
                        to={user?.tipoUsuario === 'Rescatista' ? '/dashboard-rescatista' : '/dashboard'}
                        onClick={() => setProfileOpen(false)}
                        className={`flex items-center gap-3 px-4 py-2.5 transition-colors relative ${
                          darkMode ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-orange-50 text-[#221810]'
                        }`}
                      >
                        <span className="text-lg">📊</span>
                        <span className="text-sm font-medium">Mi Panel</span>
                        {user?.tipoUsuario === 'Rescatista' && pendingSolicitudes > 0 && (
                          <span className="absolute right-4 top-2.5 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                            {pendingSolicitudes}
                          </span>
                        )}
                      </Link>
                    )}
                    {user?.tipoUsuario === 'Administrador' && (
                      <Link
                        to="/admin/panel"
                        onClick={() => setProfileOpen(false)}
                        className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${
                          darkMode ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-orange-50 text-[#221810]'
                        }`}
                      >
                        <span className="text-lg">🛡️</span>
                        <span className="text-sm font-medium">Panel Admin</span>
                      </Link>
                    )}
                    <Link
                      to="/perfil"
                      onClick={() => setProfileOpen(false)}
                      className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${
                        darkMode ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-orange-50 text-[#221810]'
                      }`}
                    >
                      <span className="text-lg">👤</span>
                      <span className="text-sm font-medium">Mi Perfil</span>
                    </Link>
                    <Link
                      to="/configuracion"
                      onClick={() => setProfileOpen(false)}
                      className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${
                        darkMode ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-orange-50 text-[#221810]'
                      }`}
                    >
                      <span className="text-lg">⚙️</span>
                      <span className="text-sm font-medium">Configuración</span>
                    </Link>
                    <div className={`border-t mt-2 pt-2 ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                      <button
                        onClick={() => {
                          logout();
                          setProfileOpen(false);
                        }}
                        className={`flex items-center gap-3 px-4 py-2.5 transition-colors w-full text-left ${
                          darkMode ? 'hover:bg-gray-700 text-red-400' : 'hover:bg-red-50 text-red-600'
                        }`}
                      >
                        <span className="text-lg">🚪</span>
                        <span className="text-sm font-medium">Cerrar Sesión</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`font-bold text-sm hover:text-[#ec7113] transition ${
                    darkMode ? 'text-white' : 'text-[#221810]'
                  }`}
                >
                  Iniciar Sesión
                </Link>
                <Link
                  to="/register"
                  className="bg-gradient-to-r from-[#ec7113] to-orange-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:shadow-lg hover:shadow-orange-200 transition-all transform hover:-translate-y-0.5"
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className={`focus:outline-none ${darkMode ? 'text-gray-300 hover:text-primary' : 'text-gray-600 hover:text-primary'}`}
            >
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className={`md:hidden absolute w-full shadow-lg border-t ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <div className="px-4 pt-2 pb-6 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`block px-3 py-3 rounded-md text-base font-medium transition-colors ${
                  darkMode
                    ? 'text-gray-300 hover:text-primary hover:bg-gray-700'
                    : 'text-gray-700 hover:text-primary hover:bg-gray-50'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <div className={`pt-4 mt-2 grid gap-3 border-t ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
              {isAuthenticated ? (
                <>
                  <span className={`text-sm px-3 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Hola, {user?.nombre}</span>
                  <Link
                    to="/dashboard"
                    onClick={() => setIsOpen(false)}
                    className={`block text-center py-2 rounded-lg font-bold transition-colors ${
                      darkMode
                        ? 'bg-gray-700 text-white hover:bg-gray-600'
                        : 'bg-gray-100 text-secondary hover:bg-gray-200'
                    }`}
                  >
                    Mi Dashboard
                  </Link>
                  <button 
                    onClick={() => {
                      logout();
                      setIsOpen(false);
                    }}
                    className={`block text-center font-bold py-2 transition-colors ${
                      darkMode
                        ? 'text-red-400 hover:text-red-300'
                        : 'text-secondary hover:text-primary'
                    }`}
                  >
                    Cerrar Sesión
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className={`block text-center font-bold py-2 transition-colors ${
                      darkMode ? 'text-gray-300 hover:text-primary' : 'text-secondary hover:text-primary'
                    }`}
                  >
                    Iniciar Sesión
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsOpen(false)}
                    className="block text-center bg-gradient-to-r from-[#ec7113] to-orange-500 text-white py-3 rounded-lg font-bold hover:shadow-lg transition-all"
                  >
                    Registrarse
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}