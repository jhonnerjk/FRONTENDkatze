import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import MainLayout from '../components/Layout/MainLayout';
import Input from '../components/UI/Input';
import Button from '../components/UI/Button';
import authService from '../services/authService';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { darkMode } = useTheme();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    confirmarPassword: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    });
  };

  const validateForm = () => {
    if (!formData.nombre.trim()) {
      toast.error('El nombre es obligatorio');
      return false;
    }
    if (!formData.email.trim()) {
      toast.error('El correo es obligatorio');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('Correo inválido');
      return false;
    }
    if (!formData.password) {
      toast.error('La contraseña es obligatoria');
      return false;
    }
    if (formData.password.length < 6) {
      toast.error('La contraseña debe tener al menos 6 caracteres');
      return false;
    }
    if (formData.password !== formData.confirmarPassword) {
      toast.error('Las contraseñas no coinciden');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      await authService.register({
        nombre: formData.nombre,
        email: formData.email,
        password: formData.password
        // tipoUsuario se establece como 'Adoptante' por defecto en el backend
      });

      toast.success('¡Cuenta creada exitosamente!');
      navigate('/login');
    } catch (error) {
      console.error('Error en registro:', error);
      toast.error(error.response?.data?.mensaje || 'Error al crear la cuenta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className={`flex items-center justify-center min-h-[calc(100vh-80px)] py-12 px-4 ${
        darkMode ? 'bg-gray-800' : 'bg-background'
      }`}>
        <div className={`max-w-lg w-full rounded-3xl shadow-2xl p-10 space-y-8 border ${
          darkMode 
            ? 'bg-gray-900 border-gray-800' 
            : 'bg-white border-gray-100'
        }`}>
          
          <div className="text-center">
            <span className="text-4xl inline-block hover:rotate-12 transition-transform">🚀</span>
            <h2 className={`mt-4 text-3xl font-extrabold font-display ${
              darkMode ? 'text-white' : 'text-[#221810]'
            }`}>
              Únete a Katze
            </h2>
            <p className={`mt-2 text-sm ${
              darkMode ? 'text-gray-400' : 'text-gray-500'
            }`}>
              Crea tu cuenta y comienza a adoptar o rescatar
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <Input 
              id="nombre"
              label="Nombre Completo"
              placeholder="Juan Pérez"
              value={formData.nombre}
              onChange={handleChange}
              required
            />

            <Input 
              id="email"
              label="Correo Electrónico"
              type="email"
              placeholder="juan@ejemplo.com"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <Input 
              id="password"
              label="Contraseña"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
            />

            <Input 
              id="confirmarPassword"
              label="Confirmar Contraseña"
              type="password"
              placeholder="••••••••"
              value={formData.confirmarPassword}
              onChange={handleChange}
              required
            />

            <Button 
              type="submit" 
              className="w-full text-lg mt-6 shadow-lg shadow-orange-100"
              disabled={loading}
            >
              {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
            </Button>
          </form>

          <p className={`text-center text-sm ${
            darkMode ? 'text-gray-400' : 'text-gray-500'
          }`}>
            ¿Ya eres parte de la manada?{' '}
            <Link to="/login" className={`font-bold transition-colors ${
              darkMode ? 'text-orange-300 hover:text-orange-400' : 'text-[#ec7113] hover:text-orange-600'
            }`}>
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </MainLayout>
  );
}