import { redirect } from 'next/navigation';
import { isAdmin } from '@/lib/admin-auth';

export default async function AdminPage() {
  const authenticated = await isAdmin();
  
  if (authenticated) {
    redirect('/admin/dashboard');
  } else {
    redirect('/admin/login');
  }
}
