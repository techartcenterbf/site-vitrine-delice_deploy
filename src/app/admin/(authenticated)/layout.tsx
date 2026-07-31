import { redirect } from 'next/navigation';
import { isAdmin } from '@/lib/admin-auth';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authenticated = await isAdmin();
  if (!authenticated) {
    redirect('/admin/login');
  }

  return <AdminSidebar>{children}</AdminSidebar>;
}
