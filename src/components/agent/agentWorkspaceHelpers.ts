export const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function extractPromptFromRequestInit(init?: RequestInit): string {
  if (!init || typeof init.body !== 'string') return '';
  try {
    const parsed = JSON.parse(init.body) as {
      messages?: { role?: string; parts?: { type?: string; text?: string }[] }[];
    };
    const lastUser = [...(parsed.messages ?? [])].reverse().find(m => m.role === 'user');
    return (
      lastUser?.parts
        ?.filter(p => p.type === 'text' && typeof p.text === 'string')
        .map(p => p.text ?? '')
        .join('\n')
        .trim() ?? ''
    );
  } catch {
    return '';
  }
}

export function makeLocalId(prefix: string): string {
  const suffix =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : String(Math.random()).slice(2);
  return `${prefix}-${suffix}`;
}

interface AgentErrorLabels {
  rateLimitError: string;
  errorGeneric: string;
}

export function resolveAgentErrorText(
  errorInfo: { status: number; code: string },
  isAr: boolean,
  labels: AgentErrorLabels
): string {
  if (errorInfo.code === 'RATE_LIMITED' || errorInfo.status === 429) return labels.rateLimitError;
  if (errorInfo.code === 'PROMPT_REJECTED') {
    return isAr
      ? 'أستطيع الإجابة فقط عن الأسئلة المتعلقة بملف المهندسة هديل ومشاريعها ومهاراتها.'
      : 'I can only answer questions about Eng. Hadeel’s portfolio, projects, skills, and collaboration.';
  }
  if (errorInfo.code === 'AGENT_DISABLED') {
    return isAr
      ? 'الوكيل متوقف مؤقتاً من لوحة التحكم. يمكنك التواصل مباشرة عبر نموذج التواصل أو البريد الإلكتروني.'
      : 'The AI agent is temporarily paused by the owner. Please reach out via the contact form or email.';
  }
  if (errorInfo.code === 'BUDGET_EXCEEDED') {
    return isAr
      ? 'تم بلوغ الحد اليومي للاستخدام. يمكنك المحاولة غداً أو التواصل عبر البريد الإلكتروني.'
      : 'The daily AI usage limit has been reached. Please try again tomorrow or reach out via email.';
  }
  return labels.errorGeneric;
}
