/**
 * Slack Notifications Utility
 * Sends formatted notifications to Slack via Incoming Webhooks
 */

interface SlackNotificationPayload {
  webhookUrl: string;
  leadType: 'brochure' | 'jpo' | 'candidature' | 'contact';
  contactName: string;
  email: string;
  program?: string;
  details?: Record<string, string>;
}

export async function sendSlackNotification(payload: SlackNotificationPayload): Promise<boolean> {
  try {
    const emoji: Record<string, string> = {
      brochure: '📄',
      jpo: '🏫',
      candidature: '🎓',
      contact: '💬'
    };

    const title: Record<string, string> = {
      brochure: 'Nouveau téléchargement de brochure',
      jpo: 'Nouvelle inscription JPO',
      candidature: 'Nouvelle candidature',
      contact: 'Nouveau message de contact'
    };

    const color: Record<string, string> = {
      brochure: '#3498db',
      jpo: '#2ecc71',
      candidature: '#9b59b6',
      contact: '#f39c12'
    };

    const fields: Array<{ type: string; text: string }> = [
      { 
        type: 'mrkdwn', 
        text: `*Nom:*\n${payload.contactName}` 
      },
      { 
        type: 'mrkdwn', 
        text: `*Email:*\n${payload.email}` 
      },
    ];

    if (payload.program) {
      fields.push({ 
        type: 'mrkdwn', 
        text: `*Programme:*\n${payload.program}` 
      });
    }

    if (payload.details) {
      Object.entries(payload.details).forEach(([key, value]) => {
        if (value) {
          fields.push({ 
            type: 'mrkdwn', 
            text: `*${key}:*\n${value}` 
          });
        }
      });
    }

    const timestamp = new Date().toLocaleString('fr-FR', { 
      timeZone: 'Europe/Paris',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const slackMessage = {
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: `${emoji[payload.leadType]} ${title[payload.leadType]}`,
            emoji: true
          }
        },
        {
          type: 'section',
          fields: fields
        },
        {
          type: 'context',
          elements: [
            {
              type: 'mrkdwn',
              text: `📅 ${timestamp}`
            }
          ]
        },
        {
          type: 'divider'
        }
      ],
      attachments: [{
        color: color[payload.leadType],
        blocks: [{
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `<https://weid.education/admin/crm|👀 Voir dans le CRM>`
          }
        }]
      }]
    };

    const response = await fetch(payload.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(slackMessage)
    });

    if (!response.ok) {
      console.error('Slack notification failed:', await response.text());
      return false;
    }

    console.log('Slack notification sent successfully for:', payload.leadType);
    return true;
  } catch (error) {
    console.error('Error sending Slack notification:', error);
    return false;
  }
}
