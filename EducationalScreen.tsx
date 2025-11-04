import React from 'react';

interface EducationalScreenProps {
  onContinue: () => void;
}

const EducationalScreen: React.FC<EducationalScreenProps> = ({ onContinue }) => {
  return (
    <div className="flex flex-col h-full bg-gray-800 p-8 text-white animate-fadeIn">
      {/* Image container, does not scroll */}
      <div className="flex-shrink-0">
        <img 
          src="https://professoruesleipaterno.wordpress.com/wp-content/uploads/2019/10/alfabeto-libras.png?w=616" 
          alt="Alfabeto em Libras com ilustrações para cada sinal." 
          className="rounded-lg w-full object-contain h-auto max-h-56 bg-white p-2 mb-6"
        />
      </div>
      
      {/* Scrollable text container */}
      <div className="flex-grow overflow-y-auto pr-2">
        <h1 className="text-3xl font-bold text-indigo-300 mb-4">Você conhece a Libras?</h1>
        
        <div className="space-y-6 text-gray-300">
            <p>
            Libras é a <span className="font-semibold text-indigo-400">Língua Brasileira de Sinais</span>. É uma língua completa, com gramática própria, usada pela comunidade surda no Brasil.
            </p>
            <div className="bg-gray-700/50 p-4 rounded-lg">
                <h2 className="font-semibold text-lg mb-2 text-white">Curiosidade!</h2>
                <p>
                Diferente do que muitos pensam, a Libras não é universal. Cada país tem sua própria língua de sinais. A UNI-IA está aqui para ajudar a construir pontes através da comunicação!
                </p>
            </div>
            <p>
            Aprender e usar Libras é um passo fundamental para a inclusão e para a construção de uma sociedade mais acessível para todos.
            </p>
        </div>
      </div>
      
      {/* Button container, does not scroll */}
      <div className="flex-shrink-0 mt-8">
        <button
          onClick={onContinue}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition transform hover:scale-105"
        >
          Começar a Usar
        </button>
      </div>
      {/* FIX: Removed 'jsx' prop to fix TypeScript error. */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.6s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default EducationalScreen;
