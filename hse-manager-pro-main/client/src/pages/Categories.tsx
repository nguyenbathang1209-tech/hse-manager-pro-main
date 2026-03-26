import { useState } from 'react';
import { getCategoriesService, CategoryGroup, HSE_CATEGORIES } from '@/lib/categoriesModule';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter, Eye } from 'lucide-react';

const categoryGroupLabels: Record<CategoryGroup, { label: string; color: string }> = {
  environment: { label: 'Môi Trường', color: 'bg-blue-100 text-blue-800' },
  health: { label: 'Sức Khỏe', color: 'bg-red-100 text-red-800' },
  safety: { label: 'An Toàn', color: 'bg-yellow-100 text-yellow-800' },
  emergency: { label: 'PCCC & Ứng Phó', color: 'bg-orange-100 text-orange-800' },
  general: { label: 'Chung', color: 'bg-gray-100 text-gray-800' },
};

export default function Categories() {
  const service = getCategoriesService();
  const categories = service.getAllCategories();

  const [selectedGroup, setSelectedGroup] = useState<CategoryGroup | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');

  const filteredCategories = categories.filter(cat => {
    const matchesGroup = selectedGroup === 'all' || cat.group === selectedGroup;
    const matchesSearch = cat.nameVi.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         cat.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         cat.code.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesGroup && matchesSearch;
  });

  const getComplianceColor = (score: number) => {
    if (score >= 85) return 'bg-green-100 text-green-800';
    if (score >= 70) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getComplianceStatus = (score: number) => {
    if (score >= 85) return 'Tuân thủ';
    if (score >= 70) return 'Cảnh báo';
    return 'Không tuân thủ';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Quản Lý 42 Hạng Mục HSE</h1>
        <p className="text-gray-600 mt-2">Quản lý toàn bộ 42 hạng mục HSE theo tiêu chuẩn quốc tế</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-emerald-600">{categories.length}</div>
              <div className="text-sm text-gray-600 mt-1">Tổng Hạng Mục</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{categories.filter(c => c.complianceScore >= 85).length}</div>
              <div className="text-sm text-gray-600 mt-1">Tuân Thủ</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600">{categories.filter(c => c.complianceScore >= 70 && c.complianceScore < 85).length}</div>
              <div className="text-sm text-gray-600 mt-1">Cảnh Báo</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">{categories.filter(c => c.complianceScore < 70).length}</div>
              <div className="text-sm text-gray-600 mt-1">Không Tuân Thủ</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
          <Input
            placeholder="Tìm kiếm hạng mục..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedGroup} onValueChange={(value: any) => setSelectedGroup(value)}>
          <SelectTrigger className="w-full md:w-48">
            <SelectValue placeholder="Lọc theo nhóm" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất Cả Nhóm</SelectItem>
            <SelectItem value="environment">Môi Trường</SelectItem>
            <SelectItem value="health">Sức Khỏe</SelectItem>
            <SelectItem value="safety">An Toàn</SelectItem>
            <SelectItem value="emergency">PCCC & Ứng Phó</SelectItem>
            <SelectItem value="general">Chung</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex gap-2">
          <Button
            variant={viewMode === 'card' ? 'default' : 'outline'}
            onClick={() => setViewMode('card')}
            size="sm"
          >
            Card
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            onClick={() => setViewMode('list')}
            size="sm"
          >
            List
          </Button>
        </div>
      </div>

      {/* Categories Grid/List */}
      {viewMode === 'card' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCategories.map(category => (
            <Card key={category.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-bold text-gray-600">{category.code}</span>
                      <span className={`text-xs px-2 py-1 rounded ${categoryGroupLabels[category.group].color}`}>
                        {categoryGroupLabels[category.group].label}
                      </span>
                    </div>
                    <CardTitle className="text-lg">{category.nameVi}</CardTitle>
                    <p className="text-xs text-gray-500 mt-1">{category.nameEn}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-gray-600">{category.description}</p>

                {/* Compliance Score */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-semibold text-gray-700">Tuân Thủ</span>
                    <span className={`text-xs font-bold px-2 py-1 rounded ${getComplianceColor(category.complianceScore)}`}>
                      {category.complianceScore}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${category.complianceScore >= 85 ? 'bg-green-500' : category.complianceScore >= 70 ? 'bg-yellow-500' : 'bg-red-500'}`}
                      style={{ width: `${category.complianceScore}%` }}
                    />
                  </div>
                </div>

                {/* Info */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-gray-600">Người phụ trách:</span>
                    <p className="font-semibold text-gray-900">{category.owner}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Tần suất kiểm tra:</span>
                    <p className="font-semibold text-gray-900">{category.inspectionFrequency}</p>
                  </div>
                </div>

                {/* Open Findings */}
                {category.openFindings > 0 && (
                  <div className="bg-red-50 p-2 rounded text-xs">
                    <span className="text-red-700 font-semibold">{category.openFindings} vấn đề chưa xử lý</span>
                  </div>
                )}

                {/* Action Button */}
                <Button variant="outline" size="sm" className="w-full">
                  <Eye className="w-4 h-4 mr-2" />
                  Xem Chi Tiết
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredCategories.map(category => (
            <Card key={category.id} className="hover:shadow-md transition-shadow">
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-gray-700">{category.code}</span>
                          <span className={`text-xs px-2 py-1 rounded ${categoryGroupLabels[category.group].color}`}>
                            {categoryGroupLabels[category.group].label}
                          </span>
                        </div>
                        <p className="font-semibold text-gray-900">{category.nameVi}</p>
                        <p className="text-xs text-gray-500">{category.nameEn}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 ml-4">
                    <div className="text-right">
                      <p className="text-xs text-gray-600">Tuân Thủ</p>
                      <p className={`text-lg font-bold ${getComplianceColor(category.complianceScore)}`}>
                        {category.complianceScore}%
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-600">Vấn Đề</p>
                      <p className="text-lg font-bold text-gray-900">{category.openFindings}</p>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {filteredCategories.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">Không tìm thấy hạng mục nào</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
