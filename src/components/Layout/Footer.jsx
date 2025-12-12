import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import katzeLogo from '../../assets/katze-logo.svg';

export default function Footer() {
  const { darkMode } = useTheme();
  
  return (
    <footer className={`pt-16 pb-8 border-t ${
      darkMode 
        ? 'bg-gray-900 border-gray-800' 
        : 'bg-white border-gray-100'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-1 space-y-4">
            <div className="inline-flex items-center gap-3">
              <img src={katzeLogo} alt="Katze" className="h-12 w-auto" />
              <div>
                <span className={`block font-display font-extrabold text-2xl ${
                  darkMode ? 'text-white' : 'text-secondary'
                }`}>Katze</span>
                <span className={`text-xs uppercase tracking-[0.2em] ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Comunidad felina - Santa Cruz, Bolivia
                </span>
              </div>
            </div>
            <p className={`text-sm leading-relaxed ${
              darkMode ? 'text-gray-400' : 'text-gray-500'
            }`}>
              Somos una red de rescatistas y adoptantes que conecta gatos en situación de riesgo con hogares responsables.
            </p>
            <a
              href="https://www.instagram.com/katzecomunidadfelina/"
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-2 text-sm font-semibold ${
                darkMode ? 'text-orange-300 hover:text-orange-200' : 'text-primary hover:text-orange-600'
              }`}
            >
              <span>Instagram</span>
              <span className="text-lg">↗</span>
            </a>
          </div>
          
          <div>
            <h3 className={`font-bold mb-4 ${
              darkMode ? 'text-white' : 'text-secondary'
            }`}>Explorar</h3>
            <ul className={`space-y-2 text-sm ${
              darkMode ? 'text-gray-400' : 'text-gray-500'
            }`}>
              <li><Link to="/mascotas" className={`transition ${
                darkMode ? 'hover:text-orange-300' : 'hover:text-primary'
              }`}>Adoptar</Link></li>
              <li><Link to="/comunidad" className={`transition ${
                darkMode ? 'hover:text-orange-300' : 'hover:text-primary'
              }`}>Comunidad</Link></li>
              <li><Link to="/comunidad#historias" className={`transition ${
                darkMode ? 'hover:text-orange-300' : 'hover:text-primary'
              }`}>Historias de éxito</Link></li>
              <li className={darkMode ? 'text-gray-600' : 'text-gray-400'}>Refugios (próximamente)</li>
            </ul>
          </div>

          <div>
            <h3 className={`font-bold mb-4 ${
              darkMode ? 'text-white' : 'text-secondary'
            }`}>Comunidad</h3>
            <ul className={`space-y-2 text-sm ${
              darkMode ? 'text-gray-400' : 'text-gray-500'
            }`}>
              <li><Link to="/comunidad" className={`transition ${
                darkMode ? 'hover:text-orange-300' : 'hover:text-primary'
              }`}>Blog y posteos</Link></li>
              <li><Link to="/comunidad" className={`transition ${
                darkMode ? 'hover:text-orange-300' : 'hover:text-primary'
              }`}>Foro / conversaciones</Link></li>
              <li><a href="https://www.instagram.com/katzecomunidadfelina/" target="_blank" rel="noreferrer" className={`transition ${
                darkMode ? 'hover:text-orange-300' : 'hover:text-primary'
              }`}>Instagram</a></li>
            </ul>
          </div>

          <div>
            <h3 className={`font-bold mb-4 ${
              darkMode ? 'text-white' : 'text-secondary'
            }`}>Legal</h3>
            <ul className={`space-y-2 text-sm ${
              darkMode ? 'text-gray-400' : 'text-gray-500'
            }`}>
              <li><a href="#privacidad" className={`transition ${
                darkMode ? 'hover:text-orange-300' : 'hover:text-primary'
              }`}>Política de privacidad</a></li>
              <li><a href="#terminos" className={`transition ${
                darkMode ? 'hover:text-orange-300' : 'hover:text-primary'
              }`}>Términos y condiciones</a></li>
              <li><a href="mailto:katzecomunidadfelina@gmail.com" className={`transition ${
                darkMode ? 'hover:text-orange-300' : 'hover:text-primary'
              }`}>Contacto: katzecomunidadfelina@gmail.com</a></li>
            </ul>
          </div>
        </div>
        
        <div className={`pt-8 text-center border-t ${
          darkMode ? 'border-gray-800' : 'border-gray-100'
        }`}>
          <p className={`text-sm ${
            darkMode ? 'text-gray-500' : 'text-gray-400'
          }`}>
            © {new Date().getFullYear()} Katze · Santa Cruz, Bolivia · Hecho con 🧡 por la comunidad felina.
          </p>
        </div>
      </div>
    </footer>
  );
}