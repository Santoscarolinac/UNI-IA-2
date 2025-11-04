import React, { useState } from 'react';
import { User } from '../types';
import { UserIcon, LockIcon, LanguageIcon, EyeIcon, EyeSlashIcon } from './Icons';
import { translations } from '../translations';

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
  onNavigateToSignUp: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess, onNavigateToSignUp }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [language, setLanguage] = useState('pt-BR');

  const t = translations[language];

  const handleLogin = () => {
    if (!username || !password) {
      setError(t.fillAllFields);
      return;
    }
    setError('');

    // In a real app, user data would be stored securely on a server.
    // For this demo, we'll use localStorage.
    const storedUsers: any[] = JSON.parse(localStorage.getItem('users') || '[]');
    const userRecord = storedUsers.find(u => u.username === username);

    if (userRecord && userRecord.password === password) {
      // Don't pass the password to the app's state
      const { password: userPassword, ...userToLogin } = userRecord;
      
      const loggedInUser: User = {
          username: userToLogin.username,
          email: userToLogin.email,
          profilePicture: userToLogin.profilePicture,
          notificationLanguage: userToLogin.notificationLanguage,
          birthDate: userToLogin.birthDate,
      };
      
      onLoginSuccess(loggedInUser);
    } else {
      setError(t.invalidCredentials);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-800 p-8 justify-center animate-slideInUp">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-white">UNI-IA</h1>
        <p className="text-indigo-300">{t.welcomeBack}</p>
      </div>

      {error && <div className="bg-red-500/20 text-red-300 p-3 rounded-md mb-4 text-sm">{error}</div>}

      <div className="space-y-6">
        <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <UserIcon />
            </div>
            <input
            type="text"
            placeholder={t.usernamePlaceholder}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg py-3 pl-10 pr-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
        </div>
        <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <LockIcon />
            </div>
            <input
            type={showPassword ? 'text' : 'password'}
            placeholder={t.passwordPlaceholder}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg py-3 pl-10 pr-10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                aria-label={showPassword ? t.hidePasswordAria : t.showPasswordAria}
            >
                {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
            </button>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <button
          onClick={handleLogin}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition transform hover:scale-105"
        >
          {t.loginButton}
        </button>
        <button
          onClick={onNavigateToSignUp}
          className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 rounded-lg transition"
        >
          {t.createAccountButton}
        </button>
      </div>

      <div className="mt-8 flex items-center justify-center">
        <LanguageIcon />
        <select 
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="bg-transparent text-gray-400 text-sm border-none focus:outline-none ml-2">
          <option value="pt-BR" className="bg-gray-800">Português</option>
          <option value="en-US" className="bg-gray-800">English</option>
          <option value="es" className="bg-gray-800">Español</option>
        </select>
      </div>
      {/* FIX: Removed 'jsx' prop to fix TypeScript error. */}
      <style>{`
        @keyframes slideInUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-slideInUp {
          animation: slideInUp 0.5s ease-out;
        }
      `}</style>
    </div>
  );
};

export default LoginScreen;