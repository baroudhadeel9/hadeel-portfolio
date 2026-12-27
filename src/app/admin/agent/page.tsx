import type { Metadata } from 'next';
import { LocaleProvider } from '@/components/providers/LocaleProvider';
import { AdminAgentDashboard } from '@/components/admin/AdminAgentDashboard';

export const metadata: Metadata = {
  title: 'Admin — AI Agent Control Center',
  robots: { index: false, follow: false },
};

export default function AdminAgentPage() {
  return (
    <LocaleProvider>
      <AdminAgentDashboard />
    </LocaleProvider>
  );
}
