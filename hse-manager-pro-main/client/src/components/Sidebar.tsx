import React from 'react';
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

const navigationItems = [
  { path: '/', label: 'Dashboard', icon: Home },
  { path: '/categories', label: '42 Hạng Mục HSE', icon: Layers },
  { path: '/incidents', label: 'Sự cố & Tai nạn', icon: AlertTriangle },
  { path: '/risks', label: 'Đánh giá Rủi ro', icon: BarChart3 },
  { path: '/actions', label: 'Quản Lý Hành Động', icon: CheckCircle2 },
  { path: '/daily-logs', label: 'Nhật Ký Hàng Ngày', icon: ClipboardList },
  { path: '/sop', label: 'SOP & Quy trình', icon: FileText },
  { path: '/reports', label: 'Báo cáo HSE', icon: Clipboard },
  { path: '/documents', label: 'Tài liệu HSE', icon: BookOpen },
  { path: '/hseplans', label: 'Kế Hoạch HSE', icon: Calendar },
  { path: '/compliance', label: 'Tuân thủ ISO', icon: CheckSquare },
  { path: '/legal', label: 'Pháp luật', icon: Scale },
  { path: '/budget', label: 'Ngân sách HSE', icon: DollarSign },
  { path: '/inspections', label: 'Thanh tra', icon: ClipboardList },
  { path: '/training', label: 'Đào tạo', icon: GraduationCap },
  { path: '/audit-trail', label: 'Audit Trail', icon: Activity },
  { path: '/settings', label: 'Cài đặt', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const [location] = useLocation();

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
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-1">
        {navigationItems.map((item) => {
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
              <span className="text-sm font-medium">{item.label}</span>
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
