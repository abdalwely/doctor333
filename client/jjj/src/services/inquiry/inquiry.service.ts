import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../../firebase/firebase";
import {
  Inquiry,
  CreateInquiryData,
  UpdateInquiryData,
  InquiryResponseData,
  InquiryStats,
} from "../../types";

export const inquiryService = {
  /**
   * إنشاء استفسار جديد
   */
  async create(inquiryData: CreateInquiryData): Promise<string> {
    try {
      const inquiryWithTimestamp = {
        ...inquiryData,
        status: "pending" as const,
        autoResponseSent: false,
        priority: inquiryData.priority || ("medium" as const),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      // استخدام per-store subcollection: stores/{storeId}/inquiries
      const docRef = await addDoc(
        collection(db, "stores", inquiryData.storeId, "inquiries"),
        inquiryWithTimestamp,
      );

      console.log("✅ تم إنشاء الاستفسار:", docRef.id);
      return docRef.id;
    } catch (error) {
      console.error("❌ خطأ في إنشاء الاستفسار:", error);
      throw error;
    }
  },

  /**
   * جلب استفسار بواسطة ID
   */
  async getById(storeId: string, inquiryId: string): Promise<Inquiry | null> {
    try {
      const inquiryRef = doc(
        db,
        "stores",
        storeId,
        "inquiries",
        inquiryId,
      );
      const inquirySnap = await getDoc(inquiryRef);

      if (inquirySnap.exists()) {
        const data = inquirySnap.data();
        const inquiry: Inquiry = {
          id: inquirySnap.id,
          merchantId: data.merchantId || "",
          storeId: data.storeId || "",
          customerId: data.customerId,
          customerEmail: data.customerEmail || "",
          customerName: data.customerName || "",
          customerPhone: data.customerPhone,
          type: data.type || "inquiry",
          subject: data.subject || "",
          message: data.message || "",
          attachments: data.attachments || [],
          status: data.status || "pending",
          priority: data.priority || "medium",
          autoResponseSent: data.autoResponseSent || false,
          autoResponseTemplate: data.autoResponseTemplate,
          merchantResponse: data.merchantResponse,
          merchantRespondedAt: data.merchantRespondedAt?.toDate(),
          respondedByMerchantId: data.respondedByMerchantId,
          relatedOrderId: data.relatedOrderId,
          relatedProductId: data.relatedProductId,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
          closedAt: data.closedAt?.toDate(),
          tags: data.tags || [],
          internalNotes: data.internalNotes,
          firestoreId: inquirySnap.id,
        };
        return inquiry;
      }
      return null;
    } catch (error) {
      console.error("❌ خطأ في جلب الاستفسار:", error);
      return null;
    }
  },

  /**
   * جلب استفسارات المتجر
   */
  async getByStore(storeId: string): Promise<Inquiry[]> {
    try {
      const q = query(
        collection(db, "stores", storeId, "inquiries"),
        orderBy("createdAt", "desc"),
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => {
        const data = doc.data();
        const inquiry: Inquiry = {
          id: doc.id,
          merchantId: data.merchantId || "",
          storeId: data.storeId || "",
          customerId: data.customerId,
          customerEmail: data.customerEmail || "",
          customerName: data.customerName || "",
          customerPhone: data.customerPhone,
          type: data.type || "inquiry",
          subject: data.subject || "",
          message: data.message || "",
          attachments: data.attachments || [],
          status: data.status || "pending",
          priority: data.priority || "medium",
          autoResponseSent: data.autoResponseSent || false,
          autoResponseTemplate: data.autoResponseTemplate,
          merchantResponse: data.merchantResponse,
          merchantRespondedAt: data.merchantRespondedAt?.toDate(),
          respondedByMerchantId: data.respondedByMerchantId,
          relatedOrderId: data.relatedOrderId,
          relatedProductId: data.relatedProductId,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
          closedAt: data.closedAt?.toDate(),
          tags: data.tags || [],
          internalNotes: data.internalNotes,
          firestoreId: doc.id,
        };
        return inquiry;
      });
    } catch (error) {
      console.error("❌ خطأ في جلب استفسارات المتجر:", error);
      return [];
    }
  },

  /**
   * جلب استفسارات المتاجر التي يملكها التاجر (للادمن)
   */
  async getByMerchant(merchantId: string): Promise<Inquiry[]> {
    try {
      // جلب جميع المتاجر التي يملكها التاجر أولاً
      // ثم جلب استفسارات كل متجر
      const storesQuery = query(
        collection(db, "stores"),
        where("merchantId", "==", merchantId),
      );
      const storesSnapshot = await getDocs(storesQuery);

      const allInquiries: Inquiry[] = [];

      for (const storeDoc of storesSnapshot.docs) {
        const storeId = storeDoc.id;
        const inquiries = await this.getByStore(storeId);
        allInquiries.push(...inquiries);
      }

      return allInquiries.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      );
    } catch (error) {
      console.error("❌ خطأ في جلب استفسارات التاجر:", error);
      return [];
    }
  },

  /**
   * جلب استفسارات حسب الحالة
   */
  async getByStatus(
    storeId: string,
    status: string,
  ): Promise<Inquiry[]> {
    try {
      const q = query(
        collection(db, "stores", storeId, "inquiries"),
        where("status", "==", status),
        orderBy("createdAt", "desc"),
      );

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map((doc) => {
        const data = doc.data();
        const inquiry: Inquiry = {
          id: doc.id,
          merchantId: data.merchantId || "",
          storeId: data.storeId || "",
          customerId: data.customerId,
          customerEmail: data.customerEmail || "",
          customerName: data.customerName || "",
          customerPhone: data.customerPhone,
          type: data.type || "inquiry",
          subject: data.subject || "",
          message: data.message || "",
          attachments: data.attachments || [],
          status: data.status || "pending",
          priority: data.priority || "medium",
          autoResponseSent: data.autoResponseSent || false,
          autoResponseTemplate: data.autoResponseTemplate,
          merchantResponse: data.merchantResponse,
          merchantRespondedAt: data.merchantRespondedAt?.toDate(),
          respondedByMerchantId: data.respondedByMerchantId,
          relatedOrderId: data.relatedOrderId,
          relatedProductId: data.relatedProductId,
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
          closedAt: data.closedAt?.toDate(),
          tags: data.tags || [],
          internalNotes: data.internalNotes,
          firestoreId: doc.id,
        };
        return inquiry;
      });
    } catch (error) {
      console.error("❌ خطأ في جلب الاستفسارات حسب الحالة:", error);
      return [];
    }
  },

  /**
   * تحديث الاستفسار
   */
  async update(
    storeId: string,
    inquiryId: string,
    data: UpdateInquiryData,
  ): Promise<void> {
    try {
      const inquiryRef = doc(
        db,
        "stores",
        storeId,
        "inquiries",
        inquiryId,
      );

      const updateData: any = {
        ...data,
        updatedAt: serverTimestamp(),
      };

      if (data.status === "resolved" || data.status === "closed") {
        updateData.closedAt = serverTimestamp();
      }

      await updateDoc(inquiryRef, updateData);
      console.log("✅ تم تحديث الاستفسار:", inquiryId);
    } catch (error) {
      console.error("❌ خطأ في تحديث الاستفسار:", error);
      throw error;
    }
  },

  /**
   * الرد على الاستفسار
   */
  async respond(
    storeId: string,
    inquiryId: string,
    responseData: InquiryResponseData,
  ): Promise<void> {
    try {
      const inquiryRef = doc(
        db,
        "stores",
        storeId,
        "inquiries",
        inquiryId,
      );

      await updateDoc(inquiryRef, {
        merchantResponse: responseData.response,
        merchantRespondedAt: serverTimestamp(),
        respondedByMerchantId: responseData.respondedByMerchantId,
        status: "in_progress",
        updatedAt: serverTimestamp(),
      });

      console.log("✅ تم إرسال الرد على الاستفسار:", inquiryId);
    } catch (error) {
      console.error("❌ خطأ في إرسال الرد:", error);
      throw error;
    }
  },

  /**
   * حذف الاستفسار
   */
  async delete(storeId: string, inquiryId: string): Promise<void> {
    try {
      const inquiryRef = doc(
        db,
        "stores",
        storeId,
        "inquiries",
        inquiryId,
      );
      await deleteDoc(inquiryRef);
      console.log("✅ تم حذف الاستفسار:", inquiryId);
    } catch (error) {
      console.error("❌ خطأ في حذف الاستفسار:", error);
      throw error;
    }
  },

  /**
   * الحصول على إحصائيات الاستفسارات
   */
  async getStats(storeId: string): Promise<InquiryStats> {
    try {
      const inquiries = await this.getByStore(storeId);

      const stats: InquiryStats = {
        total: inquiries.length,
        pending: inquiries.filter((i) => i.status === "pending").length,
        inProgress: inquiries.filter((i) => i.status === "in_progress").length,
        resolved: inquiries.filter((i) => i.status === "resolved").length,
        closed: inquiries.filter((i) => i.status === "closed").length,
        highPriority: inquiries.filter(
          (i) => i.priority === "high" || i.priority === "urgent",
        ).length,
        averageResolutionTime: 0,
      };

      // حساب متوسط وقت الحل
      const resolvedInquiries = inquiries.filter(
        (i) => i.status === "resolved" || i.status === "closed",
      );
      if (resolvedInquiries.length > 0) {
        const totalTime = resolvedInquiries.reduce((sum, i) => {
          const createdTime = new Date(i.createdAt).getTime();
          const closedTime = i.closedAt
            ? new Date(i.closedAt).getTime()
            : new Date().getTime();
          return sum + (closedTime - createdTime);
        }, 0);
        stats.averageResolutionTime =
          totalTime / resolvedInquiries.length / (1000 * 60 * 60 * 24); // تحويل إلى أيام
      }

      return stats;
    } catch (error) {
      console.error("❌ خطأ في حساب إحصائيات الاستفسارات:", error);
      return {
        total: 0,
        pending: 0,
        inProgress: 0,
        resolved: 0,
        closed: 0,
        highPriority: 0,
        averageResolutionTime: 0,
      };
    }
  },
};
