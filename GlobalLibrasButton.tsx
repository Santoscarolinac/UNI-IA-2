import React, { useState } from 'react';

const GlobalLibrasButton: React.FC = () => {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="absolute bottom-20 right-4 bg-indigo-600 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg hover:bg-indigo-700 transition transform hover:scale-110"
        aria-label="Traduzir interface para Libras"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11.5V14m0-2.5v-6a2.5 2.5 0 10-5 0v6a2.5 2.5 0 105 0zm12.8-2.3a4.5 4.5 0 00-6.3-6.3m6.3 6.3l-2.8-2.8m-3.5 3.5a4.5 4.5 0 006.3 6.3m-6.3-6.3l2.8 2.8" />
        </svg>
      </button>

      {showModal && (
        <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-gray-800 rounded-lg p-6 text-center max-w-sm border border-gray-700" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-indigo-300 mb-3">Acessibilidade em Libras</h3>
            <img src="https://media.tenor.com/fH26j5tqg3YAAAAC/vlibras-libras.gif" alt="Demonstração de Libras" className="rounded-lg mb-4 mx-auto" />
            <p className="text-gray-300 mb-5">
              Esta função traduziria a interface atual para Libras, usando legendas e nosso avatar de apoio para explicar os elementos e opções na tela.
            </p>
            <button
              onClick={() => setShowModal(false)}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-lg transition"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default GlobalLibrasButton;