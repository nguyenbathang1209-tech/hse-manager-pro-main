import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { Settings as SettingsIcon, Save, RotateCcw } from 'lucide-react';

export default function Settings() {
  const [companyName, setCompanyName] = useState('Công ty TNHH ABC');
  const [companyAddress, setCompanyAddress] = useState('123 Đường ABC, Quận 1, TP.HCM');
  const [hseManager, setHseManager] = useState('Nguyễn Văn A');
  const [hseEmail, setHseEmail] = useState('hse@company.com');
  const [hsePhone, setHsePhone] = useState('0901234567');
  const [reportingEmail, setReportingEmail] = useState('report@company.com');
  const [autoBackup, setAutoBackup] = useState(true);
  const [backupFrequency, setBackupFrequency] = useState('weekly');
  const [theme, setTheme] = useState('light');
  const [language, setLanguage] = useState('vi');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    setCompanyName('Công ty TNHH ABC');
    setCompanyAddress('123 Đường ABC, Quận 1, TP.HCM');
    setHseManager('Nguyễn Văn A');
    setHseEmail('hse@company.com');
    setHsePhone('0901234567');
    setReportingEmail('report@company.com');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Cài đặt"
        description="Quản lý cài đặt ứng dụng và thông tin công ty"
      />

      <main className="p-8 max-w-4xl mx-auto">
        {/* Success Message */}
        {saved && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center gap-3">
            <div className="w-2 h-2 bg-emerald-600 rounded-full" />
            <p className="text-sm text-emerald-800">✅ Cài đặt đã được lưu thành công</p>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-gray-200">
          <button className="px-4 py-3 font-medium text-emerald-600 border-b-2 border-emerald-600">
            Thông tin Công ty
          </button>
          <button className="px-4 py-3 font-medium text-gray-600 hover:text-gray-900">
            Cài đặt Hệ thống
          </button>
          <button className="px-4 py-3 font-medium text-gray-600 hover:text-gray-900">
            Về ứng dụng
          </button>
        </div>

        {/* Company Information */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Thông tin Công ty</h2>

          <div className="space-y-6">
            {/* Company Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tên Công ty
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Company Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Địa chỉ
              </label>
              <textarea
                value={companyAddress}
                onChange={(e) => setCompanyAddress(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* HSE Manager */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tên Trưởng phòng HSE
                </label>
                <input
                  type="text"
                  value={hseManager}
                  onChange={(e) => setHseManager(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email HSE
                </label>
                <input
                  type="email"
                  value={hseEmail}
                  onChange={(e) => setHseEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Số điện thoại
                </label>
                <input
                  type="tel"
                  value={hsePhone}
                  onChange={(e) => setHsePhone(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Báo cáo Sự cố
                </label>
                <input
                  type="email"
                  value={reportingEmail}
                  onChange={(e) => setReportingEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* System Settings */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Cài đặt Hệ thống</h2>

          <div className="space-y-6">
            {/* Theme */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Chủ đề Giao diện
              </label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="light">Sáng (Light)</option>
                <option value="dark">Tối (Dark)</option>
                <option value="auto">Tự động</option>
              </select>
            </div>

            {/* Language */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ngôn ngữ
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="vi">Tiếng Việt</option>
                <option value="en">English</option>
              </select>
            </div>

            {/* Auto Backup */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="text-sm font-medium text-gray-700">
                  Sao lưu Tự động
                </label>
                <button
                  onClick={() => setAutoBackup(!autoBackup)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    autoBackup ? 'bg-emerald-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      autoBackup ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {autoBackup && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tần suất Sao lưu
                  </label>
                  <select
                    value={backupFrequency}
                    onChange={(e) => setBackupFrequency(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="daily">Hàng ngày</option>
                    <option value="weekly">Hàng tuần</option>
                    <option value="monthly">Hàng tháng</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Data Management */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Quản lý Dữ liệu</h2>

          <div className="space-y-3">
            <button className="w-full px-4 py-3 text-left border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium text-gray-900">
              📥 Nhập Dữ liệu
            </button>
            <button className="w-full px-4 py-3 text-left border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium text-gray-900">
              📤 Xuất Dữ liệu
            </button>
            <button className="w-full px-4 py-3 text-left border border-red-300 rounded-lg hover:bg-red-50 transition-colors font-medium text-red-600">
              🗑️ Xóa Tất cả Dữ liệu
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 justify-end">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium text-gray-900"
          >
            <RotateCcw className="w-4 h-4" />
            Đặt lại
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
          >
            <Save className="w-4 h-4" />
            Lưu Cài đặt
          </button>
        </div>

        {/* About */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <SettingsIcon className="w-6 h-6 text-emerald-600" />
              <h3 className="text-lg font-bold text-gray-900">HSE Manager Pro</h3>
            </div>
            <p className="text-sm text-gray-600 mb-2">Phiên bản 1.0.0</p>
            <p className="text-xs text-gray-500">
              © 2025 HSE Manager Pro. Tất cả quyền được bảo lưu.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
