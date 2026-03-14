import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Loader2,
  Store,
  Settings,
  Info,
  Shield,
  FileText,
  Globe,
  CreditCard,
  Truck,
  Building,
  Briefcase,
  Tag,
  ChevronDown,
  Search,
} from "lucide-react";
import { storeService } from "@/lib/src/services/store/store.service";
import { authService } from "@/lib/src/services/auth/auth.service";
import { UserData } from "@/lib/src/types/user.types";
// استيراد ملف الأنشطة التجارية
import {
  businessTypesWithSub,
  getSubBusinessTypes,
  getAllSubBusinessTypes,
  isValidPrimaryBusinessType,
  isValidSubBusinessType,
} from "@/lib/businessTypes";

const StoreCreationPage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  // حالات للبحث والتصفية
  const [searchQuery, setSearchQuery] = useState("");
  const [showSubTypes, setShowSubTypes] = useState<string | null>(null);

  // مراحل إنشاء المتجر
  const steps = [
    {
      id: 1,
      title: "البيانات التجارية",
      icon: <Building className="h-4 w-4" />,
    },
    { id: 2, title: "إعدادات المتجر", icon: <Settings className="h-4 w-4" /> },
    { id: 3, title: "معلومات المتجر", icon: <Info className="h-4 w-4" /> },
    { id: 4, title: "توثيق المتجر", icon: <Shield className="h-4 w-4" /> },
  ];

  // ⭐ البيانات التجارية (الخطوة 1) - مُحدثة
  const [businessData, setBusinessData] = useState({
    businessName: "",
    businessType: "",
    subBusinessTypes: [] as string[],
  });

  // ⭐ إعدادات المتجر (الخطوة 2)
  const [storeConfig, setStoreConfig] = useState({
    storeName: "",
    templateId: "modern-comprehensive",
    subdomain: "",
    customDomain: "",
  });

  // ⭐ إعدادات التشغيل (الخطوة 2)
  const [storeSettings, setStoreSettings] = useState({
    currency: "YER",
    language: "ar",
    timezone: "Asia/Aden",
    shipping: {
      enabled: true,
      freeShippingThreshold: 0,
      shippingCost: 3000,
    },
    payment: {
      cashOnDelivery: true,
      bankTransfer: true,
      creditCard: false,
    },
  });

  // ⭐ معلومات المتجر (الخطوة 3)
  const [storeInfo, setStoreInfo] = useState({
    description: "",
    notes: "",
  });

  // ⭐ بيانات توثيق المتجر (الخطوة 4)
  const [verificationData, setVerificationData] = useState({
    nationalId: "",
    nationalIdFront: "",
    nationalIdBack: "",
    commercialRegisterNumber: "",
    commercialRegisterFile: "",
  });

  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  // تحميل بيانات المستخدم الحالي
  useEffect(() => {
    const loadUserData = async () => {
      try {
        const user = authService.getCurrentUser();
        if (!user) {
          toast({
            title: "غير مصرح",
            description: "يجب تسجيل الدخول أولاً",
            variant: "destructive",
          });
          navigate("/merchant/login");
          return;
        }

        const userData = await authService.getUserData(user.uid);
        if (!userData) {
          throw new Error("بيانات المستخدم غير موجودة");
        }

        // التحقق من اكتمال البيانات الشخصية للتاجر
        if (
          !userData.firstName ||
          !userData.lastName ||
          !userData.phone ||
          !userData.city ||
          !userData.address
        ) {
          toast({
            title: "بيانات ناقصة",
            description: "يرجى إكمال بيانات ملفك الشخصي قبل إنشاء المتجر",
            variant: "destructive",
          });
          navigate("/merchant/profile");
          return;
        }

        setCurrentUser(userData);
      } catch (error) {
        console.error("Error loading user data:", error);
        toast({
          title: "خطأ في تحميل البيانات",
          description: "حدث خطأ أثناء تحميل معلومات حسابك",
          variant: "destructive",
        });
        navigate("/merchant/login");
      } finally {
        setLoading(false);
      }
    };

    loadUserData();
  }, [navigate, toast]);

  // تصفية الأنشطة حسب البحث
  const filteredBusinessTypes = businessTypesWithSub.filter((business) => {
    if (!searchQuery) return true;

    const searchLower = searchQuery.toLowerCase();
    return (
      business.label.ar.toLowerCase().includes(searchLower) ||
      business.label.en.toLowerCase().includes(searchLower) ||
      business.subTypes.some(
        (sub) =>
          sub.label.ar.toLowerCase().includes(searchLower) ||
          sub.label.en.toLowerCase().includes(searchLower),
      )
    );
  });

  // التحقق من صحة الخطوة الحالية
  const validateCurrentStep = () => {
    const errors = [];

    switch (currentStep) {
      case 1:
        if (!businessData.businessName.trim())
          errors.push("اسم المنشأة التجارية مطلوب");
        if (!businessData.businessType.trim())
          errors.push("نوع النشاط التجاري الرئيسي مطلوب");
        break;

      case 2:
        if (!storeConfig.storeName.trim()) errors.push("اسم المتجر مطلوب");
        if (!storeConfig.subdomain.trim()) errors.push("رابط المتجر مطلوب");
        if (storeConfig.subdomain.length < 3)
          errors.push("رابط المتجر يجب أن يكون 3 أحرف على الأقل");
        if (!storeSettings.currency.trim()) errors.push("العملة مطلوبة");
        if (!storeSettings.language.trim()) errors.push("اللغة مطلوبة");
        break;

      case 4:
        if (!verificationData.nationalId.trim())
          errors.push("الرقم الوطني مطلوب");
        if (!verificationData.nationalIdFront)
          errors.push("صورة البطاقة الأمامية مطلوبة");
        if (!verificationData.nationalIdBack)
          errors.push("صورة البطاقة الخلفية مطلوبة");
        if (!verificationData.commercialRegisterNumber.trim())
          errors.push("رقم السجل التجاري مطلوب");
        break;
    }

    setValidationErrors(errors);

    if (errors.length > 0) {
      toast({
        title: "بيانات ناقصة",
        description: errors.slice(0, 3).join(", "),
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  // اختيار النشاط التجاري الرئيسي
  const handleSelectPrimaryBusiness = (businessType: string) => {
    setBusinessData({
      ...businessData,
      businessType,
      subBusinessTypes: [], // إعادة تعيين الأنشطة الفرعية عند تغيير النشاط الرئيسي
    });
    setShowSubTypes(businessType === showSubTypes ? null : businessType);
  };

  // اختيار/إلغاء اختيار النشاط الفرعي
  const handleToggleSubBusiness = (subType: string) => {
    const currentSubTypes = [...businessData.subBusinessTypes];

    if (currentSubTypes.includes(subType)) {
      // إزالة إذا كان مختاراً
      setBusinessData({
        ...businessData,
        subBusinessTypes: currentSubTypes.filter((type) => type !== subType),
      });
    } else {
      // إضافة إذا لم يكن مختاراً
      setBusinessData({
        ...businessData,
        subBusinessTypes: [...currentSubTypes, subType],
      });
    }
  };

  // إزالة نشاط فرعي
  const removeSubBusiness = (type: string) => {
    setBusinessData({
      ...businessData,
      subBusinessTypes: businessData.subBusinessTypes.filter((t) => t !== type),
    });
  };

  // الحصول على اسم النشاط الفرعي العربي
  const getSubBusinessNameAr = (subType: string) => {
    if (!businessData.businessType) return subType;

    const business = businessTypesWithSub.find(
      (b) => b.value === businessData.businessType,
    );
    if (!business) return subType;

    const subBusiness = business.subTypes.find((sub) => sub.value === subType);
    return subBusiness?.label.ar || subType;
  };

  // الحصول على اسم النشاط الرئيسي العربي
  const getPrimaryBusinessNameAr = () => {
    const business = businessTypesWithSub.find(
      (b) => b.value === businessData.businessType,
    );
    return business?.label.ar || businessData.businessType;
  };

  // الانتقال للخطوة التالية
  const handleNextStep = () => {
    if (!validateCurrentStep()) return;

    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  // العودة للخطوة السابقة
  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // إنشاء طلب المتجر
  const handleCreateStoreApplication = async () => {
    if (!validateCurrentStep() || !currentUser) return;

    setSubmitting(true);

    try {
      // التحقق من صحة الأنشطة التجارية
      if (!isValidPrimaryBusinessType(businessData.businessType)) {
        throw new Error("نوع النشاط التجاري غير صحيح");
      }

      // التحقق من الأنشطة الفرعية
      const invalidSubTypes = businessData.subBusinessTypes.filter(
        (subType) =>
          !isValidSubBusinessType(businessData.businessType, subType),
      );

      if (invalidSubTypes.length > 0) {
        throw new Error("بعض الأنشطة الفرعية غير صحيحة للنشاط الرئيسي");
      }

      // إنشاء StoreApplication
      const applicationData = {
        merchantId: currentUser.uid,
        merchantData: {
          // ⭐ البيانات الشخصية (من UserData)
          firstName: currentUser.firstName,
          lastName: currentUser.lastName,
          email: currentUser.email,
          phone: currentUser.phone || "",
          city: currentUser.city || "",
          address: currentUser.address || "",
          emailVerified: true,

          // ⭐ البيانات التجارية (من الخطوة 1)
          businessName: businessData.businessName,
          businessType: businessData.businessType,
          subBusinessTypes: businessData.subBusinessTypes,
          // ⭐ أضف هذا الحقل المطلوب
          userType: "merchant" as const,
        },
        storeConfig: {
          storeName: storeConfig.storeName,
          templateId: storeConfig.templateId,
          customization: {
            storeDescription: storeInfo.description,
            logo: "",
            entityType: "individual",
            colors: {
              primary: "#FF6B35",
              secondary: "#4A90E2",
              background: "#FFFFFF",
              text: "#333333",
            },
            subdomain: storeConfig.subdomain,
            customDomain: storeConfig.customDomain,
            industry: businessData.businessType,
          },
        },
        settings: storeSettings,
        verificationData: {
          nationalId: verificationData.nationalId,
          nationalIdFront: verificationData.nationalIdFront,
          nationalIdBack: verificationData.nationalIdBack,
          commercialRegisterNumber: verificationData.commercialRegisterNumber,
          commercialRegisterFile: verificationData.commercialRegisterFile,
          verificationStatus: "pending" as const,
        },
      };

      const applicationId =
        await storeService.createStoreApplicationWithVerification(
          applicationData,
        );

      toast({
        title: "تم إرسال الطلب بنجاح! 🎉",
        description:
          "طلب إنشاء متجرك قيد المراجعة. سيتم إشعارك بالقرار عبر البريد الإلكتروني",
      });

      navigate(`/merchant/application-status/${applicationId}`);
    } catch (error: any) {
      console.error("❌ خطأ في إرسال طلب المتجر:", error);
      toast({
        title: "خطأ في إرسال الطلب",
        description:
          error.message || "حدث خطأ أثناء إرسال الطلب. حاول مرة أخرى",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Store className="h-6 w-6" />
              إنشاء متجر جديد
            </CardTitle>
            <CardDescription>
              {currentUser.firstName} {currentUser.lastName} -{" "}
              {currentUser.email}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* مؤشر الخطوات */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                {steps.map((step, index) => (
                  <div key={step.id} className="flex items-center">
                    <div
                      className={`h-10 w-10 rounded-full flex items-center justify-center ${
                        currentStep >= step.id
                          ? "bg-primary text-primary-foreground"
                          : "bg-gray-200 text-gray-500"
                      }`}
                    >
                      {step.icon}
                    </div>
                    <div className="mr-2">
                      <p className="text-sm font-medium">الخطوة {step.id}</p>
                      <p className="text-xs">{step.title}</p>
                    </div>
                    {index < steps.length - 1 && (
                      <div
                        className={`h-0.5 w-12 mx-2 ${
                          currentStep > step.id ? "bg-primary" : "bg-gray-300"
                        }`}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* الخطوة 1: البيانات التجارية */}
            {currentStep === 1 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="h-5 w-5" />
                    البيانات التجارية
                  </CardTitle>
                  <CardDescription>أدخل بيانات منشأتك التجارية</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="businessName">
                        اسم المنشأة التجارية *
                      </Label>
                      <Input
                        id="businessName"
                        value={businessData.businessName}
                        onChange={(e) =>
                          setBusinessData({
                            ...businessData,
                            businessName: e.target.value,
                          })
                        }
                        placeholder="مثال: شركة الأثاث الحديث"
                        required
                      />
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="businessType">
                          نوع النشاط التجاري الرئيسي *
                        </Label>

                        {/* شريط البحث */}
                        <div className="relative">
                          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <Input
                            placeholder="ابحث عن نشاط تجاري..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pr-10"
                          />
                        </div>
                      </div>

                      {/* عرض الأنشطة الرئيسية */}
                      <div className="space-y-3">
                        {filteredBusinessTypes.length === 0 ? (
                          <div className="text-center py-8 text-gray-500">
                            لا توجد نتائج لـ "{searchQuery}"
                          </div>
                        ) : (
                          filteredBusinessTypes.map((business) => (
                            <div
                              key={business.value}
                              className="border rounded-lg overflow-hidden"
                            >
                              {/* النشاط الرئيسي */}
                              <button
                                type="button"
                                onClick={() =>
                                  handleSelectPrimaryBusiness(business.value)
                                }
                                className={`w-full p-4 flex items-center justify-between text-right hover:bg-gray-50 ${
                                  businessData.businessType === business.value
                                    ? "bg-blue-50 border-r-4 border-blue-500"
                                    : ""
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <div
                                    className={`h-5 w-5 rounded-full flex items-center justify-center ${
                                      businessData.businessType ===
                                      business.value
                                        ? "bg-blue-500 text-white"
                                        : "bg-gray-200 text-gray-500"
                                    }`}
                                  >
                                    {businessData.businessType ===
                                    business.value
                                      ? "✓"
                                      : ""}
                                  </div>
                                  <ChevronDown
                                    className={`h-4 w-4 transition-transform ${
                                      showSubTypes === business.value
                                        ? "rotate-180"
                                        : ""
                                    }`}
                                  />
                                </div>
                                <div className="flex-1">
                                  <div className="font-semibold">
                                    {business.label.ar}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {business.label.en}
                                  </div>
                                </div>
                              </button>

                              {/* الأنشطة الفرعية - تظهر عند اختيار النشاط الرئيسي */}
                              {showSubTypes === business.value && (
                                <div className="border-t bg-gray-50 p-4">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                                    {business.subTypes.map((subType) => (
                                      <label
                                        key={subType.value}
                                        className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                                          businessData.subBusinessTypes.includes(
                                            subType.value,
                                          )
                                            ? "bg-blue-50 border-blue-300"
                                            : "bg-white border-gray-200 hover:bg-gray-50"
                                        }`}
                                      >
                                        <input
                                          type="checkbox"
                                          checked={businessData.subBusinessTypes.includes(
                                            subType.value,
                                          )}
                                          onChange={() =>
                                            handleToggleSubBusiness(
                                              subType.value,
                                            )
                                          }
                                          className="h-4 w-4 text-blue-600"
                                        />
                                        <div className="flex-1">
                                          <div className="font-medium">
                                            {subType.label.ar}
                                          </div>
                                          <div className="text-sm text-gray-500">
                                            {subType.label.en}
                                          </div>
                                        </div>
                                      </label>
                                    ))}
                                  </div>
                                  <p className="text-sm text-gray-500 text-center">
                                    يمكنك اختيار أكثر من نشاط فرعي
                                  </p>
                                </div>
                              )}
                            </div>
                          ))
                        )}
                      </div>

                      {/* الأنشطة المختارة */}
                      {businessData.businessType && (
                        <div className="mt-6">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-semibold">الأنشطة المختارة:</h4>
                            <span className="text-sm text-gray-500">
                              {businessData.subBusinessTypes.length} نشاط فرعي
                            </span>
                          </div>

                          {/* النشاط الرئيسي المختار */}
                          <div className="mb-4">
                            <div className="bg-blue-100 text-blue-800 px-4 py-3 rounded-lg flex items-center justify-between">
                              <div>
                                <span className="font-semibold">
                                  النشاط الرئيسي:
                                </span>
                                <span className="mr-2">
                                  {getPrimaryBusinessNameAr()}
                                </span>
                              </div>
                              <span className="text-sm px-2 py-1 bg-blue-200 rounded">
                                رئيسي
                              </span>
                            </div>
                          </div>

                          {/* الأنشطة الفرعية المختارة */}
                          {businessData.subBusinessTypes.length > 0 && (
                            <div>
                              <p className="text-sm text-gray-600 mb-2">
                                الأنشطة الفرعية:
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {businessData.subBusinessTypes.map(
                                  (type, index) => (
                                    <div
                                      key={index}
                                      className="flex items-center gap-1 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm"
                                    >
                                      <Tag className="h-3 w-3" />
                                      {getSubBusinessNameAr(type)}
                                      <button
                                        type="button"
                                        onClick={() => removeSubBusiness(type)}
                                        className="text-red-500 hover:text-red-700 mr-1"
                                      >
                                        ×
                                      </button>
                                    </div>
                                  ),
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <Separator />

                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-start">
                      <Briefcase className="h-5 w-5 text-blue-600 ml-2 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-blue-800">
                          معلومات التاجر
                        </h4>
                        <div className="mt-2 text-sm text-blue-700 space-y-1">
                          <p>
                            <span className="font-medium">الاسم:</span>{" "}
                            {currentUser.firstName} {currentUser.lastName}
                          </p>
                          <p>
                            <span className="font-medium">البريد:</span>{" "}
                            {currentUser.email}
                          </p>
                          <p>
                            <span className="font-medium">الهاتف:</span>{" "}
                            {currentUser.phone || "غير محدد"}
                          </p>
                          <p>
                            <span className="font-medium">المدينة:</span>{" "}
                            {currentUser.city || "غير محدد"}
                          </p>
                          <p>
                            <span className="font-medium">العنوان:</span>{" "}
                            {currentUser.address || "غير محدد"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* الخطوة 2: إعدادات المتجر */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Store className="h-5 w-5" />
                      إعدادات المتجر
                    </CardTitle>
                    <CardDescription>إعدادات متجرك الأساسية</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="storeName">اسم المتجر *</Label>
                      <Input
                        id="storeName"
                        value={storeConfig.storeName}
                        onChange={(e) =>
                          setStoreConfig({
                            ...storeConfig,
                            storeName: e.target.value,
                          })
                        }
                        placeholder="مثال: متجر الأثاث الحديث"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="subdomain">
                        رابط المتجر (subdomain) *
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          id="subdomain"
                          value={storeConfig.subdomain}
                          onChange={(e) =>
                            setStoreConfig({
                              ...storeConfig,
                              subdomain: e.target.value,
                            })
                          }
                          placeholder="متجرك"
                          required
                          className="flex-1"
                        />
                        <span className="flex items-center px-3 border border-input bg-gray-50 rounded-md">
                          .yourplatform.com
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        سيصبح رابط متجرك:{" "}
                        {storeConfig.subdomain || "اسم-المتجر"}.yourplatform.com
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="customDomain">
                        النطاق المخصص (اختياري)
                      </Label>
                      <Input
                        id="customDomain"
                        value={storeConfig.customDomain}
                        onChange={(e) =>
                          setStoreConfig({
                            ...storeConfig,
                            customDomain: e.target.value,
                          })
                        }
                        placeholder="www.example.com"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="currency">العملة *</Label>
                        <select
                          id="currency"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          value={storeSettings.currency}
                          onChange={(e) =>
                            setStoreSettings({
                              ...storeSettings,
                              currency: e.target.value,
                            })
                          }
                          required
                        >
                          <option value="YER">الريال اليمني (YER)</option>
                          <option value="SAR">الريال السعودي (SAR)</option>
                          <option value="USD">الدولار الأمريكي (USD)</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="language">اللغة *</Label>
                        <select
                          id="language"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          value={storeSettings.language}
                          onChange={(e) =>
                            setStoreSettings({
                              ...storeSettings,
                              language: e.target.value,
                            })
                          }
                          required
                        >
                          <option value="ar">العربية</option>
                          <option value="en">الإنجليزية</option>
                        </select>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Settings className="h-5 w-5" />
                      إعدادات التشغيل
                    </CardTitle>
                    <CardDescription>إعدادات الشحن والدفع</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h4 className="font-semibold mb-4 flex items-center">
                        <Truck className="h-4 w-4 ml-2" />
                        إعدادات الشحن
                      </h4>
                      <div className="space-y-4">
                        <div className="flex items-center space-x-2 space-x-reverse">
                          <input
                            type="checkbox"
                            id="shippingEnabled"
                            checked={storeSettings.shipping.enabled}
                            onChange={(e) =>
                              setStoreSettings({
                                ...storeSettings,
                                shipping: {
                                  ...storeSettings.shipping,
                                  enabled: e.target.checked,
                                },
                              })
                            }
                            className="h-4 w-4"
                          />
                          <Label htmlFor="shippingEnabled">
                            تفعيل خدمة الشحن
                          </Label>
                        </div>

                        {storeSettings.shipping.enabled && (
                          <>
                            <div className="space-y-2">
                              <Label htmlFor="shippingCost">
                                تكلفة الشحن (ريال)
                              </Label>
                              <Input
                                id="shippingCost"
                                type="number"
                                value={storeSettings.shipping.shippingCost}
                                onChange={(e) =>
                                  setStoreSettings({
                                    ...storeSettings,
                                    shipping: {
                                      ...storeSettings.shipping,
                                      shippingCost:
                                        parseInt(e.target.value) || 0,
                                    },
                                  })
                                }
                              />
                            </div>

                            <div className="space-y-2">
                              <Label htmlFor="freeShippingThreshold">
                                الحد الأدنى للشحن المجاني (ريال)
                              </Label>
                              <Input
                                id="freeShippingThreshold"
                                type="number"
                                value={
                                  storeSettings.shipping.freeShippingThreshold
                                }
                                onChange={(e) =>
                                  setStoreSettings({
                                    ...storeSettings,
                                    shipping: {
                                      ...storeSettings.shipping,
                                      freeShippingThreshold:
                                        parseInt(e.target.value) || 0,
                                    },
                                  })
                                }
                                placeholder="0 يعني لا يوجد شحن مجاني"
                              />
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="font-semibold mb-4 flex items-center">
                        <CreditCard className="h-4 w-4 ml-2" />
                        طرق الدفع
                      </h4>
                      <div className="space-y-3">
                        <div className="flex items-center space-x-2 space-x-reverse">
                          <input
                            type="checkbox"
                            id="cashOnDelivery"
                            checked={storeSettings.payment.cashOnDelivery}
                            onChange={(e) =>
                              setStoreSettings({
                                ...storeSettings,
                                payment: {
                                  ...storeSettings.payment,
                                  cashOnDelivery: e.target.checked,
                                },
                              })
                            }
                            className="h-4 w-4"
                          />
                          <Label htmlFor="cashOnDelivery">
                            الدفع عند الاستلام
                          </Label>
                        </div>

                        <div className="flex items-center space-x-2 space-x-reverse">
                          <input
                            type="checkbox"
                            id="bankTransfer"
                            checked={storeSettings.payment.bankTransfer}
                            onChange={(e) =>
                              setStoreSettings({
                                ...storeSettings,
                                payment: {
                                  ...storeSettings.payment,
                                  bankTransfer: e.target.checked,
                                },
                              })
                            }
                            className="h-4 w-4"
                          />
                          <Label htmlFor="bankTransfer">التحويل البنكي</Label>
                        </div>

                        <div className="flex items-center space-x-2 space-x-reverse">
                          <input
                            type="checkbox"
                            id="creditCard"
                            checked={storeSettings.payment.creditCard}
                            onChange={(e) =>
                              setStoreSettings({
                                ...storeSettings,
                                payment: {
                                  ...storeSettings.payment,
                                  creditCard: e.target.checked,
                                },
                              })
                            }
                            className="h-4 w-4"
                          />
                          <Label htmlFor="creditCard">بطاقة الائتمان</Label>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* الخطوة 3: معلومات المتجر */}
            {currentStep === 3 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Info className="h-5 w-5" />
                    معلومات المتجر
                  </CardTitle>
                  <CardDescription>
                    أضف وصفًا ومعلومات إضافية عن متجرك
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="description">وصف المتجر</Label>
                    <Textarea
                      id="description"
                      value={storeInfo.description}
                      onChange={(e) =>
                        setStoreInfo({
                          ...storeInfo,
                          description: e.target.value,
                        })
                      }
                      placeholder="أضف وصفًا مختصرًا عن متجرك ونوع المنتجات التي تقدمها..."
                      rows={4}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">ملاحظات إضافية (اختياري)</Label>
                    <Textarea
                      id="notes"
                      value={storeInfo.notes}
                      onChange={(e) =>
                        setStoreInfo({ ...storeInfo, notes: e.target.value })
                      }
                      placeholder="أي ملاحظات إضافية تريد إضافتها لطلبك..."
                      rows={3}
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {/* الخطوة 4: توثيق المتجر */}
            {currentStep === 4 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    توثيق المتجر
                  </CardTitle>
                  <CardDescription>
                    رفع المستندات المطلوبة للتوثيق
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-blue-800">
                      المستندات المطلوبة
                    </h3>
                    <p className="text-blue-700 mt-2">
                      هذه المستندات مطلوبة للتحقق من هويتك وتفعيل متجرك. جميع
                      الحقول إلزامية.
                    </p>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-semibold mb-4">بيانات هوية التاجر</h4>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="nationalId">
                          الرقم الوطني / رقم الهوية *
                        </Label>
                        <Input
                          id="nationalId"
                          value={verificationData.nationalId}
                          onChange={(e) =>
                            setVerificationData({
                              ...verificationData,
                              nationalId: e.target.value,
                            })
                          }
                          required
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>صورة البطاقة الشخصية (أمام) *</Label>
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              id="nationalIdFront"
                              onChange={(e) => {
                                if (e.target.files?.[0]) {
                                  const fileUrl = URL.createObjectURL(
                                    e.target.files[0],
                                  );
                                  setVerificationData({
                                    ...verificationData,
                                    nationalIdFront: fileUrl,
                                  });
                                  toast({
                                    title: "تم رفع الملف",
                                    description: "تم رفع صورة البطاقة الأمامية",
                                  });
                                }
                              }}
                            />
                            <label
                              htmlFor="nationalIdFront"
                              className="cursor-pointer"
                            >
                              {verificationData.nationalIdFront ? (
                                <div>
                                  <img
                                    src={verificationData.nationalIdFront}
                                    alt="البطاقة الأمامية"
                                    className="max-h-32 mx-auto mb-2 rounded"
                                  />
                                  <p className="text-sm text-green-600">
                                    تم رفع الصورة
                                  </p>
                                </div>
                              ) : (
                                <div className="py-8">
                                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                                  <p className="text-sm text-gray-600">
                                    اضغط لرفع صورة البطاقة من الأمام
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    JPG, PNG - الحد الأقصى 5MB
                                  </p>
                                </div>
                              )}
                            </label>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label>صورة البطاقة الشخصية (خلف) *</Label>
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              id="nationalIdBack"
                              onChange={(e) => {
                                if (e.target.files?.[0]) {
                                  const fileUrl = URL.createObjectURL(
                                    e.target.files[0],
                                  );
                                  setVerificationData({
                                    ...verificationData,
                                    nationalIdBack: fileUrl,
                                  });
                                  toast({
                                    title: "تم رفع الملف",
                                    description: "تم رفع صورة البطاقة الخلفية",
                                  });
                                }
                              }}
                            />
                            <label
                              htmlFor="nationalIdBack"
                              className="cursor-pointer"
                            >
                              {verificationData.nationalIdBack ? (
                                <div>
                                  <img
                                    src={verificationData.nationalIdBack}
                                    alt="البطاقة الخلفية"
                                    className="max-h-32 mx-auto mb-2 rounded"
                                  />
                                  <p className="text-sm text-green-600">
                                    تم رفع الصورة
                                  </p>
                                </div>
                              ) : (
                                <div className="py-8">
                                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                                  <p className="text-sm text-gray-600">
                                    اضغط لرفع صورة البطاقة من الخلف
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    JPG, PNG - الحد الأقصى 5MB
                                  </p>
                                </div>
                              )}
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-semibold mb-4">بيانات السجل التجاري</h4>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="commercialRegisterNumber">
                          رقم السجل التجاري *
                        </Label>
                        <Input
                          id="commercialRegisterNumber"
                          value={verificationData.commercialRegisterNumber}
                          onChange={(e) =>
                            setVerificationData({
                              ...verificationData,
                              commercialRegisterNumber: e.target.value,
                            })
                          }
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>صورة السجل التجاري (PDF)</Label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                          <input
                            type="file"
                            accept=".pdf,.PDF"
                            className="hidden"
                            id="commercialRegisterPdf"
                            onChange={(e) => {
                              if (e.target.files?.[0]) {
                                const fileUrl = URL.createObjectURL(
                                  e.target.files[0],
                                );
                                setVerificationData({
                                  ...verificationData,
                                  commercialRegisterFile: fileUrl,
                                });
                                toast({
                                  title: "تم رفع الملف",
                                  description: "تم رفع ملف السجل التجاري",
                                });
                              }
                            }}
                          />
                          <label
                            htmlFor="commercialRegisterPdf"
                            className="cursor-pointer"
                          >
                            {verificationData.commercialRegisterFile ? (
                              <div className="py-4">
                                <FileText className="h-12 w-12 text-green-500 mx-auto mb-2" />
                                <p className="text-sm text-green-600">
                                  تم رفع ملف PDF
                                </p>
                                <p className="text-xs text-gray-500">
                                  يمكنك استبداله بملف آخر
                                </p>
                              </div>
                            ) : (
                              <div className="py-8">
                                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                                <p className="text-sm text-gray-600">
                                  اضغط لرفع ملف السجل التجاري (اختياري)
                                </p>
                                <p className="text-xs text-gray-500">
                                  PDF فقط - الحد الأقصى 10MB
                                </p>
                              </div>
                            )}
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* أزرار التنقل بين الخطوات */}
            <div className="flex justify-between pt-6 mt-6 border-t">
              <Button
                variant="outline"
                onClick={handlePrevStep}
                disabled={currentStep === 1}
              >
                السابق
              </Button>

              {currentStep === steps.length ? (
                <Button
                  onClick={handleCreateStoreApplication}
                  disabled={submitting}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 ml-2 animate-spin" />
                      جاري إرسال طلب إنشاء المتجر...
                    </>
                  ) : (
                    <>
                      <Shield className="h-4 w-4 ml-2" />
                      طلب إنشاء متجر
                    </>
                  )}
                </Button>
              ) : (
                <Button onClick={handleNextStep}>التالي</Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* معلومات إضافية */}
        <Card className="mt-6">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="h-10 w-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Building className="h-5 w-5" />
                </div>
                <h4 className="font-semibold">البيانات التجارية</h4>
                <p className="text-sm text-gray-600">
                  {businessData.businessType
                    ? `${getPrimaryBusinessNameAr()} (${businessData.subBusinessTypes.length} نشاط فرعي)`
                    : "اختر نشاطك التجاري"}
                </p>
              </div>

              <div>
                <div className="h-10 w-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Settings className="h-5 w-5" />
                </div>
                <h4 className="font-semibold">إعدادات المتجر</h4>
                <p className="text-sm text-gray-600">التخصيص والإعدادات</p>
              </div>

              <div>
                <div className="h-10 w-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Info className="h-5 w-5" />
                </div>
                <h4 className="font-semibold">معلومات المتجر</h4>
                <p className="text-sm text-gray-600">الوصف والملاحظات</p>
              </div>

              <div>
                <div className="h-10 w-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                  <Shield className="h-5 w-5" />
                </div>
                <h4 className="font-semibold">توثيق المتجر</h4>
                <p className="text-sm text-gray-600">رفع المستندات</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StoreCreationPage;
