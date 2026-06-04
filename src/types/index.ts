export type SMSMessageType = 'Transactional' | 'Promotional';

export interface SendSMSOptions {
  /** Número no formato E.164: +5517999998888 */
  phoneNumber: string;
  message: string;
  /**
   * Transactional → maior confiabilidade (OTP, alertas críticos) — mais caro
   * Promotional   → menor custo (marketing, notificações gerais)
   */
  messageType?: SMSMessageType;
  /** Nome do remetente exibido no celular (nem todas operadoras suportam) */
  senderId?: string;
}

export interface SendSMSResult {
  messageId: string;
  phoneNumber: string;
  success: boolean;
}
