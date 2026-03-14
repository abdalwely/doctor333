import { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/contexts/AuthContext";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ("admin" | "merchant" | "customer" | "pending_merchant")[];
}

export default function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { currentUser, userData, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    // ✅ حفظ معلومات المتجر إذا كان المستخدم يحاول الوصول لصفحة متجر محمي
    const isStoreRoute = location.pathname.match(/^\/store\/([^\/]+)/);
    if (isStoreRoute) {
      const subdomain = isStoreRoute[1];
      const storeInfo = {
        subdomain,
        returnUrl: location.pathname + location.search,
        timestamp: Date.now(),
      };
      localStorage.setItem("pendingStoreInfo", JSON.stringify(storeInfo));
      sessionStorage.setItem("auth_redirect_path", location.pathname + location.search);

      // إعادة التوجيه لصفحة تسجيل دخول المتجر
      return (
        <Navigate
          to={`/customer/auth?storeId=${subdomain}&returnUrl=${encodeURIComponent(location.pathname + location.search)}`}
          state={{ from: location }}
          replace
        />
      );
    }

    // للصفحات غير المتعلقة بالمتجر، إعادة توجيه للصفحة الرئيسية للدخول
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!userData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <p className="text-gray-600">خطأ في تحميل بيانات المستخدم</p>
        </div>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(userData.userType)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
