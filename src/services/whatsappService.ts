export interface WhatsAppChannel {
  id: number | string;
  name: string;
  type: string;
  phoneNumberId?: string;
  wabaId?: string;
  accessToken?: string;
  apiUrl?: string;
}

/**
 * Envia uma mensagem usando a API Oficial do WhatsApp (Meta Cloud API)
 */
export const sendOfficialMessage = async (
  phoneNumberId: string,
  accessToken: string,
  to: string,
  message: string | any,
  isTemplate: boolean = false
) => {
  const url = `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`;
  
  const payload: any = {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: to,
  };

  if (isTemplate && typeof message !== 'string') {
    payload.type = 'template';
    payload.template = message;
  } else {
    payload.type = 'text';
    payload.text = {
      preview_url: false,
      body: message as string
    };
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`Erro na API Oficial: ${errorData.error?.message || 'Erro desconhecido'}`);
  }

  return await response.json();
};

/**
 * Envia uma mensagem usando uma API Não Oficial (ex: Evolution API, Z-API, Baileys)
 */
export const sendUnofficialMessage = async (
  apiUrl: string,
  to: string,
  message: string
) => {
  // Exemplo genérico para APIs não oficiais.
  // O formato exato do payload depende da biblioteca/API que você roda no backend.
  const response = await fetch(`${apiUrl}/message/sendText`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': 'SUA_API_KEY_AQUI' // Idealmente viria das configurações do canal
    },
    body: JSON.stringify({
      number: to,
      options: {
        delay: 1200,
        presence: 'composing'
      },
      textMessage: {
        text: message
      }
    })
  });

  if (!response.ok) {
    throw new Error('Erro ao enviar mensagem pela API não oficial');
  }

  return await response.json();
};

/**
 * Função unificada para disparo de mensagens.
 * Roteia automaticamente para a API correta com base no tipo do canal.
 */
export const sendWhatsAppMessage = async (
  channel: WhatsAppChannel,
  to: string,
  message: string | any,
  isTemplate: boolean = false
) => {
  // Formata o número para remover caracteres especiais (deixa apenas números)
  const formattedNumber = to.replace(/\D/g, '');

  if (!formattedNumber) {
    throw new Error('Número de destino inválido.');
  }

  if (channel.type === 'whatsapp_official') {
    if (!channel.phoneNumberId || !channel.accessToken) {
      throw new Error('Credenciais da API Oficial (Token ou ID do Número) ausentes neste canal.');
    }
    return sendOfficialMessage(channel.phoneNumberId, channel.accessToken, formattedNumber, message, isTemplate);
    
  } else if (channel.type === 'whatsapp') {
    // Para a API não oficial, usamos uma URL de base configurada ou um mock
    const apiUrl = channel.apiUrl || 'http://localhost:8080';
    
    console.log(`[Mock] Preparando envio via API Não Oficial para ${formattedNumber}: ${message}`);
    
    // Como estamos no frontend sem um backend real conectado por padrão,
    // vamos simular o sucesso para fins de demonstração.
    // Em produção, você descomentaria a linha abaixo:
    // return sendUnofficialMessage(apiUrl, formattedNumber, message);
    
    return new Promise((resolve) => {
      setTimeout(() => resolve({ 
        status: 'success', 
        message: 'Mensagem enviada com sucesso (Simulação API Não Oficial)' 
      }), 1500);
    });
    
  } else {
    throw new Error('Tipo de canal não suportado para este disparo. Use um canal WhatsApp.');
  }
};

/**
 * Busca os templates aprovados na API da Meta para um canal WhatsApp Oficial
 */
export const fetchWhatsAppTemplates = async (wabaId: string, accessToken: string) => {
  // Mock apenas para testes locais com a string exata 'mock_token'
  if (accessToken === 'mock_token') {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          { 
            name: 'boas_vindas', 
            status: 'APPROVED', 
            category: 'MARKETING', 
            language: 'pt_BR',
            components: [{ type: 'BODY', text: 'Olá {{1}}, bem-vindo à nossa loja! Aproveite o cupom {{2}}.' }]
          },
          { 
            name: 'atualizacao_pedido', 
            status: 'APPROVED', 
            category: 'UTILITY', 
            language: 'pt_BR',
            components: [{ type: 'BODY', text: 'Seu pedido {{1}} foi atualizado para: {{2}}.' }]
          },
          { name: 'pesquisa_satisfacao', status: 'PENDING', category: 'MARKETING', language: 'pt_BR' },
          { name: 'aviso_promocao', status: 'REJECTED', category: 'MARKETING', language: 'pt_BR' },
          { 
            name: 'lembrete_agenda', 
            status: 'APPROVED', 
            category: 'UTILITY', 
            language: 'pt_BR',
            components: [{ type: 'BODY', text: 'Lembrete: Você tem um horário marcado para {{1}} às {{2}}.' }]
          }
        ]);
      }, 1000);
    });
  }

  if (!wabaId || !accessToken) {
    throw new Error('WABA ID e Token de Acesso são obrigatórios para buscar templates.');
  }

  try {
    // Obter os templates diretamente usando o WABA ID
    const templatesResponse = await fetch(`https://graph.facebook.com/v18.0/${wabaId}/message_templates`, {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });

    if (!templatesResponse.ok) {
      const errorData = await templatesResponse.json();
      throw new Error(errorData.error?.message || 'Falha ao obter templates aprovados.');
    }

    const templatesData = await templatesResponse.json();
    return templatesData.data; // Array de templates
  } catch (error: any) {
    throw new Error(`Erro na integração com a Meta: ${error.message}`);
  }
};
