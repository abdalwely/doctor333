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
  limit,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db } from "../../firebase/firebase";
import { Cart, CartItem } from "../../types";

export const cartService = {
  // إنشاء سلة جديدة في متجر محدد (per-store subcollection)
  async createCart(customerId: string, storeId: string): Promise<string> {
    try {
      // ✅ استخدام per-store subcollection: stores/{storeId}/carts/{customerId}
      const cartRef = doc(db, "stores", storeId, "carts", customerId);
      await setDoc(cartRef, {
        customerId,
        storeId,
        items: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return customerId;
    } catch (error) {
      console.error("❌ خطأ في إنشاء السلة:", error);
      throw error;
    }
  },

  // إنشاء سلة مع عناصر
  async createCartWithItems(
    customerId: string,
    storeId: string,
    items: CartItem[],
  ): Promise<string> {
    try {
      // ✅ استخدام per-store subcollection
      const cartRef = doc(db, "stores", storeId, "carts", customerId);
      await setDoc(cartRef, {
        customerId,
        storeId,
        items,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return customerId;
    } catch (error) {
      console.error("❌ خطأ في إنشاء السلة مع عناصر:", error);
      throw error;
    }
  },

  // جلب سلة العميل من متجر محدد
  async getCustomerCart(
    customerId: string,
    storeId: string,
  ): Promise<Cart | null> {
    try {
      // ✅ استخدام per-store subcollection: stores/{storeId}/carts/{customerId}
      const cartRef = doc(db, "stores", storeId, "carts", customerId);
      const cartSnap = await getDoc(cartRef);

      if (cartSnap.exists()) {
        const data = cartSnap.data();
        return {
          id: cartSnap.id,
          customerId: data.customerId,
          storeId: data.storeId,
          items: data.items || [],
          createdAt: data.createdAt?.toDate() || new Date(),
          updatedAt: data.updatedAt?.toDate() || new Date(),
        } as Cart;
      }

      return null;
    } catch (error) {
      console.error("❌ خطأ في جلب سلة العميل:", error);
      return null;
    }
  },

  // تحديث السلة في متجر محدد
  async updateCart(
    customerId: string,
    storeId: string,
    items: CartItem[],
  ): Promise<void> {
    try {
      // ✅ استخدام per-store subcollection
      const cartRef = doc(db, "stores", storeId, "carts", customerId);
      await updateDoc(cartRef, {
        items,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("❌ خطأ في تحديث السلة:", error);
      throw error;
    }
  },

  // مسح السلة
  async clearCart(customerId: string, storeId: string): Promise<void> {
    try {
      // ✅ استخدام per-store subcollection
      const cartRef = doc(db, "stores", storeId, "carts", customerId);
      await updateDoc(cartRef, {
        items: [],
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("❌ خطأ في مسح السلة:", error);
      throw error;
    }
  },

  // إضافة منتج للسلة
  async addToCart(
    customerId: string,
    storeId: string,
    productId: string,
    quantity: number = 1,
  ): Promise<void> {
    try {
      // ✅ استخدام per-store subcollection
      const cartRef = doc(db, "stores", storeId, "carts", customerId);
      const cartSnap = await getDoc(cartRef);

      if (!cartSnap.exists()) {
        // إنشاء السلة إذا لم تكن موجودة
        await this.createCart(customerId, storeId);
      }

      const cart = (cartSnap.data() || { items: [] }) as Cart;
      const existingItemIndex = cart.items.findIndex(
        (item) => item.productId === productId,
      );

      let newItems: CartItem[];
      if (existingItemIndex > -1) {
        newItems = [...cart.items];
        newItems[existingItemIndex].quantity += quantity;
        newItems[existingItemIndex].addedAt = new Date();
      } else {
        newItems = [
          ...cart.items,
          {
            productId,
            quantity,
            addedAt: new Date(),
          },
        ];
      }

      await updateDoc(cartRef, {
        items: newItems,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("❌ خطأ في إضافة المنتج للسلة:", error);
      throw error;
    }
  },

  // إزالة منتج من السلة
  async removeFromCart(
    customerId: string,
    storeId: string,
    productId: string,
  ): Promise<void> {
    try {
      // ✅ استخدام per-store subcollection
      const cartRef = doc(db, "stores", storeId, "carts", customerId);
      const cartSnap = await getDoc(cartRef);

      if (!cartSnap.exists()) {
        throw new Error("السلة غير موجودة");
      }

      const cart = cartSnap.data() as Cart;
      const newItems = cart.items.filter(
        (item) => item.productId !== productId,
      );

      await updateDoc(cartRef, {
        items: newItems,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("❌ خطأ في إزالة المنتج من السلة:", error);
      throw error;
    }
  },

  // تحديث كمية المنتج
  async updateQuantity(
    customerId: string,
    storeId: string,
    productId: string,
    quantity: number,
  ): Promise<void> {
    try {
      if (quantity <= 0) {
        await this.removeFromCart(customerId, storeId, productId);
        return;
      }

      // ✅ استخدام per-store subcollection
      const cartRef = doc(db, "stores", storeId, "carts", customerId);
      const cartSnap = await getDoc(cartRef);

      if (!cartSnap.exists()) {
        throw new Error("السلة غير موجودة");
      }

      const cart = cartSnap.data() as Cart;
      const existingItemIndex = cart.items.findIndex(
        (item) => item.productId === productId,
      );

      if (existingItemIndex === -1) {
        throw new Error("المنتج غير موجود في السلة");
      }

      const newItems = [...cart.items];
      newItems[existingItemIndex].quantity = quantity;
      newItems[existingItemIndex].addedAt = new Date();

      await updateDoc(cartRef, {
        items: newItems,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("❌ خطأ في تحديث الكمية:", error);
      throw error;
    }
  },
};
