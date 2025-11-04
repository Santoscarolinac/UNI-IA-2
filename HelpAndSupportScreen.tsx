import React from 'react';

interface HelpAndSupportScreenProps {
  onBack: () => void;
}

const FAQItem: React.FC<{ question: string; children: React.ReactNode }> = ({ question, children }) => (
    <details className="bg-gray-700/50 rounded-lg group">
        <summary className="font-semibold text-lg text-white list-none flex justify-between items-center p-4 cursor-pointer">
            <span>{question}</span>
            <span className="text-indigo-400 text-2xl font-light transform transition-transform duration-300 group-open:rotate-45">+</span>
        </summary>
        <div className="px-4 pb-4 text-gray-300 space-y-2 border-t border-gray-600 mt-2 pt-4">
            {children}
        </div>
    </details>
);

const HelpAndSupportScreen: React.FC<HelpAndSupportScreenProps> = ({ onBack }) => {
  return (
    <div className="flex flex-col h-full bg-gray-800 p-6 text-white animate-fadeIn">
      {/* Header */}
      <div className="flex items-center mb-6 flex-shrink-0 relative">
        <button onClick={onBack} className="absolute left-0 p-2 rounded-full hover:bg-gray-700 transition">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-2xl font-bold text-center w-full">Ajuda e Suporte</h1>
      </div>
      
      {/* Scrollable content */}
      <div className="flex-grow overflow-y-auto pr-2 space-y-4">
        <FAQItem question="Como usar o tradutor de texto?">
            <p>Na tela principal, selecione os idiomas de origem e destino, digite o texto na caixa superior e clique em "Traduzir". O resultado aparecerá na caixa inferior.</p>
        </FAQItem>
        <FAQItem question="Como funciona a tradução por câmera?">
            <p>Selecione "Libras" como idioma de origem. Clique em "Ativar Câmera" e posicione os sinais em frente à câmera. A tradução para texto aparecerá automaticamente.</p>
        </FAQItem>
        <FAQItem question="Como usar o avatar de Libras?">
            <p>Quando você traduz um texto para "Libras", o resultado aparece na caixa de saída. Para ver o avatar interpretando, selecione este texto e clique no botão azul do VLibras que aparece na lateral da tela.</p>
        </FAQItem>
         <FAQItem question="Recebi um erro de 'limite de solicitações'. O que fazer?">
            <p>Este erro ocorre quando muitas traduções são feitas em um curto período. O aplicativo irá pausar automaticamente por um minuto. Por favor, aguarde e tente novamente. Para evitar o erro, use a tradução por câmera com intervalos maiores.</p>
        </FAQItem>
        <FAQItem question="Como entro em contato com o suporte?">
            <p>Para dúvidas, sugestões ou problemas técnicos, envie um e-mail para <a href="mailto:suporte@uni-ia.com" className="text-indigo-400 hover:underline">suporte@uni-ia.com</a>. Nossa equipe responderá o mais breve possível.</p>
        </FAQItem>
      </div>

      {/* Style for animations and hiding the default marker */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-in-out;
        }
        details > summary {
          list-style: none;
        }
        details > summary::-webkit-details-marker {
          display: none;
        }
      `}</style>
    </div>
  );
};

export default HelpAndSupportScreen;
