'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  LayoutDashboard,
  Utensils,
  FileText,
  Image,
  Clock,
  Mail,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ChefHat,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/admin/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/admin/menu', label: 'Menu', icon: Utensils },
  { href: '/admin/content', label: 'Contenu du site', icon: FileText },
  { href: '/admin/gallery', label: 'Galerie', icon: Image },
  { href: '/admin/hours', label: 'Horaires', icon: Clock },
  { href: '/admin/messages', label: 'Messages', icon: Mail },
];

interface SidebarContentProps {
  pathname: string;
  onMobileClose: () => void;
  onLogout: () => void;
}

function SidebarContent({ pathname, onMobileClose, onLogout }: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col bg-[#5C3D2E] text-[#F5E6D0]">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-[#7A5240]">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E8751A]">
          <ChefHat className="h-5 w-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-sm font-bold text-white truncate" style={{ fontFamily: 'var(--font-playfair)' }}>
            Le Délice du Faso
          </h2>
          <p className="text-xs text-[#C4A882]">Administration</p>
        </div>
        {/* Mobile close */}
        <button
          onClick={onMobileClose}
          className="lg:hidden text-[#C4A882] hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onMobileClose}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-[#E8751A] text-white shadow-md'
                  : 'text-[#C4A882] hover:bg-[#7A5240] hover:text-white'
              )}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-2">
        <Separator className="bg-[#7A5240]" />
      </div>

      {/* View site link */}
      <div className="px-3 py-2">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#C4A882] hover:bg-[#7A5240] hover:text-white transition-all duration-200"
        >
          <ExternalLink className="h-4.5 w-4.5 shrink-0" />
          <span className="truncate">Voir le site</span>
        </Link>
      </div>

      {/* Logout */}
      <div className="px-3 pb-4">
        <Button
          onClick={onLogout}
          variant="ghost"
          className="w-full justify-start gap-3 text-[#C4A882] hover:bg-red-900/30 hover:text-red-300 transition-all duration-200 px-3"
        >
          <LogOut className="h-4.5 w-4.5 shrink-0" />
          <span className="text-sm font-medium">Déconnexion</span>
        </Button>
      </div>
    </div>
  );
}

export default function AdminSidebar({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth', { method: 'DELETE' });
      router.push('/admin/login');
    } catch {
      // Force redirect even on error
      router.push('/admin/login');
    }
  };

  const handleMobileClose = () => setMobileOpen(false);

  return (
    <div className="min-h-screen flex bg-[#FFF8F0]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#7A5240] z-30">
        <SidebarContent pathname={pathname} onMobileClose={handleMobileClose} onLogout={handleLogout} />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={handleMobileClose}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 lg:hidden',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <SidebarContent pathname={pathname} onMobileClose={handleMobileClose} onLogout={handleLogout} />
      </aside>

      {/* Main content */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Mobile header */}
        <header className="lg:hidden sticky top-0 z-20 flex items-center gap-3 border-b border-[#E8D5C0] bg-[#FFF8F0] px-4 py-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen(true)}
            className="text-[#5C3D2E] hover:bg-[#F5E6D0]"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h1 className="text-sm font-bold text-[#5C3D2E]" style={{ fontFamily: 'var(--font-playfair)' }}>
            Le Délice du Faso
          </h1>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
