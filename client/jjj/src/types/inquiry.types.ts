/**
 * أنواع الاستفسارات والشكاوى
 */

export type InquiryStatus = "pending" | "in_progress" | "resolved" | "closed";
export type InquiryType = "inquiry" | "complaint" | "suggestion" | "feedback";
export type InquiryPriority = "low" | "medium" | "high" | "urgent";

/**
 * بيانات الاستفسار الأساسية
 */
export interface InquiryBase {
  id: string;
  merchantId: string;
  storeId: string;
  customerId?: string;
  customerEmail: string;
  customerName: string;
  customerPhone?: string;
  
  // المحتوى
  type: InquiryType;
  subject: string;
  message: string;
  attachments?: string[]; // URLs للملفات المرفقة
  
  // الحالة
  status: InquiryStatus;
  priority: InquiryPriority;
  autoResponseSent: boolean;
  autoResponseTemplate?: string;
  
  // الرد من التاجر
  merchantResponse?: string;
  merchantRespondedAt?: Date;
  respondedByMerchantId?: string;
  
  // متعلقات الطلب (اختياري)
  relatedOrderId?: string;
  relatedProductId?: string;
  
  // الطوابع الزمنية
  createdAt: Date;
  updatedAt: Date;
  closedAt?: Date;
  
  // البيانات الوصفية
  tags?: string[];
  internalNotes?: string;
}

/**
 * الاستفسار الكامل
 */
export interface Inquiry extends InquiryBase {
  firestoreId?: string;
}

/**
 * بيانات إنشاء استفسار جديد
 */
export interface CreateInquiryData {
  merchantId: string;
  storeId: string;
  customerId?: string;
  customerEmail: string;
  customerName: string;
  customerPhone?: string;
  type: InquiryType;
  subject: string;
  message: string;
  attachments?: string[];
  priority?: InquiryPriority;
  relatedOrderId?: string;
  relatedProductId?: string;
}

/**
 * بيانات تحديث الاستفسار
 */
export interface UpdateInquiryData {
  status?: InquiryStatus;
  priority?: InquiryPriority;
  merchantResponse?: string;
  autoResponseSent?: boolean;
  relatedOrderId?: string;
  tags?: string[];
  internalNotes?: string;
}

/**
 * بيانات الرد على الاستفسار
 */
export interface InquiryResponseData {
  response: string;
  respondedByMerchantId: string;
}

/**
 * إحصائيات الاستفسارات
 */
export interface InquiryStats {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
  closed: number;
  highPriority: number;
  averageResolutionTime: number; // بالأيام
}
