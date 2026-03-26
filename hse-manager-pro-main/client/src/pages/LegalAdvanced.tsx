import React, { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { Badge } from '@/components/Badge';
import { AlertCircle, CheckCircle2, Clock, Zap, Download, Plus, Search } from 'lucide-react';
import {
  LegalDocument,
  SAMPLE_LEGAL_DOCUMENTS,
  calculateComplianceMatrix,
  getExpiringDocuments,
  getDaysRemaining,
} from '@/lib/legalModule';
import { analyzeLegalImpact, generateComplianceAlerts } from '@/lib/aiLegalAnalyzer';

export default function LegalAdvanced() {
  const [documents, setDocuments] = useState<LegalDocument[]>(SAMPLE_LEGAL_DOCUMENTS);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedField, setSelectedField] = useState<string>('all');
  const [complianceMatrix, setComplianceMatrix] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<string[]>([]);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    // Tính toán ma trận tuân thủ
    const matrix = calculateComplianceMatrix(documents);
    setComplianceMatrix(matrix);

    // Tạo cảnh báo
    const newAlerts = generateComplianceAlerts(documents);
    setAlerts(newAlerts);
  }, [documents]);

  const filteredDocuments = documents.filter(doc => {
    const matchSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       doc.number.toLowerCase().includes(searchTerm.toLowerCase());
    const matchField = selectedField === 'all' || doc.field === selectedField;
    return matchSearch && matchField;
  });

  const expiringDocs = getExpiringDocuments(documents, 90);

  const handleAnalyze = async (doc: LegalDocument) => {
    setAnalyzing(true);
    try {
      const result = await analyzeLegalImpact(doc);
      const updatedDoc = {
        ...doc,
        actionItems: result.actionItems,
        summary: result.summary,
      };
      setDocuments(prev => prev.map(d => d.id === doc.id ? updatedDoc : d));
    } catch (error) {
      console.error('Error analyzing document:', error);
    } finally {
      setAnalyzing(false);
    }
  };

  const getFieldLabel = (field: string) => {
    const labels: Record<string, string> = {
      labor_safety: 'An toàn Lao động',
      fire_safety: 'Phòng Cháy Chữa Cháy',
      chemical: 'Hóa Chất',
      environment: 'Môi Trường',
      occupational_health: 'Sức Khỏe Nghề Nghiệp',
      general: 'Chung',
    };
    return labels[field] || field;
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      law: 'Luật',
      decree: 'Nghị Định',
      circular: 'Thông Tư',
      qcvn: 'QCVN',
      standard: 'Tiêu Chuẩn',
    };
    return labels[type] || type;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Quản Lý Pháp Luật Thông Minh"
        description="Theo dõi pháp luật Việt Nam, phân tích tác động, tự động tạo việc cần làm"
      />

      <main className="p-8 max-w-7xl mx-auto">
        {/* Alerts Section */}
        {alerts.length > 0 && (
          <div className="mb-8 space-y-2">
            {alerts.map((alert, idx) => (
              <div key={idx} className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{alert}</p>
              </div>
            ))}
          </div>
        )}

        {/* Compliance Matrix */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Ma Trận Tuân Thủ Theo Lĩnh Vực</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {complianceMatrix.map(matrix => (
              <div key={matrix.field} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900">{getFieldLabel(matrix.field)}</h3>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    matrix.status === 'green' ? 'bg-emerald-100' :
                    matrix.status === 'yellow' ? 'bg-amber-100' :
                    'bg-red-100'
                  }`}>
                    <span className={`text-lg font-bold ${
                      matrix.status === 'green' ? 'text-emerald-600' :
                      matrix.status === 'yellow' ? 'text-amber-600' :
                      'text-red-600'
                    }`}>
                      {Math.round(matrix.compliancePercentage)}%
                    </span>
                  </div>
                </div>

                <div className="space-y-1 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>Tuân thủ:</span>
                    <span className="font-medium text-emerald-600">{matrix.compliantCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Bộ phận:</span>
                    <span className="font-medium text-amber-600">{matrix.partialCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Không tuân thủ:</span>
                    <span className="font-medium text-red-600">{matrix.nonCompliantCount}</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      matrix.status === 'green' ? 'bg-emerald-600' :
                      matrix.status === 'yellow' ? 'bg-amber-600' :
                      'bg-red-600'
                    }`}
                    style={{ width: `${matrix.compliancePercentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Search & Filter */}
        <div className="mb-6 flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm kiếm số hiệu, tiêu đề..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>
          <select
            value={selectedField}
            onChange={(e) => setSelectedField(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          >
            <option value="all">Tất cả lĩnh vực</option>
            <option value="labor_safety">An toàn Lao động</option>
            <option value="fire_safety">Phòng Cháy Chữa Cháy</option>
            <option value="chemical">Hóa Chất</option>
            <option value="environment">Môi Trường</option>
            <option value="occupational_health">Sức Khỏe Nghề Nghiệp</option>
          </select>
        </div>

        {/* Documents List */}
        <div className="space-y-4">
          {filteredDocuments.map(doc => (
            <div key={doc.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{doc.number}</h3>
                    <Badge
                      variant={doc.status === 'active' ? 'success' : doc.status === 'expired' ? 'danger' : 'warning'}
                      size="sm"
                    >
                      {doc.status === 'active' ? 'Hiệu lực' : doc.status === 'expired' ? 'Hết hạn' : 'Sắp hiệu lực'}
                    </Badge>
                    <Badge variant="info" size="sm">{getTypeLabel(doc.type)}</Badge>
                    <Badge variant="neutral" size="sm">{getFieldLabel(doc.field)}</Badge>
                  </div>

                  <p className="text-gray-700 mb-3">{doc.title}</p>

                  <p className="text-sm text-gray-600 mb-3">{doc.summary}</p>

                  {/* Dates */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                    <div>
                      <p className="text-gray-500">Ngày Ban Hành</p>
                      <p className="font-medium text-gray-900">{new Date(doc.issuedDate).toLocaleDateString('vi-VN')}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Ngày Hiệu Lực</p>
                      <p className="font-medium text-gray-900">{new Date(doc.effectiveDate).toLocaleDateString('vi-VN')}</p>
                    </div>
                    {doc.expiryDate && (
                      <div>
                        <p className="text-gray-500">Ngày Hết Hạn</p>
                        <p className="font-medium text-gray-900">
                          {new Date(doc.expiryDate).toLocaleDateString('vi-VN')}
                          <span className={`ml-2 text-xs ${
                            getDaysRemaining(doc.expiryDate) <= 30 ? 'text-red-600' : 'text-gray-600'
                          }`}>
                            ({getDaysRemaining(doc.expiryDate)} ngày)
                          </span>
                        </p>
                      </div>
                    )}
                    <div>
                      <p className="text-gray-500">Trạng Thái Tuân Thủ</p>
                      <Badge
                        variant={
                          doc.complianceStatus === 'compliant' ? 'success' :
                          doc.complianceStatus === 'partial' ? 'warning' :
                          'danger'
                        }
                        size="sm"
                      >
                        {doc.complianceStatus === 'compliant' ? 'Tuân thủ' :
                         doc.complianceStatus === 'partial' ? 'Bộ phận' :
                         'Không tuân thủ'}
                      </Badge>
                    </div>
                  </div>

                  {/* Requirements */}
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">Yêu cầu chính:</p>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {doc.requirements.slice(0, 3).map((req, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-emerald-600 mt-1">•</span>
                          <span>{req}</span>
                        </li>
                      ))}
                      {doc.requirements.length > 3 && (
                        <li className="text-gray-500 italic">+{doc.requirements.length - 3} yêu cầu khác</li>
                      )}
                    </ul>
                  </div>

                  {/* Action Items */}
                  {doc.actionItems && doc.actionItems.length > 0 && (
                    <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm font-medium text-blue-900 mb-2">
                        <Zap className="w-4 h-4 inline mr-1" />
                        {doc.actionItems.length} việc cần làm
                      </p>
                      <ul className="text-sm text-blue-800 space-y-1">
                        {doc.actionItems.slice(0, 2).map((action, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span>•</span>
                            <span>{action.title}</span>
                          </li>
                        ))}
                        {doc.actionItems.length > 2 && (
                          <li className="text-blue-700 italic">+{doc.actionItems.length - 2} việc khác</li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleAnalyze(doc)}
                    disabled={analyzing}
                    className="p-2 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors disabled:opacity-50"
                    title="Phân tích bằng AI"
                  >
                    <Zap className="w-5 h-5" />
                  </button>
                  {doc.url && (
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 hover:bg-gray-100 text-gray-600 rounded-lg transition-colors"
                      title="Xem văn bản gốc"
                    >
                      <Download className="w-5 h-5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredDocuments.length === 0 && (
          <div className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Không tìm thấy văn bản pháp luật</p>
          </div>
        )}
      </main>
    </div>
  );
}
