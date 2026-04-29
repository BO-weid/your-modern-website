/**
 * Slack Notifications Utility
 * Sends formatted notifications to Slack via Incoming Webhooks
 * Routes to different channels based on formation category
 */

type FormationCategory = 'prepa' | 'talents' | 'stage' | 'general';

// Mapping des programmes vers catégories
const PROGRAM_CATEGORIES: Record<string, FormationCategory> = {
  // Prépa ECG
  'prepa-ecg': 'prepa',
  'WeiD Prépa ECG': 'prepa',
  'programme-officiel-ecg': 'prepa',
  'Prépa ECG': 'prepa',

  // Prépa MPSI / PCSI / Scientifique
  'prepa-mpsi': 'prepa',
  'prepa-pcsi': 'prepa',
  'prepa-scientifique': 'prepa',
  'WeiD Prépa MPSI/MP2I': 'prepa',
  'WeiD Prépa PCSI': 'prepa',
  'programme-officiel-mpsi': 'prepa',
  'programme-officiel-pcsi': 'prepa',
  'Prépa MPSI': 'prepa',
  'Prépa PCSI': 'prepa',
  'PCSI': 'prepa',

  // School Talents
  'school-talents': 'talents',
  'WeiD School Talents': 'talents',
  'School Talents': 'talents',
  'School of Talents': 'talents',
  'comparatif-sportifs': 'talents',

  // Stages (brochures use these slugs)
  'summer-camp-tennis': 'stage',
  'summer-camp-aventure': 'stage',
  'stage-pre-rentree': 'stage',
  'stage-toussaint': 'stage',
  'stage-noel': 'stage',
  'stage-fevrier': 'stage',
  'stage-paques': 'stage',
  // Generic stage routing key (used by stage enrollment notifications)
  'stage-enrollment': 'stage',
};

/**
 * Get the appropriate Slack webhook URL based on program category
 */
export function getSlackWebhookForProgram(program?: string): string | null {
  if (!program) {
    return Deno.env.get("SLACK_WEBHOOK_GENERAL") || null;
  }
  
  const category = PROGRAM_CATEGORIES[program] || 'general';
  
  const webhooks: Record<FormationCategory, string | undefined> = {
    prepa: Deno.env.get("SLACK_WEBHOOK_PREPA"),
    talents: Deno.env.get("SLACK_WEBHOOK_TALENTS"),
    stage: Deno.env.get("SLACK_WEBHOOK_STAGE"),
    general: Deno.env.get("SLACK_WEBHOOK_GENERAL"),
  };
  
  return webhooks[category] || null;
}

/**
 * Get a category badge for display in Slack messages
 */
export function getCategoryBadge(program?: string): string {
  if (!program) return '📋 Général';
  const category = PROGRAM_CATEGORIES[program] || 'general';
  switch (category) {
    case 'prepa': return '📚 Prépa';
    case 'talents': return '🌟 School Talents';
    case 'stage': return '🏕️ Stage';
    default: return '📋 Général';
  }
}

interface SlackNotificationPayload {
  leadType: 'brochure' | 'jpo' | 'candidature' | 'contact' | 'assister_cours' | 'stage_enrollment';
  contactName: string;
  email: string;
  program?: string;
  details?: Record<string, string>;
}

export async function sendSlackNotification(payload: SlackNotificationPayload): Promise<boolean> {
  try {
    const webhookUrl = getSlackWebhookForProgram(payload.program);
    
    if (!webhookUrl) {
      console.log('No Slack webhook configured for program:', payload.program);
      return false;
    }

    const emoji: Record<string, string> = {
      brochure: '📄',
      jpo: '🏫',
      candidature: '🎓',
      contact: '💬',
      assister_cours: '📖',
      stage_enrollment: '🎯'
    };

    const title: Record<string, string> = {
      brochure: 'Nouveau téléchargement de brochure',
      jpo: 'Nouvelle inscription JPO',
      candidature: 'Nouvelle candidature',
      contact: 'Nouveau message de contact',
      assister_cours: 'Nouvelle demande d\'assister à un cours',
      stage_enrollment: 'Nouvelle inscription stage'
    };

    const color: Record<string, string> = {
      brochure: '#3498db',
      jpo: '#2ecc71',
      candidature: '#9b59b6',
      contact: '#f39c12',
      assister_cours: '#8e44ad',
      stage_enrollment: '#e67e22'
    };

    const categoryBadge = getCategoryBadge(payload.program);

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
      const programLabels: Record<string, string> = {
        'prepa-ecg': 'WeiD Prépa ECG',
        'prepa-mpsi': 'WeiD Prépa MPSI',
        'school-talents': 'WeiD School Talents',
      };
      fields.push({ 
        type: 'mrkdwn', 
        text: `*Programme:*\n${programLabels[payload.program] || payload.program}` 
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
            text: `${categoryBadge} | ${emoji[payload.leadType]} ${title[payload.leadType]}`,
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

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(slackMessage)
    });

    if (!response.ok) {
      console.error('Slack notification failed:', await response.text());
      return false;
    }

    console.log('Slack notification sent successfully for:', payload.leadType, '| Category:', categoryBadge);
    return true;
  } catch (error) {
    console.error('Error sending Slack notification:', error);
    return false;
  }
}
