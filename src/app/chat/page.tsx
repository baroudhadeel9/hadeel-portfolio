import type { Metadata } from 'next';
import profileJson from '../../../data/profile.json';
import { ProfileSchema } from '@/lib/schemas';
import { LocaleProvider } from '@/components/providers/LocaleProvider';
import { AgentChatWorkspace } from '@/components/agent/AgentChatWorkspace';

export const metadata: Metadata = {
  title: 'AI Digital Representative | Eng. Hadeel Emad Baroud',
  description:
    'Interactive AI Portfolio Agent grounded strictly in Eng. Hadeel Emad Baroud’s verified engineering projects, credentials, and skills.',
};

export default function ChatPage() {
  const profile = ProfileSchema.parse(profileJson);

  return (
    <LocaleProvider>
      <AgentChatWorkspace profile={profile} />
    </LocaleProvider>
  );
}
