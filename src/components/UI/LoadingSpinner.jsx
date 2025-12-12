import React from 'react';

export default function LoadingSpinner({ message = 'Cargando...' }) {
  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-3xl shadow-2xl p-12 text-center max-w-sm">
        {/* Gato pixel art mejorado */}
        <div className="mb-8 flex justify-center">
          <div className="relative" style={{ width: '160px', height: '160px' }}>
            {/* OREJAS TRIANGULARES */}
            <div className="absolute top-0 left-6" style={{ 
              width: 0, 
              height: 0, 
              borderLeft: '20px solid transparent',
              borderRight: '20px solid transparent',
              borderBottom: '30px solid #f97316',
              animation: 'wiggleLeft 1s ease-in-out infinite'
            }}></div>
            <div className="absolute top-0 right-6" style={{ 
              width: 0, 
              height: 0, 
              borderLeft: '20px solid transparent',
              borderRight: '20px solid transparent',
              borderBottom: '30px solid #f97316',
              animation: 'wiggleRight 1s ease-in-out infinite'
            }}></div>

            {/* CABEZA */}
            <div className="absolute top-6 left-1/2 transform -translate-x-1/2 w-28 h-28 bg-orange-400 rounded-3xl border-4 border-orange-500 shadow-lg">
              {/* OJOS */}
              <div className="absolute top-8 left-5">
                <div className="w-5 h-6 bg-black rounded-full relative animate-blink">
                  <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full"></div>
                </div>
              </div>
              <div className="absolute top-8 right-5">
                <div className="w-5 h-6 bg-black rounded-full relative animate-blink">
                  <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full"></div>
                </div>
              </div>

              {/* NARIZ */}
              <div className="absolute top-16 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-pink-500 rounded-sm rotate-45"></div>

              {/* BOCA */}
              <div className="absolute top-[70px] left-1/2 transform -translate-x-1/2 flex gap-1">
                <div className="w-4 h-2 border-b-2 border-black rounded-full" style={{ borderBottomLeftRadius: '100%' }}></div>
                <div className="w-4 h-2 border-b-2 border-black rounded-full" style={{ borderBottomRightRadius: '100%' }}></div>
              </div>

              {/* BIGOTES IZQUIERDA */}
              <div className="absolute top-14 -left-8 w-8 h-0.5 bg-gray-700 origin-right" style={{ animation: 'whiskerLeft 2s ease-in-out infinite' }}></div>
              <div className="absolute top-16 -left-8 w-8 h-0.5 bg-gray-700 origin-right" style={{ animation: 'whiskerLeft 2s ease-in-out infinite', animationDelay: '0.3s' }}></div>
              <div className="absolute top-18 -left-8 w-8 h-0.5 bg-gray-700 origin-right" style={{ animation: 'whiskerLeft 2s ease-in-out infinite', animationDelay: '0.6s' }}></div>

              {/* BIGOTES DERECHA */}
              <div className="absolute top-14 -right-8 w-8 h-0.5 bg-gray-700 origin-left" style={{ animation: 'whiskerRight 2s ease-in-out infinite' }}></div>
              <div className="absolute top-16 -right-8 w-8 h-0.5 bg-gray-700 origin-left" style={{ animation: 'whiskerRight 2s ease-in-out infinite', animationDelay: '0.3s' }}></div>
              <div className="absolute top-18 -right-8 w-8 h-0.5 bg-gray-700 origin-left" style={{ animation: 'whiskerRight 2s ease-in-out infinite', animationDelay: '0.6s' }}></div>
            </div>

            {/* COLA CURVA */}
            <div className="absolute -bottom-4 -right-2 w-16 h-16 border-4 border-orange-400 rounded-full" style={{
              borderTopColor: 'transparent',
              borderLeftColor: 'transparent',
              animation: 'tailWag 1.5s ease-in-out infinite'
            }}></div>
          </div>
        </div>

        {/* Mensaje */}
        <p className="text-lg font-bold text-gray-700 mb-2">{message}</p>
        <p className="text-sm text-gray-500">Por favor espera un momento...</p>

        {/* Puntos animados */}
        <div className="flex gap-2 justify-center mt-6">
          <div className="w-3 h-3 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
          <div className="w-3 h-3 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
          <div className="w-3 h-3 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
        </div>
      </div>

      {/* Animaciones personalizadas */}
      <style>{`
        @keyframes wiggleLeft {
          0%, 100% { transform: rotate(-5deg); }
          50% { transform: rotate(5deg); }
        }
        
        @keyframes wiggleRight {
          0%, 100% { transform: rotate(5deg); }
          50% { transform: rotate(-5deg); }
        }

        @keyframes blink {
          0%, 90%, 100% { transform: scaleY(1); }
          95% { transform: scaleY(0.1); }
        }

        @keyframes whiskerLeft {
          0%, 100% { transform: rotate(-5deg); }
          50% { transform: rotate(5deg); }
        }

        @keyframes whiskerRight {
          0%, 100% { transform: rotate(5deg); }
          50% { transform: rotate(-5deg); }
        }

        @keyframes tailWag {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-15deg); }
          75% { transform: rotate(15deg); }
        }

        .animate-blink {
          animation: blink 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
