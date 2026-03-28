import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'wouter';
import {
  Home,
  AlertTriangle,
  BarChart3,
  FileText,
  Clipboard,
  BookOpen,
  DollarSign,
  Scale,
  CheckSquare,
  GraduationCap,
  Settings,
  Shield,
  CheckCircle2,
  Activity,
  Layers,
  ClipboardList,
  Calendar,
} from 'lucide-react';
import { t, getCurrentLanguage, Language } from '@/lib/i18n';
import { LanguageSwitcher } from './LanguageSwitcher';
import { canViewMenu } from '@/lib/rolePermissions';
import { useRBACContext } from '@/contexts/RBACContext';

const navigationItems = [
  { path: '/', label: 'nav.dashboard', icon: Home },
  { path: '/categories', label: 'nav.categories', icon: Layers },
  { path: '/incidents', label: 'nav.incidents', icon: AlertTriangle },
  { path: '/risks', label: 'nav.risks', icon: BarChart3 },
  { path: '/actions', label: 'nav.actions', icon: CheckCircle2 },
  { path: '/daily-logs', label: 'nav.daily_logs', icon: ClipboardList },
  { path: '/sop', label: 'nav.sop', icon: FileText },
  { path: '/reports', label: 'nav.reports', icon: Clipboard },
  { path: '/documents', label: 'nav.documents', icon: BookOpen },
  { path: '/hseplans', label: 'nav.hseplans', icon: Calendar },
  { path: '/compliance', label: 'nav.compliance', icon: CheckSquare },
  { path: '/legal', label: 'nav.legal', icon: Scale },
  { path: '/budget', label: 'nav.budget', icon: DollarSign },
  { path: '/inspections', label: 'nav.inspections', icon: ClipboardList },
  { path: '/training', label: 'nav.training', icon: GraduationCap },
  { path: '/audit-trail', label: 'nav.audit', icon: Activity },
  { path: '/settings', label: 'nav.settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const [location] = useLocation();
  const [, setLanguage] = useState<Language>(getCurrentLanguage());
  const { role } = useRBACContext();

  useEffect(() => {
    const handleLanguageChange = () => {
      setLanguage(getCurrentLanguage());
    };
    window.addEventListener('languageChanged', handleLanguageChange);
    return () => window.removeEventListener('languageChanged', handleLanguageChange);
  }, []);

  const visibleItems = navigationItems.filter(item => canViewMenu(role, item.path));

  return (
    <aside className="w-72 bg-gradient-to-b from-emerald-800 to-emerald-900 text-white fixed h-screen overflow-y-auto shadow-lg">
      {/* Header */}
      <div className="p-6 border-b border-emerald-700">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold">HSE Manager Pro</h1>
            <p className="text-xs text-emerald-200">ISO 45001:2018</p>
            <p className="text-xs text-emerald-300 font-medium capitalize mt-1">{role}</p>
          </div>
        </div>
        <div className="mt-3">
          <LanguageSwitcher />
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-1">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 block ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-emerald-100 hover:bg-emerald-700/50'
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm font-medium">{t(item.label)}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-emerald-700 bg-emerald-900/50">
        <p className="text-xs text-emerald-200 text-center">
          © 2025 HSE Manager Pro
        </p>
      </div>
    </aside>
  );
};
