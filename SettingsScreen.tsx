
import React, { useState, useMemo, useEffect } from 'react';
import { User } from '../types';
import { EditIcon } from './Icons';

interface SettingsScreenProps {
  user: User;
  onUpdateUser: (user: User) => void;
  onNavigateToHelp: () => void;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ user, onUpdateUser, onNavigateToHelp }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    country: user.country || 'Brasil',
    birthDate: user.birthDate || '',
    gender: user.gender || 'Prefiro não informar',
    appLanguage: user.notificationLanguage || 'pt-BR',
  });

  // When edit mode is activated, ensure form data is current with user prop
  useEffect(() => {
    if (isEditing) {
      setFormData({
        country: user.country || 'Brasil',
        birthDate: user.birthDate || '',
        gender: user.gender || 'Prefiro não informar',
        appLanguage: user.notificationLanguage || 'pt-BR',
      });
    }
  }, [isEditing, user]);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    onUpdateUser({
      ...user,
      country: formData.country,
      birthDate: formData.birthDate,
      gender: formData.gender,
      notificationLanguage: formData.appLanguage,
    });
    setIsEditing(false);
  };
  
  const handleCancel = () => {
    setIsEditing(false);
    // No need to reset formData state, useEffect will handle it next time editing starts
  };


  const age = useMemo(() => {
    const dateToUse = isEditing ? formData.birthDate : user.birthDate;
    if (!dateToUse) return null;
    const today = new Date();
    const birth = new Date(dateToUse);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  }, [isEditing, formData.birthDate, user.birthDate]);

  const InputField: React.FC<{ label: string; type: string; value: string; name: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; placeholder?: string; disabled?: boolean; }> = 
  ({ label, type, value, name, onChange, placeholder, disabled }) => (
    <div>
      <label className="block text-sm font-medium text-gray-400 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        name={name}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full bg-gray-700 border border-gray-600 rounded-lg py-2 px-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-900 disabled:text-gray-400 disabled:cursor-not-allowed"
      />
    </div>
  );
  
  const SelectField: React.FC<{ label: string; value: string; name: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; disabled?: boolean; children: React.ReactNode }> = ({ label, value, name, onChange, disabled, children }) => (
      <div>
        <label className="block text-sm font-medium text-gray-400 mb-1">{label}</label>
        <select 
            value={value} 
            name={name}
            onChange={onChange}
            disabled={disabled}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-900 disabled:text-gray-400 disabled:cursor-not-allowed">
            {children}
        </select>
      </div>
  );

  return (
    <div className="flex flex-col h-full bg-gray-800 p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Perfil e Configurações</h2>
        {!isEditing && (
            <button onClick={() => setIsEditing(true)} className="p-2 rounded-full hover:bg-gray-700 transition" aria-label="Editar Perfil">
                <EditIcon className="w-6 h-6 text-indigo-400" />
            </button>
        )}
      </div>
      <div className="flex-grow overflow-y-auto space-y-6 pr-2">
        <div className="text-center">
            <img src={user.profilePicture || `https://i.pravatar.cc/150?u=${user.username}`} alt="Profile" className="w-24 h-24 rounded-full mx-auto mb-2 border-4 border-indigo-500" />
            <h3 className="text-xl font-semibold">{user.username}</h3>
            <p className="text-sm text-gray-400">{user.email}</p>
        </div>

        {/* Gamification hint */}
        <div className="bg-gray-700/50 rounded-lg p-3 flex justify-around text-center">
            <div>
                <p className="text-xs text-indigo-300">Pontos</p>
                <p className="font-bold text-lg">1,250</p>
            </div>
            <div>
                <p className="text-xs text-indigo-300">Nível</p>
                <p className="font-bold text-lg">Comunicador</p>
            </div>
        </div>

        <div className="space-y-4">
            <h4 className="font-semibold text-lg border-b border-gray-700 pb-2">Dados Pessoais</h4>
            <InputField label="País de Nascimento" type="text" name="country" value={formData.country} onChange={handleInputChange} placeholder="Brasil" disabled={!isEditing} />
            <InputField label="Data de Nascimento" type="date" name="birthDate" value={formData.birthDate} onChange={handleInputChange} disabled={!isEditing} />
            {age !== null && <p className="text-sm text-gray-400">Idade: {age} anos</p>}
            <SelectField label="Sexo" name="gender" value={formData.gender} onChange={handleInputChange} disabled={!isEditing}>
                <option>Prefiro não informar</option>
                <option>Masculino</option>
                <option>Feminino</option>
                <option>Não-binário</option>
            </SelectField>
        </div>

        <div className="space-y-4">
            <h4 className="font-semibold text-lg border-b border-gray-700 pb-2">Preferências</h4>
             <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Línguas que fala</label>
                <p className="text-sm text-gray-300 bg-gray-900 p-2 rounded-lg">Português, Inglês</p>
            </div>
            <SelectField label="Idioma do Aplicativo" name="appLanguage" value={formData.appLanguage} onChange={handleInputChange} disabled={!isEditing}>
                <option value="pt-BR">Português</option>
                <option value="en-US">English</option>
                <option value="es">Español</option>
            </SelectField>
        </div>

         <div className="space-y-4">
            <h4 className="font-semibold text-lg border-b border-gray-700 pb-2">Outros</h4>
            <div className="flex justify-between items-center bg-gray-700/50 p-3 rounded-lg">
                <span className="font-medium">Notificações</span>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" value="" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
            </div>
             <button onClick={onNavigateToHelp} className="w-full text-left bg-gray-700/50 p-3 rounded-lg hover:bg-gray-700">Ajuda e Suporte</button>
        </div>
      </div>
      {isEditing && (
        <div className="flex-shrink-0 pt-4 mt-4 border-t border-gray-700 flex items-center space-x-4">
            <button onClick={handleCancel} className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-2.5 rounded-lg transition">
                Cancelar
            </button>
            <button onClick={handleSave} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-lg transition">
                Salvar
            </button>
        </div>
      )}
    </div>
  );
};

export default SettingsScreen;