import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { Shield, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { getAuthService } from '@/lib/auth';
import { getAuditTrailService } from '@/lib/auditTrail';

export default function Login() {
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('password');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const authService = getAuthService();
      const result = authService.login(username, password);

      if (result.success && result.user) {
        // Log đăng nhập
        const auditService = getAuditTrailService();
        auditService.log({
          userId: result.user.id,
          userName: result.user.fullName,
          userRole: result.user.role,
          action: 'login',
          resource: 'auth',
          resourceId: result.user.id,
          resourceName: result.user.username,
          status: 'success',
        });

        // Chuyển hướng đến Dashboard
        setLocation('/');
      } else {
        setError(result.error || 'Đăng nhập thất bại');

        // Log đăng nhập thất bại
        const auditService = getAuditTrailService();
        auditService.log({
          userId: 'unknown',
          userName: username,
          userRole: 'guest',
          action: 'login',
          resource: 'auth',
          resourceId: 'unknown',
          resourceName: username,
          status: 'failed',
          errorMessage: result.error,
        });
      }
    } catch (err) {
      setError('Lỗi hệ thống. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-emerald-600 rounded-lg flex items-center justify-center">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">HSE Manager Pro</h1>
              <p className="text-xs text-emerald-600">ISO 45001:2018</p>
            </div>
          </div>
          <p className="text-gray-600">Hệ thống quản lý An toàn, Sức khỏe & Môi trường</p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Đăng Nhập</h2>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tên đăng nhập
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Nhập tên đăng nhập"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                disabled={loading}
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mật khẩu
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Đang đăng nhập...' : 'Đăng Nhập'}
            </button>
          </form>

          {/* Demo Users Info */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-sm font-medium text-gray-700 mb-3">Tài khoản Demo:</p>
            <div className="space-y-2 text-xs text-gray-600">
              <div className="bg-blue-50 p-2 rounded">
                <p className="font-medium text-blue-900">Admin</p>
                <p>Username: <code className="bg-white px-1 rounded">admin</code></p>
                <p>Password: <code className="bg-white px-1 rounded">password</code></p>
              </div>
              <div className="bg-green-50 p-2 rounded">
                <p className="font-medium text-green-900">HSE Officer</p>
                <p>Username: <code className="bg-white px-1 rounded">hse_officer</code></p>
                <p>Password: <code className="bg-white px-1 rounded">password</code></p>
              </div>
              <div className="bg-purple-50 p-2 rounded">
                <p className="font-medium text-purple-900">Worker</p>
                <p>Username: <code className="bg-white px-1 rounded">worker</code></p>
                <p>Password: <code className="bg-white px-1 rounded">password</code></p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-gray-600">
          <p>© 2025 HSE Manager Pro - Tuân thủ ISO 45001:2018</p>
        </div>
      </div>
    </div>
  );
}
