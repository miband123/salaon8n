import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, CreditCard, Filter, Search, ArrowLeft, RefreshCw } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Service } from '../types';

interface AppointmentsControlProps {
  onBack: () => void;
  services: Service[];
}

interface Appointment {
  id: string;
  client_name: string;
  service_id: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  payment_status: 'awaiting_payment' | 'paid' | 'pending_credit';
  created_at: string;
}

const AppointmentsControl = ({ onBack, services }: AppointmentsControlProps) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filteredAppointments, setFilteredAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filter, setFilter] = useState<'today' | 'week' | 'month' | 'all'>('today');
  const [searchTerm, setSearchTerm] = useState('');
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [appointments, filter, searchTerm]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError('');

      const { data, error: fetchError } = await supabase
        .from('appointments')
        .select('*')
        .gte('date', new Date().toISOString().split('T')[0]) // Only future appointments
        .order('date', { ascending: true })
        .order('time', { ascending: true });

      if (fetchError) throw fetchError;

      // Add payment_status field if it doesn't exist (default to awaiting_payment)
      const appointmentsWithPaymentStatus = (data || []).map(apt => ({
        ...apt,
        payment_status: apt.payment_status || 'awaiting_payment'
      }));

      setAppointments(appointmentsWithPaymentStatus);
    } catch (err) {
      console.error('Error fetching appointments:', err);
      setError('Erro ao carregar agendamentos');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...appointments];

    // Apply date filter
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    switch (filter) {
      case 'today':
        filtered = filtered.filter(apt => apt.date === todayStr);
        break;
      case 'week':
        const weekFromNow = new Date();
        weekFromNow.setDate(today.getDate() + 7);
        const weekStr = weekFromNow.toISOString().split('T')[0];
        filtered = filtered.filter(apt => apt.date >= todayStr && apt.date <= weekStr);
        break;
      case 'month':
        const monthFromNow = new Date();
        monthFromNow.setMonth(today.getMonth() + 1);
        const monthStr = monthFromNow.toISOString().split('T')[0];
        filtered = filtered.filter(apt => apt.date >= todayStr && apt.date <= monthStr);
        break;
      case 'all':
        // Show all future appointments (already filtered in fetchAppointments)
        break;
    }

    // Apply search filter
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(apt => 
        apt.client_name.toLowerCase().includes(search) ||
        apt.id.toLowerCase().includes(search)
      );
    }

    setFilteredAppointments(filtered);
  };

  const updatePaymentStatus = async (appointmentId: string, newStatus: 'awaiting_payment' | 'paid' | 'pending_credit') => {
    try {
      setUpdating(appointmentId);
      setError('');
      setSuccess('');

      const { error: updateError } = await supabase
        .from('appointments')
        .update({ 
          payment_status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', appointmentId);

      if (updateError) throw updateError;

      // Update local state
      setAppointments(prev => prev.map(apt => 
        apt.id === appointmentId 
          ? { ...apt, payment_status: newStatus }
          : apt
      ));

      setSuccess('Status atualizado com sucesso!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error updating payment status:', err);
      setError('Erro ao atualizar status');
    } finally {
      setUpdating(null);
    }
  };

  const getServiceName = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    return service?.name || 'Serviço não encontrado';
  };

  const getServicePrice = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    return service?.price || 0;
  };

  const formatDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'awaiting_payment':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'paid':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending_credit':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'awaiting_payment':
        return '🟡 Aguardando Pagamento';
      case 'paid':
        return '🟢 Pago';
      case 'pending_credit':
        return '🔵 Pendente (Fiado)';
      default:
        return 'Status Desconhecido';
    }
  };

  const getFilterLabel = (filterType: string) => {
    switch (filterType) {
      case 'today': return 'Hoje';
      case 'week': return 'Esta Semana';
      case 'month': return 'Este Mês';
      case 'all': return 'Todos';
      default: return 'Hoje';
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6">
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <button
              onClick={onBack}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors duration-200"
            >
              <ArrowLeft className="h-5 w-5" />
              <span className="text-sm font-medium hidden sm:inline">Voltar</span>
            </button>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Controle de Agendamentos</h2>
              <p className="text-sm text-gray-600 mt-1">Gerencie o status de pagamento dos agendamentos</p>
            </div>
          </div>
          <button
            onClick={fetchAppointments}
            className="flex items-center space-x-2 bg-purple-600 text-white px-3 py-2 rounded-md hover:bg-purple-700 transition duration-200"
          >
            <RefreshCw className="h-4 w-4" />
            <span className="hidden sm:inline">Atualizar</span>
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-md text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 bg-green-50 text-green-600 p-3 rounded-md text-sm">
            {success}
          </div>
        )}

        {/* Filters */}
        <div className="mb-6 space-y-4 sm:space-y-0 sm:flex sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {(['today', 'week', 'month', 'all'] as const).map((filterType) => (
              <button
                key={filterType}
                onClick={() => setFilter(filterType)}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                  filter === filterType
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {getFilterLabel(filterType)}
              </button>
            ))}
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Buscar por nome ou ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-sm w-full sm:w-64"
            />
          </div>
        </div>

        {/* Appointments Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cliente & Serviço
                </th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Horário
                </th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valor
                </th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAppointments.length > 0 ? (
                filteredAppointments.map((appointment) => (
                  <tr key={appointment.id} className="hover:bg-gray-50">
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        #{appointment.id.slice(-6).toUpperCase()}
                      </div>
                    </td>
                    <td className="px-3 sm:px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900 flex items-center">
                          <User className="h-4 w-4 text-gray-400 mr-2" />
                          {appointment.client_name}
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          {getServiceName(appointment.service_id)}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900">
                        <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                        <div>
                          <div>{formatDate(appointment.date)}</div>
                          <div className="text-gray-500 flex items-center mt-1">
                            <Clock className="h-3 w-3 mr-1" />
                            {appointment.time}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm font-medium text-green-600">
                        <CreditCard className="h-4 w-4 mr-1" />
                        R$ {getServicePrice(appointment.service_id).toFixed(2)}
                      </div>
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                      <select
                        value={appointment.payment_status}
                        onChange={(e) => updatePaymentStatus(appointment.id, e.target.value as any)}
                        disabled={updating === appointment.id}
                        className={`text-sm font-medium px-3 py-2 rounded-full border focus:outline-none focus:ring-2 focus:ring-purple-500 ${getStatusColor(appointment.payment_status)} ${
                          updating === appointment.id ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                        }`}
                      >
                        <option value="awaiting_payment">🟡 Aguardando Pagamento</option>
                        <option value="paid">🟢 Pago</option>
                        <option value="pending_credit">🔵 Pendente (Fiado)</option>
                      </select>
                      {updating === appointment.id && (
                        <div className="mt-1 flex justify-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-purple-600"></div>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="text-gray-500">
                      <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p className="text-lg font-medium">Nenhum agendamento encontrado</p>
                      <p className="text-sm mt-1">
                        {searchTerm 
                          ? `Nenhum resultado para "${searchTerm}"`
                          : `Nenhum agendamento para ${getFilterLabel(filter).toLowerCase()}`
                        }
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Summary */}
        {filteredAppointments.length > 0 && (
          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
              <div className="bg-yellow-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">
                  {filteredAppointments.filter(apt => apt.payment_status === 'awaiting_payment').length}
                </div>
                <div className="text-sm text-yellow-700">Aguardando Pagamento</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {filteredAppointments.filter(apt => apt.payment_status === 'paid').length}
                </div>
                <div className="text-sm text-green-700">Pagos</div>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {filteredAppointments.filter(apt => apt.payment_status === 'pending_credit').length}
                </div>
                <div className="text-sm text-blue-700">Pendentes (Fiado)</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppointmentsControl;