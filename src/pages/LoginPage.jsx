import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast'; // Alertas
import { useAuth } from '../context/AuthContext'; // Nuestro Hook
import { useTheme } from '../context/ThemeContext';
import MainLayout from '../components/Layout/MainLayout';
import Input from '../components/UI/Input';
import Button from '../components/UI/Button';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth(); // Usamos la función del contexto
    const { darkMode } = useTheme();
  
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validación básica antes de enviar
    if (!formData.email || !formData.password) {
      return toast.error("Por favor completa todos los campos");
    }

    setLoading(true);

    try {
      console.log('Intentando login con:', { email: formData.email });
      const response = await login(formData);
      console.log('✅ Login exitoso:', response);
      // ✅ Alerta de éxito
      toast.success(`¡Bienvenido de nuevo! 👋`);
      navigate('/'); // Redirigir al Home
    } catch (error) {
      console.error('❌ Error en login:', error);
      console.error('❌ Error response:', error.response);
      console.error('❌ Error data:', error.response?.data);
      // ❌ Alerta de error (toma el mensaje del backend si existe)
      const errorMsg = error.response?.data?.mensaje || error.message || "Credenciales incorrectas";
      toast.error(errorMsg, { duration: 4000 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className={`flex items-center justify-center min-h-[calc(100vh-80px)] py-12 px-4 sm:px-6 lg:px-8 ${
        darkMode ? 'bg-gray-800' : 'bg-background'
      }`}>
        <div className={`max-w-md w-full rounded-3xl shadow-2xl p-10 space-y-8 border ${
          darkMode 
            ? 'bg-gray-900 border-gray-800' 
            : 'bg-white border-gray-100'
        }`}>
          
          <div className="text-center">
            <span className="text-4xl animate-pulse inline-block">👋</span>
            <h2 className={`mt-4 text-3xl font-extrabold font-display ${
              darkMode ? 'text-white' : 'text-[#221810]'
            }`}>
              ¡Hola de nuevo!
            </h2>
            <p className={`mt-2 text-sm ${
              darkMode ? 'text-gray-400' : 'text-gray-500'
            }`}>
              Ingresa tus credenciales para acceder
            </p>
          </div>

          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <Input 
                id="email"
                label="Correo Electrónico"
                type="email"
                autoComplete="email"
                autoFocus
                placeholder="ejemplo@katze.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
              
              <Input 
                id="password"
                label="Contraseña"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <Button 
              type="submit" 
              className="w-full text-lg shadow-lg shadow-orange-100"
              disabled={loading}
            >
              {loading ? "Verificando..." : "Iniciar Sesión"}
            </Button>
          </form>

          <p className={`text-center text-sm ${
            darkMode ? 'text-gray-400' : 'text-gray-500'
          }`}>
            ¿Aún no tienes cuenta?{' '}
            <Link to="/register" className={`font-bold transition-colors ${
              darkMode ? 'text-orange-300 hover:text-orange-400' : 'text-[#ec7113] hover:text-orange-600'
            }`}>
              Regístrate gratis
            </Link>
          </p>
        </div>
      </div>
    </MainLayout>
  );
}