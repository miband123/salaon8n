import React, { useState } from 'react';
import { User, Phone, X, CheckCircle, Globe } from 'lucide-react';
import { sendToWebhook } from '../lib/webhook';

interface ClientInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (clientInfo: { name: string; whatsapp: string }) => void;
  appointmentData: {
    name: string;
    service: string;
    date: string;
    time: string;
  };
}

const ClientInfoModal = ({ isOpen, onClose, onSubmit, appointmentData }: ClientInfoModalProps) => {
  const [name, setName] = useState(appointmentData.name || '');
  const [whatsapp, setWhatsapp] = useState('');
  const [countryCode, setCountryCode] = useState('55');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 11) {
      return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
    return value;
  };

  const formatPhoneForWhatsApp = (phone: string, ddi: string) => {
    const numbers = phone.replace(/\D/g, '');
    return `${ddi}${numbers}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    setWhatsapp(formatted);
  };

  const validateForm = () => {
    if (!name.trim()) {
      setError('Nome é obrigatório');
      return false;
    }

    if (!whatsapp.trim()) {
      setError('WhatsApp é obrigatório');
      return false;
    }

    if (!countryCode.trim()) {
      setError('Código do país é obrigatório');
      return false;
    }

    const phoneNumbers = whatsapp.replace(/\D/g, '');
    if (phoneNumbers.length < 10 || phoneNumbers.length > 11) {
      setError('WhatsApp deve ter 10 ou 11 dígitos');
      return false;
    }

    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    // Simulate a brief loading state for better UX
    setTimeout(() => {
      // Formatar telefone para WhatsApp (DDI + número)
      const formattedWhatsApp = formatPhoneForWhatsApp(whatsapp, countryCode);
      
      const clientData = {
        name: name.trim(),
        whatsapp: formattedWhatsApp
      };
      
      onSubmit({
        name: name.trim(),
        whatsapp: formattedWhatsApp
      });
      setLoading(false);
    }, 500);
  };

  const formatDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="relative max-w-md w-full">
        {/* Animated background */}
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-pink-600/10 rounded-3xl blur-xl"></div>
        
        <div className="relative backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl rounded-3xl overflow-hidden">
          {/* Header */}
          <div className="relative bg-gradient-to-r from-purple-600/20 via-pink-600/20 to-purple-600/20 p-6 border-b border-white/10">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600/5 via-transparent to-pink-600/5 animate-pulse"></div>
            <div className="relative flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl shadow-2xl">
                  <CheckCircle className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent">
                    Confirmar Dados
                  </h3>
                  <p className="text-gray-300 text-sm">
                    Para finalizar seu agendamento
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-white transition-colors duration-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Appointment Summary */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 rounded-2xl blur-lg"></div>
              <div className="relative bg-gradient-to-r from-blue-500/10 to-indigo-500/10 backdrop-blur-sm border border-blue-400/20 rounded-2xl p-4">
                <h4 className="font-bold text-blue-200 text-sm mb-2">Resumo do Agendamento</h4>
                <div className="space-y-1 text-sm">
                  <p className="text-blue-100">
                    <span className="text-blue-300">Data:</span> {formatDate(appointmentData.date)}
                  </p>
                  <p className="text-blue-100">
                    <span className="text-blue-300">Horário:</span> {appointmentData.time}
                  </p>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/20 border border-red-400/30 text-red-200 px-4 py-3 rounded-2xl text-sm backdrop-blur-sm">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name Field */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-200">
                  Nome Completo *
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400 group-focus-within:text-purple-400 transition-colors" />
                  </div>
                  <input
                    type="text"
                    required
                    className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-400/50 backdrop-blur-sm transition-all"
                    placeholder="Digite seu nome completo"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>

              {/* Country Code Field */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-200">
                  Código do País *
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Globe className="h-5 w-5 text-gray-400 group-focus-within:text-purple-400 transition-colors" />
                  </div>
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-400/50 backdrop-blur-sm transition-all"
                  >
                    <option value="55" className="bg-slate-800 text-white">🇧🇷 +55 (Brasil)</option>
                    <option value="1" className="bg-slate-800 text-white">🇺🇸 +1 (EUA/Canadá)</option>
                    <option value="54" className="bg-slate-800 text-white">🇦🇷 +54 (Argentina)</option>
                    <option value="56" className="bg-slate-800 text-white">🇨🇱 +56 (Chile)</option>
                    <option value="57" className="bg-slate-800 text-white">🇨🇴 +57 (Colômbia)</option>
                    <option value="51" className="bg-slate-800 text-white">🇵🇪 +51 (Peru)</option>
                    <option value="598" className="bg-slate-800 text-white">🇺🇾 +598 (Uruguai)</option>
                    <option value="595" className="bg-slate-800 text-white">🇵🇾 +595 (Paraguai)</option>
                  </select>
                </div>
              </div>

              {/* WhatsApp Field */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-200">
                  WhatsApp *
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Phone className="h-5 w-5 text-gray-400 group-focus-within:text-purple-400 transition-colors" />
                  </div>
                  <div className="absolute inset-y-0 left-12 pl-2 flex items-center pointer-events-none">
                    <span className="text-gray-400 text-sm">+{countryCode}</span>
                  </div>
                  <input
                    type="tel"
                    required
                    className="w-full pl-20 pr-4 py-3 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-400/50 backdrop-blur-sm transition-all"
                    placeholder="(11) 99999-9999"
                    value={whatsapp}
                    onChange={handlePhoneChange}
                    maxLength={15}
                  />
                </div>
                <p className="text-gray-400 text-xs">
                  Formato final: +{countryCode}{whatsapp.replace(/\D/g, '')} - Usaremos este número para confirmar seu agendamento
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold rounded-2xl shadow-2xl hover:shadow-purple-500/25 transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50"
              >
                {loading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                    <span>Processando...</span>
                  </div>
                ) : (
                  <span className="flex items-center justify-center space-x-2">
                    <CheckCircle className="h-5 w-5" />
                    <span>Continuar para Pagamento</span>
                  </span>
                )}
              </button>
            </form>

            {/* Info Note */}
            <div className="text-center">
              <p className="text-gray-400 text-xs">
                Seus dados são seguros e usados apenas para este agendamento
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientInfoModal;