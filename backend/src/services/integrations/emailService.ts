export interface EmailNotification {
  to: string;
  subject: string;
  template: 'WELCOME' | 'SUBSCRIPTION_UPGRADED' | 'PAYMENT_FAILED' | 'JOB_COMPLETED' | 'CONCURRENT_STREAM_ALERT';
  data: Record<string, any>;
  sentAt: Date;
}

export class EmailNotificationService {
  private sentMails: EmailNotification[] = [];

  async send(params: Omit<EmailNotification, 'sentAt'>): Promise<{ success: boolean; messageId: string }> {
    const record: EmailNotification = {
      ...params,
      sentAt: new Date()
    };
    this.sentMails.push(record);

    if (process.env.NODE_ENV !== 'test') {
      console.log(`[Email Sandbox] To: ${params.to} | Subject: ${params.subject} [Template: ${params.template}]`);
    }

    return {
      success: true,
      messageId: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
    };
  }

  getSentMails(): EmailNotification[] {
    return this.sentMails;
  }

  clear() {
    this.sentMails = [];
  }
}

export const emailService = new EmailNotificationService();
