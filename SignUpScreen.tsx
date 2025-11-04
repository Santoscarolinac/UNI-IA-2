

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { PASSWORD_CRITERIA } from '../constants';
import { UserIcon, LockIcon, MailIcon, PhoneIcon, CameraIcon, EyeIcon, EyeSlashIcon, LanguageIcon, CalendarIcon, GalleryIcon } from './Icons';
import { translations } from '../translations';

interface SignUpScreenProps {
  onSignUpSuccess: (message: string) => void;
  onNavigateToLogin: () => void;
}

interface PasswordValidation {
  minLength: boolean;
  uppercase: boolean;
  lowercase: boolean;
  number: boolean;
  symbol: boolean;
}

const PasswordStrengthIndicator: React.FC<{ validation: PasswordValidation, t: Record<string, string> }> = ({ validation, t }) => {
    const strength = useMemo(() => Object.values(validation).filter(Boolean).length, [validation]);
    const color = useMemo(() => {
        if (strength <= 2) return 'bg-red-500';
        if (strength <= 4) return 'bg-yellow-500';
        return 'bg-green-500';
    }, [strength]);

    return (
        <div>
            <div className="w-full bg-gray-600 rounded-full h-2 mt-2">
                <div className={`${color} h-2 rounded-full`} style={{ width: `${(strength / 5) * 100}%` }}></div>
            </div>
            <div className="grid grid-cols-2 text-xs mt-2 gap-x-4 text-gray-400">
                <span className={validation.minLength ? 'text-green-400' : ''}>{t.passwordCriteriaMinLength}</span>
                <span className={validation.uppercase ? 'text-green-400' : ''}>{t.passwordCriteriaUppercase}</span>
                <span className={validation.lowercase ? 'text-green-400' : ''}>{t.passwordCriteriaLowercase}</span>
                <span className={validation.number ? 'text-green-400' : ''}>{t.passwordCriteriaNumber}</span>
                <span className={validation.symbol ? 'text-green-400' : ''}>{t.passwordCriteriaSymbol}</span>
            </div>
        </div>
    );
};


const SignUpScreen: React.FC<SignUpScreenProps> = ({ onSignUpSuccess, onNavigateToLogin }) => {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [language, setLanguage] = useState('pt-BR');
  const [notificationLanguage, setNotificationLanguage] = useState('pt-BR');
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = translations[language];

  const validation: PasswordValidation = useMemo(() => ({
    minLength: password.length >= PASSWORD_CRITERIA.minLength,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  }), [password]);
  
  // Effect to handle camera stream activation and cleanup
  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        streamRef.current = stream;
        const videoElement = videoRef.current;
        if (videoElement) {
          videoElement.srcObject = stream;
          videoElement.onloadedmetadata = () => {
            videoElement.play().catch(err => {
              console.error("Error playing camera stream:", err);
              setError("Não foi possível iniciar a câmera.");
            });
          };
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setError("Não foi possível acessar a câmera. Verifique as permissões.");
        setIsCameraModalOpen(false); // Close modal on error
      }
    };

    if (isCameraModalOpen) {
      startCamera();
    } else {
      // Cleanup: stop the stream when the modal is closed
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    }

    // Cleanup function when the component unmounts
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [isCameraModalOpen]);


  const openCameraModal = () => {
    setError(''); // Clear previous errors before opening
    setIsCameraModalOpen(true);
  };

  const closeCameraModal = () => {
    setIsCameraModalOpen(false);
  };
  
  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext('2d');
        if (context) {
            context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
            const dataUrl = canvas.toDataURL('image/jpeg');
            setProfilePic(dataUrl);
            closeCameraModal();
        }
    }
  };
  
  const handleChooseFromGallery = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        if (!file.type.startsWith('image/')) {
            setError(t.invalidFileType);
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            if (e.target?.result) {
                setProfilePic(e.target.result as string);
            }
        };
        reader.onerror = () => {
            setError(t.fileReadError);
        };
        reader.readAsDataURL(file);
    }
  };


  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 11) value = value.slice(0, 11);
    if (value.length > 2) {
      value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
    }
    if (value.length > 9) {
        value = `${value.slice(0, 10)}-${value.slice(10)}`;
    }
    setPhone(value);
  };

  const handleSignUp = () => {
    setError('');
    if (!profilePic) {
      setError(t.photoIsRequired);
      return;
    }
    if (!email || !username || !password || !confirmPassword || !birthDate) {
      setError(t.fillAllRequiredFields);
      return;
    }
    if (password !== confirmPassword) {
      setError(t.passwordMismatch);
      return;
    }
    const allCriteriaMet = Object.values(validation).every(Boolean);
    if (!allCriteriaMet) {
      setError(t.passwordDoesNotMeetCriteria);
      return;
    }
    
    const storedUsers: any[] = JSON.parse(localStorage.getItem('users') || '[]');
    const userExists = storedUsers.some(u => u.username === username || u.email === email);

    if (userExists) {
      setError(t.userAlreadyExists);
      return;
    }

    const newUser = {
      username,
      email,
      phone,
      birthDate,
      password,
      profilePicture: profilePic,
      notificationLanguage,
    };

    storedUsers.push(newUser);
    localStorage.setItem('users', JSON.stringify(storedUsers));
    
    onSignUpSuccess(t.signupSuccess);
  };

  return (
    <div className="flex flex-col h-full bg-gray-800 p-6 animate-slideInUp">
      {isCameraModalOpen && (
        <div className="fixed inset-0 bg-black/80 flex flex-col items-center justify-center z-50 p-4 animate-fadeIn">
            <h3 className="text-2xl font-bold text-white mb-4">Posicione seu rosto</h3>
            <div className="relative w-full max-w-sm mb-6 rounded-lg overflow-hidden border-2 border-indigo-500">
                <video ref={videoRef} autoPlay playsInline muted className="w-full" style={{ transform: 'scaleX(-1)' }}/>
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div 
                        className="w-3/4 h-5/6 border-4 border-dashed border-white/70 rounded-[50%]"
                        style={{ animation: 'pulse-border 2s infinite' }}
                    ></div>
                </div>
            </div>
            <div className="flex space-x-6">
                <button onClick={handleCapture} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-full text-lg transition transform hover:scale-105">
                    Capturar
                </button>
                <button onClick={closeCameraModal} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-8 rounded-full text-lg transition transform hover:scale-105">
                    Cancelar
                </button>
            </div>
            <canvas ref={canvasRef} className="hidden"></canvas>
        </div>
      )}
      <h2 className="text-3xl font-bold text-white mb-6 text-center">{t.createAccountTitle}</h2>
      
      {error && <div className="bg-red-500/20 text-red-300 p-3 rounded-md mb-4 text-sm">{error}</div>}

      <div className="flex-grow overflow-y-auto space-y-4 pr-2">
        <div className="flex flex-col items-center mb-4">
            <div className="w-24 h-24 rounded-full bg-gray-700 flex items-center justify-center border-2 border-indigo-500 mb-3 p-1">
                {profilePic ? (
                    <img src={profilePic} alt="Profile" className="w-full h-full rounded-full object-cover" />
                ) : (
                    <div className="w-full h-full rounded-full bg-gray-600 flex items-center justify-center">
                        <UserIcon className="w-12 h-12 text-gray-400" />
                    </div>
                )}
            </div>
            <div className="flex items-center space-x-4">
                <button type="button" onClick={openCameraModal} className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg text-sm flex items-center space-x-2 transition transform hover:scale-105">
                    <CameraIcon className="w-5 h-5 text-white" />
                    <span>{t.takePictureButton}</span>
                </button>
                <button type="button" onClick={handleChooseFromGallery} className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded-lg text-sm flex items-center space-x-2 transition transform hover:scale-105">
                    <GalleryIcon className="w-5 h-5 text-white" />
                    <span>{t.chooseFromGalleryButton}</span>
                </button>
            </div>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept="image/*"
                className="hidden"
            />
        </div>

        <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><MailIcon /></div>
            <input type="email" placeholder={t.emailPlaceholder} value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg py-3 pl-10 pr-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><PhoneIcon /></div>
            <input type="tel" placeholder={t.phonePlaceholder} value={phone} onChange={handlePhoneChange} className="w-full bg-gray-700 border border-gray-600 rounded-lg py-3 pl-10 pr-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><UserIcon /></div>
            <input type="text" placeholder={t.usernamePlaceholder} value={username} onChange={e => setUsername(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg py-3 pl-10 pr-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">{t.dateOfBirthPlaceholder}</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><CalendarIcon /></div>
                <input
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>
        </div>
        <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><LockIcon /></div>
            <input type={showPassword ? 'text' : 'password'} placeholder={t.passwordPlaceholder} value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg py-3 pl-10 pr-10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                aria-label={showPassword ? t.hidePasswordAria : t.showPasswordAria}
            >
                {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
            </button>
        </div>
        <PasswordStrengthIndicator validation={validation} t={t} />
        <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><LockIcon /></div>
            <input type={showConfirmPassword ? 'text' : 'password'} placeholder={t.confirmPasswordPlaceholder} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-lg py-3 pl-10 pr-10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                aria-label={showConfirmPassword ? t.hidePasswordAria : t.showPasswordAria}
            >
                {showConfirmPassword ? <EyeSlashIcon /> : <EyeIcon />}
            </button>
        </div>
         <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-400">{t.notificationLanguageLabel}</span>
            <select value={notificationLanguage} onChange={e => setNotificationLanguage(e.target.value)} className="bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm text-white">
                <option value="pt-BR">Português</option>
                <option value="en-US">English</option>
                <option value="es">Español</option>
            </select>
        </div>
      </div>
      
      <div className="mt-6 space-y-3 pt-4 border-t border-gray-700">
        <button onClick={handleSignUp} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition">{t.registerButton}</button>
        <button onClick={onNavigateToLogin} className="w-full text-center text-indigo-400 hover:text-indigo-300 text-sm py-2">{t.alreadyHaveAccountButton}</button>
      </div>

       <div className="mt-4 flex items-center justify-center">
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

      <style>{`
        @keyframes slideInUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-slideInUp {
          animation: slideInUp 0.5s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-in-out;
        }
        @keyframes pulse-border {
          0% { border-color: rgba(255, 255, 255, 0.7); }
          50% { border-color: rgba(255, 255, 255, 0.3); }
          100% { border-color: rgba(255, 255, 255, 0.7); }
        }
      `}</style>
    </div>
  );
};

export default SignUpScreen;