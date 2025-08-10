import React, { useState, useEffect } from 'react';
import { Users, Phone, Mail, Calendar, Filter, Search, ArrowLeft, RefreshCw, MessageCircle, Star, TrendingUp } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface LeadsManagerProps {
  onBack: () => void;
}

interface Lead {
  id: string;
  full_name: string;
  whatsapp: string;
  email?: string;
  source: string;
  status: 'new' | 'contacted' | 'converted' | 'lost';
  notes?: string;
  created_at: string;
  updated_at: string;
}

const LeadsManager = ({ onBack }: LeadsManagerProps) => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'new' | 'contacted' | 'converted' | 'lost'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    fetchLeads();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [leads, statusFilter, searchTerm]);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      setError('');

      const { data, error: fetchError } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      setLeads(data || []);
    } catch (err) {
      console.error('Error fetching leads:', err);
      setError('Erro ao carregar leads');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...leads];

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(lead => lead.status === statusFilter);
    }

    // Apply search filter
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(lead => 
        lead.full_name.toLowerCase().includes(search) ||
        lead.whatsapp.includes(search) ||
        (lead.email && lead.email.toLowerCase().includes(search))
      );
    }

    setFilteredLeads(filtered);
  };

  const updateLeadStatus = async (leadId: string, newStatus: Lead['status']) => {
    try {
      setUpdating(leadId);
      setError('');
      setSuccess('');

      const { error: updateError } = await supabase
        .from('leads')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', leadId);

      if (updateError) throw updateError;

      // Update local state
      setLeads(prev => prev.map(lead => 
        lead.id === leadId 
          ? { ...lead, status: newStatus, updated_at: new Date().toISOString() }
          : lead
      ));

      setSuccess('Status atualizado com sucesso!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error updating lead status:', err);
      setError('Erro ao atualizar status');
    } finally {
      setUpdating(null);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatWhatsApp = (whatsapp: string) => {
    const numbers = whatsapp.replace(/\D/g, '');
    if (numbers.length === 11) {
      return numbers.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    } else if (numbers.length === 10) {
      return numbers.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    }
    return whatsapp;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'contacted':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'converted':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'lost':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'new':
        return '🔵 Novo';
      case 'contacted':
        return '🟡 Contatado';
      case 'converted':
        return '🟢 Convertido';
      case 'lost':
        return '🔴 Perdido';
      default:
        return 'Status Desconhecido';
    }
  };

  const getFilterLabel = (filterType: string) => {
    switch (filterType) {
      case 'all': return 'Todos';
      case 'new': return 'Novos';
      case 'contacted': return 'Contatados';
      case 'converted': return 'Convertidos';
      case 'lost': return 'Perdidos';
      default: return 'Todos';
    }
  };

  const handleWhatsAppContact = (whatsapp: string, name: string) => {
    // Se o número já tem DDI, usar como está, senão adicionar 55
    const cleanNumber = whatsapp.replace(/\D/g, '');
    const formattedNumber = cleanNumber.startsWith('55') ? cleanNumber : `55${cleanNumber}`;
    const message = `Olá ${name}! Aqui é do SALON TIME. Como posso ajudá-la?`;
    
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (isMobile) {
      const mobileUrl = `https://wa.me/${formattedNumber}?text=${encodeURIComponent(message)}`;
      window.open(mobileUrl, '_blank');
    } else {
      const whatsappUrl = `https://web.whatsapp.com/send?phone=${formattedNumber}&text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');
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
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Gerenciar Leads</h2>
              <p className="text-sm text-gray-600 mt-1">Controle e acompanhe seus potenciais clientes</p>
            </div>
          </div>
          <button
            onClick={fetchLeads}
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
            {(['all', 'new', 'contacted', 'converted', 'lost'] as const).map((filterType) => (
              <button
                key={filterType}
                onClick={() => setStatusFilter(filterType)}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                  statusFilter === filterType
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
              placeholder="Buscar por nome, WhatsApp ou email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-sm w-full sm:w-80"
            />
          </div>
        </div>

        {/* Leads Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contato
                </th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Origem
                </th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data
                </th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredLeads.length > 0 ? (
                filteredLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-gray-50">
                    <td className="px-3 sm:px-6 py-4">
                      <div className="flex items-center">
                        <div className="flex items-center justify-center w-10 h-10 bg-purple-100 rounded-full mr-3">
                          <Users className="h-5 w-5 text-purple-600" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{lead.full_name}</div>
                          <div className="text-sm text-gray-500">#{lead.id.slice(-6).toUpperCase()}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 sm:px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center text-sm text-gray-900">
                          <Phone className="h-4 w-4 text-gray-400 mr-2" />
                          {formatWhatsApp(lead.whatsapp)}
                        </div>
                        {lead.email && (
                          <div className="flex items-center text-sm text-gray-500">
                            <Mail className="h-4 w-4 text-gray-400 mr-2" />
                            {lead.email}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {lead.source === 'appointment_booking' ? 'Agendamento' : lead.source}
                      </span>
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center text-sm text-gray-900">
                        <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                        {formatDate(lead.created_at)}
                      </div>
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                      <select
                        value={lead.status}
                        onChange={(e) => updateLeadStatus(lead.id, e.target.value as Lead['status'])}
                        disabled={updating === lead.id}
                        className={`text-sm font-medium px-3 py-2 rounded-full border focus:outline-none focus:ring-2 focus:ring-purple-500 ${getStatusColor(lead.status)} ${
                          updating === lead.id ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                        }`}
                      >
                        <option value="new">🔵 Novo</option>
                        <option value="contacted">🟡 Contatado</option>
                        <option value="converted">🟢 Convertido</option>
                        <option value="lost">🔴 Perdido</option>
                      </select>
                      {updating === lead.id && (
                        <div className="mt-1 flex justify-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-purple-600"></div>
                        </div>
                      )}
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleWhatsAppContact(lead.whatsapp, lead.full_name)}
                        className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200"
                      >
                        <MessageCircle className="h-4 w-4 mr-1" />
                        WhatsApp
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="text-gray-500">
                      <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p className="text-lg font-medium">Nenhum lead encontrado</p>
                      <p className="text-sm mt-1">
                        {searchTerm 
                          ? `Nenhum resultado para "${searchTerm}"`
                          : `Nenhum lead com status "${getFilterLabel(statusFilter).toLowerCase()}"`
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
        {filteredLeads.length > 0 && (
          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {leads.filter(lead => lead.status === 'new').length}
                </div>
                <div className="text-sm text-blue-700">Novos</div>
              </div>
              <div className="bg-yellow-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">
                  {leads.filter(lead => lead.status === 'contacted').length}
                </div>
                <div className="text-sm text-yellow-700">Contatados</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {leads.filter(lead => lead.status === 'converted').length}
                </div>
                <div className="text-sm text-green-700">Convertidos</div>
              </div>
              <div className="bg-red-50 p-4 rounded-lg">
                <div className="text-2xl font-bold text-red-600">
                  {leads.filter(lead => lead.status === 'lost').length}
                </div>
                <div className="text-sm text-red-700">Perdidos</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadsManager;