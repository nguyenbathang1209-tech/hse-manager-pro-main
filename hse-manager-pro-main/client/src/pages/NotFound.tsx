import React from 'react';
import { Link } from 'wouter';
import { Home, AlertCircle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="absolute inset-0 bg-red-100 rounded-full animate-pulse" />
            <AlertCircle className="relative h-16 w-16 text-red-500" />
          </div>
        </div>
        
        <h1 className="text-6xl font-bold text-emerald-900 mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-emerald-800 mb-2">Trang không tìm thấy</h2>
        <p className="text-gray-700 mb-8">Xin lỗi, trang bạn tìm kiếm không tồn tại hoặc đã bị xóa.</p>
        
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium shadow-md hover:shadow-lg"
        >
          <Home className="w-4 h-4" />
          Quay về Dashboard
        </Link>
      </div>
    </div>
  );
}
