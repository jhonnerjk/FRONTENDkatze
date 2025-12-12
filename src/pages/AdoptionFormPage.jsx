import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import MainLayout from '../components/Layout/MainLayout';
import Button from '../components/UI/Button';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import solicitudService from '../services/solicitudService';
import toast from 'react-hot-toast';

const initialForm = {
  nombreCompleto: '',
  ci: '',
  telefono: '',
  email: '',
  direccion: '',
  tipoVivienda: '',
  viviendaEstatus: '',
  permisoMascotas: '',
  seguridadVentanas: '',
  personasHogar: '',
  otrasMascotas: '',
  tuvoGatos: '',
  conoceCuidados: '',
  cubreGastos: '',
  compromisoAlimentacion: false,
  compromisoEsterilizacion: false,
  compromisoNoAbandono: false,
  compromisoSeguimiento: false,
};

export default function AdoptionFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { darkMode } = useTheme();
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/mascotas/${id}/solicitar` } });
    }
  }, [isAuthenticated, navigate, id]);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        nombreCompleto: prev.nombreCompleto || user.nombre || '',
        email: prev.email || user.correo || '',
        telefono: prev.telefono || user.telefono || '',
      }));
    }
  }, [user]);

  if (!isAuthenticated) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      // Convertir el objeto del formulario a string para preguntasAdicionales
      const preguntasAdicionales = JSON.stringify(form);
      
      // Delay mínimo de 2.5 segundos para mostrar el spinner del gato
      await Promise.all([
        solicitudService.crearSolicitud({
          mascotaId: id,
          preguntasAdicionales: preguntasAdicionales,
        }),
        new Promise(resolve => setTimeout(resolve, 2500))
      ]);

      toast.success('¡Solicitud enviada al rescatista! 🎉');
      navigate(`/mascotas/${id}`);
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.mensaje || 'No se pudo enviar la solicitud';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      {submitting && <LoadingSpinner message="Enviando tu solicitud..." />}
      
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className={`shadow-xl rounded-2xl p-8 sm:p-10 ${darkMode ? 'bg-gray-900 border border-gray-700' : 'bg-white border border-gray-100'}`}>
          <h1 className={`text-3xl font-extrabold mb-6 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>Solicitud de adopción</h1>
          <p className={`mb-10 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Completa los datos para enviar tu solicitud al rescatista.</p>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Datos personales */}
            <section>
              <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>Datos personales</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Nombre completo *</label>
                  <input name="nombreCompleto" value={form.nombreCompleto} onChange={handleChange} required className={`mt-1 w-full rounded-lg px-4 py-3 ${darkMode ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500' : 'border border-gray-200'}`} />
                </div>
                <div>
                  <label className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>CI *</label>
                  <input name="ci" value={form.ci} onChange={handleChange} required className={`mt-1 w-full rounded-lg px-4 py-3 ${darkMode ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500' : 'border border-gray-200'}`} />
                </div>
                <div>
                  <label className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Teléfono *</label>
                  <input name="telefono" value={form.telefono} onChange={handleChange} required className={`mt-1 w-full rounded-lg px-4 py-3 ${darkMode ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500' : 'border border-gray-200'}`} />
                </div>
                <div>
                  <label className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Email *</label>
                  <input type="email" name="email" value={form.email} onChange={handleChange} required className={`mt-1 w-full rounded-lg px-4 py-3 ${darkMode ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500' : 'border border-gray-200'}`} />
                </div>
                <div className="sm:col-span-2">
                  <label className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Dirección *</label>
                  <input name="direccion" value={form.direccion} onChange={handleChange} required className={`mt-1 w-full rounded-lg px-4 py-3 ${darkMode ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500' : 'border border-gray-200'}`} />
                </div>
              </div>
            </section>

            {/* Sobre su hogar */}
            <section>
              <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>Sobre su hogar</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Tipo de vivienda *</label>
                  <input name="tipoVivienda" value={form.tipoVivienda} onChange={handleChange} required className={`mt-1 w-full rounded-lg px-4 py-3 ${darkMode ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500' : 'border border-gray-200'}`} />
                </div>
                <div>
                  <label className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Propia / Alquilada *</label>
                  <select name="viviendaEstatus" value={form.viviendaEstatus} onChange={handleChange} required className={`mt-1 w-full rounded-lg px-4 py-3 ${darkMode ? 'bg-gray-800 border border-gray-700 text-white' : 'border border-gray-200'}`}>
                    <option value="">Selecciona</option>
                    <option value="Propia">Propia</option>
                    <option value="Alquilada">Alquilada</option>
                  </select>
                </div>
                <div>
                  <label className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Permiso para mascotas *</label>
                  <select name="permisoMascotas" value={form.permisoMascotas} onChange={handleChange} required className={`mt-1 w-full rounded-lg px-4 py-3 ${darkMode ? 'bg-gray-800 border border-gray-700 text-white' : 'border border-gray-200'}`}>
                    <option value="">Selecciona</option>
                    <option value="Sí">Sí</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div>
                  <label className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Seguridad en ventanas *</label>
                  <select name="seguridadVentanas" value={form.seguridadVentanas} onChange={handleChange} required className={`mt-1 w-full rounded-lg px-4 py-3 ${darkMode ? 'bg-gray-800 border border-gray-700 text-white' : 'border border-gray-200'}`}>
                    <option value="">Selecciona</option>
                    <option value="Protegidas">Protegidas</option>
                    <option value="Sin protección">Sin protección</option>
                  </select>
                </div>
                <div>
                  <label className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Personas en el hogar *</label>
                  <input name="personasHogar" value={form.personasHogar} onChange={handleChange} required className={`mt-1 w-full rounded-lg px-4 py-3 ${darkMode ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500' : 'border border-gray-200'}`} />
                </div>
                <div>
                  <label className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Otras mascotas *</label>
                  <input name="otrasMascotas" value={form.otrasMascotas} onChange={handleChange} required className={`mt-1 w-full rounded-lg px-4 py-3 ${darkMode ? 'bg-gray-800 border border-gray-700 text-white placeholder-gray-500' : 'border border-gray-200'}`} />
                </div>
              </div>
            </section>

            {/* Experiencia */}
            <section>
              <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>Experiencia</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>¿Ha tenido gatos antes? *</label>
                  <select name="tuvoGatos" value={form.tuvoGatos} onChange={handleChange} required className={`mt-1 w-full rounded-lg px-4 py-3 ${darkMode ? 'bg-gray-800 border border-gray-700 text-white' : 'border border-gray-200'}`}>
                    <option value="">Selecciona</option>
                    <option value="Sí">Sí</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div>
                  <label className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>¿Conoce cuidados básicos? *</label>
                  <select name="conoceCuidados" value={form.conoceCuidados} onChange={handleChange} required className={`mt-1 w-full rounded-lg px-4 py-3 ${darkMode ? 'bg-gray-800 border border-gray-700 text-white' : 'border border-gray-200'}`}>
                    <option value="">Selecciona</option>
                    <option value="Sí">Sí</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div>
                  <label className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>¿Puede cubrir gastos veterinarios? *</label>
                  <select name="cubreGastos" value={form.cubreGastos} onChange={handleChange} required className={`mt-1 w-full rounded-lg px-4 py-3 ${darkMode ? 'bg-gray-800 border border-gray-700 text-white' : 'border border-gray-200'}`}>
                    <option value="">Selecciona</option>
                    <option value="Sí">Sí</option>
                    <option value="No">No</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Compromisos */}
            <section>
              <h2 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-[#221810]'}`}>Compromisos</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={`flex items-center gap-3 px-4 py-3 rounded-lg ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-gray-50 border border-gray-200'}`}>
                  <input type="checkbox" name="compromisoAlimentacion" checked={form.compromisoAlimentacion} onChange={handleChange} className="h-4 w-4" />
                  <span className={`${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Alimentación adecuada</span>
                </label>
                <label className={`flex items-center gap-3 px-4 py-3 rounded-lg ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-gray-50 border border-gray-200'}`}>
                  <input type="checkbox" name="compromisoEsterilizacion" checked={form.compromisoEsterilizacion} onChange={handleChange} className="h-4 w-4" />
                  <span className={`${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Esterilizar si aún no lo está</span>
                </label>
                <label className={`flex items-center gap-3 px-4 py-3 rounded-lg ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-gray-50 border border-gray-200'}`}>
                  <input type="checkbox" name="compromisoNoAbandono" checked={form.compromisoNoAbandono} onChange={handleChange} className="h-4 w-4" />
                  <span className={`${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>No abandono / devolución responsable</span>
                </label>
                <label className={`flex items-center gap-3 px-4 py-3 rounded-lg ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-gray-50 border border-gray-200'}`}>
                  <input type="checkbox" name="compromisoSeguimiento" checked={form.compromisoSeguimiento} onChange={handleChange} className="h-4 w-4" />
                  <span className={`${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Permitir seguimiento post-adopción</span>
                </label>
              </div>
            </section>

            <div className="pt-4 flex justify-end">
              <Button type="submit" disabled={submitting} className="px-6 py-3 text-lg">
                {submitting ? 'Enviando...' : 'Enviar solicitud'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}
