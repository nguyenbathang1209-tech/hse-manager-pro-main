/**
 * AI Legal Analyzer - HSE Manager Pro
 * Sử dụng OpenRouter API để phân tích tác động pháp luật
 * Tự động tạo Action Items từ văn bản pháp luật mới
 */

import { LegalDocument, ActionItem } from './legalModule';

const OPENROUTER_API_KEY = import.meta.env.VITE_FRONTEND_FORGE_API_KEY;
const OPENROUTER_API_URL = import.meta.env.VITE_FRONTEND_FORGE_API_URL || 'https://openrouter.ai/api/v1';

export interface AnalysisResult {
  summary: string;
  actionItems: ActionItem[];
  impactAreas: string[];
  riskLevel: 'high' | 'medium' | 'low';
  estimatedImplementationDays: number;
}

/**
 * Phân tích tác động của một văn bản pháp luật mới
 */
export async function analyzeLegalImpact(document: LegalDocument): Promise<AnalysisResult> {
  try {
    const prompt = `
Bạn là chuyên gia HSE (Health, Safety, Environment) tại Việt Nam với 20 năm kinh nghiệm.
Phân tích tác động của văn bản pháp luật sau và tạo danh sách hành động cụ thể:

**Văn bản pháp luật:**
- Số hiệu: ${document.number}
- Tiêu đề: ${document.title}
- Loại: ${document.type}
- Lĩnh vực: ${document.field}
- Ngày hiệu lực: ${document.effectiveDate}
- Tóm tắt: ${document.summary}
- Yêu cầu chính: ${document.requirements.join('; ')}

**Yêu cầu:**
1. Tóm tắt tác động của văn bản này đối với nhà máy sản xuất Việt Nam (2-3 câu)
2. Liệt kê 5-8 hành động cụ thể cần thực hiện, mỗi hành động gồm:
   - Tiêu đề (rõ ràng, hành động)
   - Mô tả chi tiết
   - Ưu tiên (high/medium/low)
   - Thời hạn dự kiến (số ngày từ hôm nay)
3. Xác định các bộ phận bị ảnh hưởng
4. Đánh giá mức độ rủi ro nếu không tuân thủ (high/medium/low)
5. Ước tính tổng số ngày để triển khai đầy đủ

**Định dạng trả lời (JSON):**
{
  "summary": "...",
  "actionItems": [
    {
      "title": "...",
      "description": "...",
      "priority": "high|medium|low",
      "estimatedDays": number
    }
  ],
  "impactAreas": ["...", "..."],
  "riskLevel": "high|medium|low",
  "estimatedImplementationDays": number
}
`;

    const response = await fetch(`${OPENROUTER_API_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'openrouter/auto',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    // Parse JSON từ response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Invalid response format');
    }

    const analysis = JSON.parse(jsonMatch[0]);

    // Chuyển đổi action items thành ActionItem objects
    const actionItems: ActionItem[] = analysis.actionItems.map((item: any, index: number) => ({
      id: `ACT_${Date.now()}_${index}`,
      title: item.title,
      description: item.description,
      relatedLegal: document.id,
      priority: item.priority,
      deadline: new Date(Date.now() + item.estimatedDays * 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0],
      status: 'pending' as const,
      createdAt: new Date().toISOString(),
    }));

    return {
      summary: analysis.summary,
      actionItems,
      impactAreas: analysis.impactAreas,
      riskLevel: analysis.riskLevel,
      estimatedImplementationDays: analysis.estimatedImplementationDays,
    };
  } catch (error) {
    console.error('Error analyzing legal document:', error);
    // Fallback: Trả về phân tích mặc định
    return generateDefaultAnalysis(document);
  }
}

/**
 * Phân tích mặc định khi API không khả dụng
 */
function generateDefaultAnalysis(document: LegalDocument): AnalysisResult {
  const defaultActionItems: ActionItem[] = [];

  // Tạo action items dựa trên loại văn bản
  if (document.type === 'decree' && document.field === 'labor_safety') {
    defaultActionItems.push(
      {
        id: `ACT_${Date.now()}_1`,
        title: 'Cập nhật quy trình đào tạo ATLĐ',
        description: 'Xem xét và cập nhật quy trình đào tạo ATLĐ theo yêu cầu mới của văn bản',
        relatedLegal: document.id,
        priority: 'high',
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
      {
        id: `ACT_${Date.now()}_2`,
        title: 'Kiểm tra tuân thủ các yêu cầu mới',
        description: 'Thực hiện kiểm tra toàn bộ để xác định khoảng trống tuân thủ',
        relatedLegal: document.id,
        priority: 'high',
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'pending',
        createdAt: new Date().toISOString(),
      }
    );
  }

  if (document.field === 'chemical') {
    defaultActionItems.push(
      {
        id: `ACT_${Date.now()}_3`,
        title: 'Cập nhật kho SDS hóa chất',
        description: 'Thu thập và lưu trữ SDS cho tất cả hóa chất theo yêu cầu mới',
        relatedLegal: document.id,
        priority: 'high',
        deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'pending',
        createdAt: new Date().toISOString(),
      }
    );
  }

  if (document.field === 'fire_safety') {
    defaultActionItems.push(
      {
        id: `ACT_${Date.now()}_4`,
        title: 'Cập nhật hồ sơ PCCC',
        description: 'Hoàn thành 5 mục hồ sơ PCCC theo yêu cầu mới',
        relatedLegal: document.id,
        priority: 'high',
        deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'pending',
        createdAt: new Date().toISOString(),
      }
    );
  }

  return {
    summary: `Văn bản ${document.number} yêu cầu các thay đổi quan trọng trong lĩnh vực ${document.field}. Cần triển khai ngay để đảm bảo tuân thủ.`,
    actionItems: defaultActionItems.length > 0 ? defaultActionItems : [
      {
        id: `ACT_${Date.now()}_default`,
        title: 'Đánh giá tác động của văn bản mới',
        description: `Phân tích chi tiết tác động của ${document.number} đối với hoạt động của công ty`,
        relatedLegal: document.id,
        priority: 'medium',
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
    ],
    impactAreas: document.affectedDepartments || ['HSE', 'Operations'],
    riskLevel: 'high',
    estimatedImplementationDays: 60,
  };
}

/**
 * Kiểm tra cập nhật pháp luật (giả lập)
 * Trong thực tế, có thể kết nối với API của Thư Viện Pháp Luật
 */
export async function checkLegalUpdates(): Promise<LegalDocument[]> {
  // Giả lập: Trả về danh sách văn bản mới (trong thực tế sẽ gọi API)
  console.log('Checking for legal updates...');
  
  // Có thể thêm logic để gọi API thực tế ở đây
  return [];
}

/**
 * Tạo thông báo cảnh báo cho các văn bản sắp hết hiệu lực
 */
export function generateComplianceAlerts(documents: LegalDocument[]): string[] {
  const alerts: string[] = [];
  const now = new Date();

  documents.forEach(doc => {
    if (doc.expiryDate) {
      const expiryDate = new Date(doc.expiryDate);
      const daysRemaining = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

      if (daysRemaining <= 1) {
        alerts.push(`🔴 NGAY HÔM NAY: ${doc.number} hết hiệu lực!`);
      } else if (daysRemaining <= 7) {
        alerts.push(`🟠 7 NGÀY: ${doc.number} sắp hết hiệu lực (${daysRemaining} ngày)`);
      } else if (daysRemaining <= 30) {
        alerts.push(`🟡 30 NGÀY: ${doc.number} sắp hết hiệu lực (${daysRemaining} ngày)`);
      } else if (daysRemaining <= 60) {
        alerts.push(`🔵 60 NGÀY: ${doc.number} sắp hết hiệu lực (${daysRemaining} ngày)`);
      }
    }

    // Cảnh báo về các action items quá hạn
    if (doc.actionItems) {
      doc.actionItems.forEach(action => {
        if (action.status !== 'completed') {
          const actionDeadline = new Date(action.deadline);
          const daysRemaining = Math.ceil((actionDeadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

          if (daysRemaining < 0) {
            alerts.push(`🔴 QUAHẠN: ${action.title} (${Math.abs(daysRemaining)} ngày)`);
          } else if (daysRemaining <= 3) {
            alerts.push(`🟠 SẮP HẾT HẠN: ${action.title} (${daysRemaining} ngày)`);
          }
        }
      });
    }
  });

  return alerts;
}
