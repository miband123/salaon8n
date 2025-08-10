// Função para enviar dados do agendamento para webhook n8n
export const sendToWebhook = async (appointmentData: {
  nome: string;
  telefone: string;
  servico: string;
  data: string;
  horario: string;
  pagamento: string;
  valor: number;
}) => {
  try {
    // URL do webhook n8n
    const webhookUrl = import.meta.env.VITE_N8N_WEBHOOK_URL;
    
    if (!webhookUrl) {
      console.warn('VITE_N8N_WEBHOOK_URL não configurada no arquivo .env');
      return false;
    }

    console.log('Enviando dados para webhook:', webhookUrl);
    console.log('Dados:', appointmentData);
    
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(appointmentData),
      // Adiciona timeout para evitar requests infinitos
      signal: AbortSignal.timeout(10000), // 10 segundos
    });

    if (!response.ok) {
      console.error(`Webhook retornou status ${response.status}: ${response.statusText}`);
      return false;
    }

    console.log('Dados enviados para webhook n8n com sucesso');
    return true;
  } catch (error) {
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        console.error('Timeout ao conectar com webhook n8n');
      } else if (error.message.includes('Failed to fetch')) {
        console.error('Erro de conectividade com webhook n8n. Verifique:');
        console.error('1. Se a URL está correta:', import.meta.env.VITE_N8N_WEBHOOK_URL);
        console.error('2. Se o servidor n8n está online');
        console.error('3. Se há problemas de CORS no servidor n8n');
      } else {
        console.error('Erro ao enviar dados para webhook:', error.message);
      }
    } else {
      console.error('Erro desconhecido ao enviar dados para webhook:', error);
    }
    
    // Não interrompe o fluxo do agendamento se o webhook falhar
    return false;
  }
};