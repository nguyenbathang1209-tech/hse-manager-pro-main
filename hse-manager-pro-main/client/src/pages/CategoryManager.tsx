import { useState, useEffect } from 'react';
import { t, getCurrentLanguage, Language } from '@/lib/i18n';
import { getCategoriesService, HSECategory, CategoryGroup } from '@/lib/categoriesModule';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit2, Trash2, Search, X } from 'lucide-react';
import { HeaderWithLanguage } from '@/components/HeaderWithLanguage';

interface CategoryFormData {
  id?: string;
  code?: string;
  name_vi: string;
  name_en: string;
  name_zh: string;
  shortName: string;
  group: CategoryGroup;
  description_vi: string;
  description_en: string;
  description_zh: string;
  responsible: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  status: 'active' | 'inactive';
  complianceScore: number;
}

const initialFormData: CategoryFormData = {
  name_vi: '',
  name_en: '',
  name_zh: '',
  shortName: '',
  group: 'general',
  description_vi: '',
  description_en: '',
  description_zh: '',
  responsible: '',
  frequency: 'monthly',
  status: 'active',
  complianceScore: 85,
};

const categoryGroupLabels: Record<CategoryGroup, Record<Language, string>> = {
  environment: { vi: 'Môi Trường', en: 'Environment', zh: '环境' },
  health: { vi: 'Sức Khỏe', en: 'Health', zh: '健康' },
  safety: { vi: 'An Toàn', en: 'Safety', zh: '安全' },
  emergency: { vi: 'PCCC & Ứng Phó', en: 'Fire & Emergency', zh: '消防与应急' },
  general: { vi: 'Chung', en: 'General', zh: '常规' },
};

export default function CategoryManager() {
  const service = getCategoriesService();
  const [categories, setCategories] = useState<HSECategory[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<CategoryGroup | 'all'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<CategoryFormData>(initialFormData);
  const lang = getCurrentLanguage();

  useEffect(() => {
    loadCategories();
    const handleLanguageChange = () => {
      loadCategories();
    };
    window.addEventListener('languageChanged', handleLanguageChange);
    return () => window.removeEventListener('languageChanged', handleLanguageChange);
  }, []);

  const loadCategories = () => {
    setCategories(service.getAllCategories());
  };

  const filteredCategories = categories.filter(cat => {
    const matchesGroup = selectedGroup === 'all' || cat.group === selectedGroup;
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      cat.nameVi?.toLowerCase().includes(searchLower) ||
      cat.nameEn?.toLowerCase().includes(searchLower) ||
      cat.code?.toLowerCase().includes(searchLower);
    return matchesGroup && matchesSearch;
  });

  const handleAddNew = () => {
    setEditingId(null);
    setFormData(initialFormData);
    setShowForm(true);
  };

  const handleEdit = (category: HSECategory) => {
    setEditingId(category.id);
    setFormData({
      id: category.id,
      code: category.code,
      name_vi: category.nameVi || '',
      name_en: category.nameEn || '',
      name_zh: category.nameVi || '', // Placeholder
      shortName: category.nameEn || '',
      group: category.group,
      description_vi: category.description || '',
      description_en: category.description || '',
      description_zh: category.description || '',
      responsible: category.owner || '',
      frequency: category.inspectionFrequency,
      status: 'active',
      complianceScore: category.complianceScore,
    });
    setShowForm(true);
  };

  const handleSave = () => {
    if (!formData.name_vi || !formData.name_en || !formData.name_zh) {
      alert(t('categories.validationError'));
      return;
    }

    // TODO: Save to database
    setShowForm(false);
    alert(t('categories.saveSuccess'));
  };

  const handleDelete = (id: string) => {
    if (confirm(t('categories.deleteConfirm'))) {
      // TODO: Delete from database
      alert(t('categories.deleteSuccess'));
      loadCategories();
    }
  };

  const getComplianceColor = (score: number) => {
    if (score >= 85) return 'bg-green-100 text-green-800';
    if (score >= 70) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <HeaderWithLanguage 
        title={t('categories.title')}
        subtitle={t('categories.subtitle')}
      />

      <div className="p-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-emerald-600">{categories.length}</div>
                <div className="text-sm text-gray-600 mt-1">{t('categories.totalCategories')}</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">{categories.filter(c => c.complianceScore >= 85).length}</div>
                <div className="text-sm text-gray-600 mt-1">{t('categories.compliant')}</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-600">{categories.filter(c => c.complianceScore >= 70 && c.complianceScore < 85).length}</div>
                <div className="text-sm text-gray-600 mt-1">{t('categories.warning')}</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-red-600">{categories.filter(c => c.complianceScore < 70).length}</div>
                <div className="text-sm text-gray-600 mt-1">{t('categories.nonCompliant')}</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters & Actions */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <Input
              placeholder={t('common.search')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={selectedGroup} onValueChange={(value: any) => setSelectedGroup(value)}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder={t('common.filter')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('common.filter')}</SelectItem>
              <SelectItem value="environment">{categoryGroupLabels.environment[lang]}</SelectItem>
              <SelectItem value="health">{categoryGroupLabels.health[lang]}</SelectItem>
              <SelectItem value="safety">{categoryGroupLabels.safety[lang]}</SelectItem>
              <SelectItem value="emergency">{categoryGroupLabels.emergency[lang]}</SelectItem>
              <SelectItem value="general">{categoryGroupLabels.general[lang]}</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleAddNew} className="bg-emerald-600 hover:bg-emerald-700">
            <Plus className="w-4 h-4 mr-2" />
            {t('categories.addNew')}
          </Button>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCategories.map(category => (
            <Card key={category.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-bold text-gray-600">{category.code}</span>
                      <span className="text-xs px-2 py-1 rounded bg-emerald-100 text-emerald-800">
                        {categoryGroupLabels[category.group][lang]}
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
                    <span className="text-xs font-semibold text-gray-700">{t('categories.complianceScore')}</span>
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
                    <span className="text-gray-600">{t('categories.responsible')}</span>
                    <p className="font-semibold text-gray-900">{category.owner}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">{t('categories.frequency')}</span>
                    <p className="font-semibold text-gray-900">{category.inspectionFrequency}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(category)}
                    className="flex-1"
                  >
                    <Edit2 className="w-4 h-4 mr-1" />
                    {t('common.edit')}
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(category.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle>
                  {editingId ? t('categories.editCategory') : t('categories.addNew')}
                </CardTitle>
                <button
                  onClick={() => setShowForm(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Form Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t('categories.nameVi')} *
                    </label>
                    <Input
                      value={formData.name_vi}
                      onChange={(e) => setFormData({ ...formData, name_vi: e.target.value })}
                      placeholder="VD: Bồn chứa trên và dưới đất"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t('categories.nameEn')} *
                    </label>
                    <Input
                      value={formData.name_en}
                      onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                      placeholder="VD: Storage Tanks"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t('categories.nameZh')} *
                    </label>
                    <Input
                      value={formData.name_zh}
                      onChange={(e) => setFormData({ ...formData, name_zh: e.target.value })}
                      placeholder="VD: 储罐"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t('categories.group')}
                    </label>
                    <Select value={formData.group} onValueChange={(value: any) => setFormData({ ...formData, group: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="environment">{categoryGroupLabels.environment[lang]}</SelectItem>
                        <SelectItem value="health">{categoryGroupLabels.health[lang]}</SelectItem>
                        <SelectItem value="safety">{categoryGroupLabels.safety[lang]}</SelectItem>
                        <SelectItem value="emergency">{categoryGroupLabels.emergency[lang]}</SelectItem>
                        <SelectItem value="general">{categoryGroupLabels.general[lang]}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t('categories.responsible')}
                    </label>
                    <Input
                      value={formData.responsible}
                      onChange={(e) => setFormData({ ...formData, responsible: e.target.value })}
                      placeholder="VD: HSE Team"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {t('categories.frequency')}
                    </label>
                    <Select value={formData.frequency} onValueChange={(value: any) => setFormData({ ...formData, frequency: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">{t('categories.daily')}</SelectItem>
                        <SelectItem value="weekly">{t('categories.weekly')}</SelectItem>
                        <SelectItem value="monthly">{t('categories.monthly')}</SelectItem>
                        <SelectItem value="quarterly">{t('categories.quarterly')}</SelectItem>
                        <SelectItem value="yearly">{t('categories.yearly')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Descriptions */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    {t('categories.description')}
                  </label>
                  <textarea
                    value={formData.description_vi}
                    onChange={(e) => setFormData({ ...formData, description_vi: e.target.value })}
                    placeholder="Tiếng Việt"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    rows={2}
                  />
                  <textarea
                    value={formData.description_en}
                    onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                    placeholder="English"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    rows={2}
                  />
                  <textarea
                    value={formData.description_zh}
                    onChange={(e) => setFormData({ ...formData, description_zh: e.target.value })}
                    placeholder="中文"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    rows={2}
                  />
                </div>

                {/* Compliance Score */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {t('categories.complianceScore')}: {formData.complianceScore}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={formData.complianceScore}
                    onChange={(e) => setFormData({ ...formData, complianceScore: parseInt(e.target.value) })}
                    className="w-full"
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-2 pt-4">
                  <Button variant="outline" onClick={() => setShowForm(false)}>
                    {t('common.cancel')}
                  </Button>
                  <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700">
                    {t('common.save')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
