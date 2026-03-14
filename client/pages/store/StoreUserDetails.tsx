import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/lib/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Loader2,
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Save,
  LogOut,
} from "lucide-react";
import { storeService, customerService } from "@/lib/src";
import { signOutUser } from "@/lib/auth";

interface UserDetailsData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  shippingAddress: {
    street: string;
    city: string;
    district: string;
    governorate: string;
    zipCode: string;
    country: string;
  };
}

const StoreUserDetails: React.FC = () => {
  const { subdomain } = useParams<{ subdomain: string }>();
  const navigate = useNavigate();
  const { userData, currentUser } = useAuth();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [store, setStore] = useState<any>(null);
  const [userDetails, setUserDetails] = useState<UserDetailsData>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    shippingAddress: {
      street: "",
      city: "",
      district: "",
      governorate: "",
      zipCode: "",
      country: "اليمن",
    },
  });

  // تحميل البيانات عند دخول الصفحة
  useEffect(() => {
    const loadData = async () => {
      try {
        // التحقق من تسجيل الدخول
        if (!currentUser || !userData) {
          toast({
            title: "يرجى تسجيل الدخول",
            description: "يجب تسجيل الدخول لمشاهدة بيانات حسابك",
            variant: "destructive",
          });
          navigate(`/customer/auth?subdomain=${subdomain}`);
          return;
        }

        if (!subdomain) {
          toast({
            title: "خطأ",
            description: "المتجر غير محدد",
            variant: "destructive",
          });
          navigate("/");
          return;
        }

        setLoading(true);

        // جلب بيانات المتجر
        const storeData = await storeService.getBySubdomain(subdomain);
        if (!storeData) {
          toast({
            title: "المتجر غير موجود",
            description: "المتجر المطلوب غير موجود أو غير نشط",
            variant: "destructive",
          });
          navigate(`/store/${subdomain}`);
          return;
        }
        setStore(storeData);

        // جلب بيانات المستخدم الحالي
        const customerData = await customerService.getByUid(currentUser.uid);
        if (customerData) {
          setUserDetails({
            firstName: customerData.firstName || "",
            lastName: customerData.lastName || "",
            email: customerData.email || currentUser.email || "",
            phone: customerData.phone || "",
            shippingAddress: customerData.shippingAddress || {
              street: "",
              city: "",
              district: "",
              governorate: "",
              zipCode: "",
              country: "اليمن",
            },
          });
        } else {
          // إذا لم يكن هناك بيانات عميل، استخدم بيانات Firebase
          const nameParts = (currentUser.displayName || "").split(" ");
          setUserDetails({
            firstName: nameParts[0] || "",
            lastName: nameParts.slice(1).join(" ") || "",
            email: currentUser.email || "",
            phone: "",
            shippingAddress: {
              street: "",
              city: "",
              district: "",
              governorate: "",
              zipCode: "",
              country: "اليمن",
            },
          });
        }
      } catch (error) {
        console.error("❌ خطأ في تحميل البيانات:", error);
        toast({
          title: "خطأ في تحميل البيانات",
          description: "حدث خطأ أثناء تحميل بيانات الحساب",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [subdomain, currentUser, userData, navigate, toast]);

  // حفظ البيانات
  const handleSave = async () => {
    if (!currentUser) return;

    setSaving(true);
    try {
      // التحقق من البيانات
      if (!userDetails.firstName.trim() || !userDetails.lastName.trim()) {
        toast({
          title: "بيانات ناقصة",
          description: "الاسم الأول والعائلة مطلوبان",
          variant: "destructive",
        });
        return;
      }

      // حفظ بيانات العميل
      const dataToSave = {
        ...userDetails,
        uid: currentUser.uid,
        email: userDetails.email,
        updatedAt: new Date(),
      };

      await customerService.update(currentUser.uid, dataToSave);

      toast({
        title: "تم حفظ البيانات بنجاح",
        description: "تم تحديث بيانات حسابك",
      });
    } catch (error) {
      console.error("❌ خطأ في حفظ البيانات:", error);
      toast({
        title: "خطأ في الحفظ",
        description: "حدث خطأ أثناء حفظ البيانات",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  // تسجيل الخروج
  const handleLogout = async () => {
    try {
      await signOutUser();
      navigate(`/store/${subdomain}`);
    } catch (error) {
      console.error("❌ خطأ في تسجيل الخروج:", error);
      toast({
        title: "خطأ في تسجيل الخروج",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/store/${subdomain}`)}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 ml-2" />
            العودة للمتجر
          </Button>
          <h1 className="text-3xl font-bold mb-2">بيانات حسابي</h1>
          <p className="text-muted-foreground">
            قم بتحديث معلوماتك الشخصية والعنوان
          </p>
        </div>

        {/* معلومات العميل */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              معلومات حسابي
            </CardTitle>
            <CardDescription>
              الاسم والبريد الإلكتروني ورقم الهاتف
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">الاسم الأول *</Label>
                <Input
                  id="firstName"
                  value={userDetails.firstName}
                  onChange={(e) =>
                    setUserDetails({
                      ...userDetails,
                      firstName: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">اسم العائلة *</Label>
                <Input
                  id="lastName"
                  value={userDetails.lastName}
                  onChange={(e) =>
                    setUserDetails({
                      ...userDetails,
                      lastName: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                البريد الإلكتروني
              </Label>
              <Input
                id="email"
                type="email"
                value={userDetails.email}
                disabled
                className="bg-gray-100 cursor-not-allowed"
              />
              <p className="text-sm text-muted-foreground">
                لا يمكن تغيير البريد الإلكتروني
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                رقم الهاتف
              </Label>
              <Input
                id="phone"
                type="tel"
                value={userDetails.phone}
                onChange={(e) =>
                  setUserDetails({
                    ...userDetails,
                    phone: e.target.value,
                  })
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* عنوان الشحن */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              عنوان الشحن الأساسي
            </CardTitle>
            <CardDescription>
              هذا العنوان سيتم استخدامه افتراضياً للطلبات
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="street">الشارع والمنزل</Label>
              <Input
                id="street"
                placeholder="الشارع، الحي، رقم المنزل"
                value={userDetails.shippingAddress.street}
                onChange={(e) =>
                  setUserDetails({
                    ...userDetails,
                    shippingAddress: {
                      ...userDetails.shippingAddress,
                      street: e.target.value,
                    },
                  })
                }
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">المدينة</Label>
                <Input
                  id="city"
                  value={userDetails.shippingAddress.city}
                  onChange={(e) =>
                    setUserDetails({
                      ...userDetails,
                      shippingAddress: {
                        ...userDetails.shippingAddress,
                        city: e.target.value,
                      },
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="district">الحي/المنطقة</Label>
                <Input
                  id="district"
                  value={userDetails.shippingAddress.district}
                  onChange={(e) =>
                    setUserDetails({
                      ...userDetails,
                      shippingAddress: {
                        ...userDetails.shippingAddress,
                        district: e.target.value,
                      },
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="governorate">المحافظة</Label>
                <select
                  id="governorate"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  value={userDetails.shippingAddress.governorate}
                  onChange={(e) =>
                    setUserDetails({
                      ...userDetails,
                      shippingAddress: {
                        ...userDetails.shippingAddress,
                        governorate: e.target.value,
                      },
                    })
                  }
                >
                  <option value="">اختر المحافظة</option>
                  <option value="صنعاء">صنعاء</option>
                  <option value="عدن">عدن</option>
                  <option value="تعز">تعز</option>
                  <option value="الحديدة">الحديدة</option>
                  <option value="حضرموت">حضرموت</option>
                  <option value="إب">إب</option>
                  <option value="ذمار">ذمار</option>
                  <option value="المكلا">المكلا</option>
                  <option value="مأرب">مأرب</option>
                  <option value="شبوة">شبوة</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="zipCode">الرمز البريدي</Label>
                <Input
                  id="zipCode"
                  value={userDetails.shippingAddress.zipCode}
                  onChange={(e) =>
                    setUserDetails({
                      ...userDetails,
                      shippingAddress: {
                        ...userDetails.shippingAddress,
                        zipCode: e.target.value,
                      },
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="country">الدولة</Label>
              <Input
                id="country"
                value={userDetails.shippingAddress.country}
                onChange={(e) =>
                  setUserDetails({
                    ...userDetails,
                    shippingAddress: {
                      ...userDetails.shippingAddress,
                      country: e.target.value,
                    },
                  })
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* الإجراءات */}
        <div className="flex gap-4">
          <Button
            onClick={handleSave}
            disabled={saving}
            className="flex-1"
            size="lg"
          >
            {saving ? (
              <>
                <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                جاري الحفظ...
              </>
            ) : (
              <>
                <Save className="ml-2 h-4 w-4" />
                حفظ البيانات
              </>
            )}
          </Button>
          <Button
            onClick={handleLogout}
            variant="outline"
            size="lg"
            className="flex-1"
          >
            <LogOut className="ml-2 h-4 w-4" />
            تسجيل الخروج
          </Button>
        </div>
      </div>
    </div>
  );
};

export default StoreUserDetails;
