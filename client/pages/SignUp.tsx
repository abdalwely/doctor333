// 📁 ملف: /pages/SignUp.tsx (مع تعديل النشاطات الفرعية)
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { authService } from "@/lib/src/services/auth/auth.service";
import {
  Store,
  Mail,
  Lock,
  User,
  Phone,
  Building2,
  Briefcase,
  MapPin,
  FileText,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  Globe,
  Loader2,
  CheckCircle,
  X,
  Plus,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import {
  businessTypesWithSub,
  getSubBusinessTypes,
  BusinessTypeWithSub,
  SubBusinessType,
} from "@/lib/businessTypes";
import { MerchantData } from "@/lib/src/types/store.types";

// أنواع البيانات المكتملة
interface FormData {
  // الخطوة 1: بيانات الحساب الأساسية
  email: string;
  password: string;
  confirmPassword: string;
  termsAccepted: boolean;
  userType: "merchant";

  // الخطوة 2: البيانات الشخصية
  firstName: string;
  lastName: string;
  phone: string;
  city: string;
  address: string;

  // الخطوة 3: البيانات التجارية
  businessName: string;
  businessType: string;
  subBusinessTypes: string[];
}

// المدن
const cities = [
  "صنعاء",
  "عدن",
  "تعز",
  "الحديدة",
  "إب",
  "ذمار",
  "المكلا",
  "سيئون",
  "شبوة",
  "مأرب",
  "الجوف",
  "البيضاء",
  "عمران",
  "صعدة",
  "حجة",
  "لحج",
  "أبين",
  "الضالع",
  "ريمة",
  "التحيتا",
  "يريم",
  "زبيد",
  "الخوخة",
  "باجل",
  "الضحى",
  "المنصورة",
  "التواهي",
];

export default function SignUp() {
  const [language, setLanguage] = useState<"ar" | "en">("ar");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [showSubTypes, setShowSubTypes] = useState(false);
  const [availableSubTypes, setAvailableSubTypes] = useState<SubBusinessType[]>(
    [],
  );

  const [formData, setFormData] = useState<FormData>({
    // الخطوة 1
    email: "",
    password: "",
    confirmPassword: "",
    termsAccepted: false,
    userType: "merchant",

    // الخطوة 2
    firstName: "",
    lastName: "",
    phone: "",
    city: "",
    address: "",

    // الخطوة 3
    businessName: "",
    businessType: "",
    subBusinessTypes: [],
  });

  const { toast } = useToast();
  const navigate = useNavigate();
  const isArabic = language === "ar";

  const text = {
    ar: {
      // العناوين
      title: "انضم إلى منصة التجارة الذكية",
      subtitle: "ابدأ رحلتك في التجارة الإلكترونية",
      description: "أنشئ حسابك وابدأ في بناء متجرك الإلكتروني خلال دقائق",

      // الخطوات
      step1: "معلومات الحساب",
      step2: "البيانات الشخصية",
      step3: "البيانات التجارية",

      // حقول النموذج - الخطوة 1
      email: "البريد الإلكتروني *",
      password: "كلمة المرور *",
      confirmPassword: "تأكيد كلمة المرور *",

      // حقول النموذج - الخطوة 2
      firstName: "الاسم الأول *",
      lastName: "اسم العائلة *",
      phone: "رقم الجوال *",
      city: "المدينة *",
      address: "العنوان التفصيلي *",

      // حقول النموذج - الخطوة 3
      businessName: "اسم المنشأة التجارية *",
      businessType: "نوع النشاط التجاري الرئيسي *",
      subBusinessTypes: "الأنشطة التجارية الفرعية",
      selectSubTypes: "اختر الأنشطة الفرعية",
      showSubTypes: "إظهار الأنشطة الفرعية",
      hideSubTypes: "إخفاء الأنشطة الفرعية",
      noSubTypes: "لا توجد أنشطة فرعية لهذا النشاط",
      subTypesSelected: "الأنشطة المختارة",
      selectAll: "تحديد الكل",
      deselectAll: "إلغاء التحديد",

      // شروط
      termsAccepted: "أوافق على شروط الاستخدام وسياسة الخصوصية *",
      termsLink: "قراءة الشروط",

      // أزرار
      next: "التالي",
      previous: "السابق",
      createAccount: "إنشاء الحساب",
      creating: "جاري الإنشاء...",

      // رسائل النجاح
      success: "تم إنشاء الحساب بنجاح",
      welcomeMessage: "مرحباً بك! سيتم توجيهك إلى صفحة التحقق",
      accountCreated: "حسابك جاهز الآن",

      // رسائل الخطأ
      passwordMismatch: "كلمات المرور غير متطابقة",
      allFieldsRequired: "جميع الحقول مطلوبة",
      termsRequired: "يجب الموافقة على الشروط والأحكام",
      invalidPhone: "رقم الجوال غير صالح",
      invalidEmail: "البريد الإلكتروني غير صالح",
      invalidName: "الاسم يجب أن يحتوي على حروف عربية أو إنجليزية فقط",
      minPassword: "كلمة المرور يجب أن تكون 6 أحرف على الأقل",
      businessTypeRequired: "نوع النشاط التجاري مطلوب",

      // نصائح
      passwordTip: "يجب أن تحتوي كلمة المرور على 6 أحرف على الأقل",
      phoneTip: "أدخل رقم هاتفك الصحيح (يبدأ بـ +967 أو 7XXXXXXXX)",
      businessTip: "اختر النشاط الأقرب لمنشأتك التجارية",
      subBusinessTip: "يمكنك اختيار أكثر من نشاط فرعي",

      // روابط
      haveAccount: "لديك حساب بالفعل؟",
      signIn: "تسجيل الدخول",
      goHome: "العودة للرئيسية",
    },
    en: {
      // Titles
      title: "Join Smart Commerce Platform",
      subtitle: "Start Your E-commerce Journey",
      description:
        "Create your account and start building your online store in minutes",

      // Steps
      step1: "Account Info",
      step2: "Personal Info",
      step3: "Business Info",

      // Form fields - Step 1
      email: "Email *",
      password: "Password *",
      confirmPassword: "Confirm Password *",

      // Form fields - Step 2
      firstName: "First Name *",
      lastName: "Last Name *",
      phone: "Phone Number *",
      city: "City *",
      address: "Detailed Address *",

      // Form fields - Step 3
      businessName: "Business Name *",
      businessType: "Main Business Type *",
      subBusinessTypes: "Sub Business Activities",
      selectSubTypes: "Select Sub Activities",
      showSubTypes: "Show Sub Activities",
      hideSubTypes: "Hide Sub Activities",
      noSubTypes: "No sub activities for this type",
      subTypesSelected: "Selected Activities",
      selectAll: "Select All",
      deselectAll: "Deselect All",

      // Terms
      termsAccepted: "I agree to Terms of Use and Privacy Policy *",
      termsLink: "Read Terms",

      // Buttons
      next: "Next",
      previous: "Previous",
      createAccount: "Create Account",
      creating: "Creating...",

      // Success messages
      success: "Account created successfully",
      welcomeMessage: "Welcome! You will be redirected to verification page",
      accountCreated: "Your account is ready",

      // Error messages
      passwordMismatch: "Passwords do not match",
      allFieldsRequired: "All fields are required",
      termsRequired: "You must agree to the terms",
      invalidPhone: "Invalid phone number",
      invalidEmail: "Invalid email",
      invalidName: "Name must contain only Arabic or English letters",
      minPassword: "Password must be at least 6 characters",
      businessTypeRequired: "Business type is required",

      // Tips
      passwordTip: "Password must be at least 6 characters",
      phoneTip:
        "Enter your correct phone number (starts with +967 or 7XXXXXXXX)",
      businessTip: "Choose the activity closest to your business",
      subBusinessTip: "You can select multiple sub activities",

      // Links
      haveAccount: "Already have an account?",
      signIn: "Sign In",
      goHome: "Back to Home",
    },
  };

  const currentText = text[language];

  const validateField = (name: string, value: any): string => {
    switch (name) {
      case "email":
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return value && emailRegex.test(value) ? "" : currentText.invalidEmail;

      case "phone":
        const phoneRegex = /^(?:\+967|0)?7[0-9]{8}$/;
        return value && phoneRegex.test(value.replace(/\s/g, ""))
          ? ""
          : currentText.invalidPhone;

      case "password":
        return value && value.length >= 6 ? "" : currentText.minPassword;

      case "confirmPassword":
        return value === formData.password ? "" : currentText.passwordMismatch;

      case "firstName":
      case "lastName":
        const nameRegex = /^[\u0600-\u06FFa-zA-Z\s]+$/;
        return value && nameRegex.test(value) ? "" : currentText.invalidName;

      case "businessType":
        return value ? "" : currentText.businessTypeRequired;

      default:
        return value ? "" : currentText.allFieldsRequired;
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // مسح خطأ الحقل عند التعديل
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => {
      const updated = {
        ...prev,
        [name]: value,
      };

      // إذا كان حقل النشاط الأساسي، قم بتحديث الأنشطة الفرعية المتاحة
      if (name === "businessType") {
        const subTypes = getSubBusinessTypes(value);
        setAvailableSubTypes(subTypes);
        setShowSubTypes(subTypes.length > 0);
        // إعادة تعيين الأنشطة الفرعية المحددة
        updated.subBusinessTypes = [];
      }

      return updated;
    });

    // مسح خطأ الحقل عند التعديل
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubTypeToggle = (subTypeValue: string) => {
    setFormData((prev) => {
      const isSelected = prev.subBusinessTypes.includes(subTypeValue);
      let updatedSubTypes;

      if (isSelected) {
        // إزالة النشاط الفرعي
        updatedSubTypes = prev.subBusinessTypes.filter(
          (type) => type !== subTypeValue,
        );
      } else {
        // إضافة النشاط الفرعي
        updatedSubTypes = [...prev.subBusinessTypes, subTypeValue];
      }

      return {
        ...prev,
        subBusinessTypes: updatedSubTypes,
      };
    });
  };

  const handleSelectAllSubTypes = () => {
    if (availableSubTypes.length > 0) {
      const allSubTypeValues = availableSubTypes.map((sub) => sub.value);
      setFormData((prev) => ({
        ...prev,
        subBusinessTypes: allSubTypeValues,
      }));
    }
  };

  const handleDeselectAllSubTypes = () => {
    setFormData((prev) => ({
      ...prev,
      subBusinessTypes: [],
    }));
  };

  const removeSubBusiness = (type: string) => {
    setFormData((prev) => ({
      ...prev,
      subBusinessTypes: prev.subBusinessTypes.filter((t) => t !== type),
    }));
  };

  const validateStep = (step: number): boolean => {
    const errors: Record<string, string> = {};

    if (step === 1) {
      // التحقق من الخطوة 1
      if (!formData.email) errors.email = currentText.allFieldsRequired;
      else if (validateField("email", formData.email))
        errors.email = validateField("email", formData.email);

      if (!formData.password) errors.password = currentText.allFieldsRequired;
      else if (validateField("password", formData.password))
        errors.password = validateField("password", formData.password);

      if (!formData.confirmPassword)
        errors.confirmPassword = currentText.allFieldsRequired;
      else if (validateField("confirmPassword", formData.confirmPassword))
        errors.confirmPassword = validateField(
          "confirmPassword",
          formData.confirmPassword,
        );

      if (!formData.termsAccepted) errors.terms = currentText.termsRequired;
    }

    if (step === 2) {
      // التحقق من الخطوة 2
      if (!formData.firstName) errors.firstName = currentText.allFieldsRequired;
      else if (validateField("firstName", formData.firstName))
        errors.firstName = validateField("firstName", formData.firstName);

      if (!formData.lastName) errors.lastName = currentText.allFieldsRequired;
      else if (validateField("lastName", formData.lastName))
        errors.lastName = validateField("lastName", formData.lastName);

      if (!formData.phone) errors.phone = currentText.allFieldsRequired;
      else if (validateField("phone", formData.phone))
        errors.phone = validateField("phone", formData.phone);

      if (!formData.city) errors.city = currentText.allFieldsRequired;
      if (!formData.address) errors.address = currentText.allFieldsRequired;
    }

    if (step === 3) {
      // التحقق من الخطوة 3
      if (!formData.businessName)
        errors.businessName = currentText.allFieldsRequired;
      if (!formData.businessType)
        errors.businessType = currentText.businessTypeRequired;
    }

    setFormErrors(errors);

    if (Object.keys(errors).length > 0) {
      // إظهار أول خطأ
      const firstError = Object.values(errors)[0];
      toast({
        title: "خطأ في التحقق",
        description: firstError,
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleNext = () => {
    if (!validateStep(currentStep)) return;

    if (currentStep < 3) {
      setCurrentStep((prev) => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(3)) return;

    setLoading(true);

    try {
      // تحضير بيانات التاجر الكاملة
      const merchantUserData: MerchantData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        city: formData.city,
        address: formData.address,
        businessName: formData.businessName,
        businessType: formData.businessType,
        emailVerified: false,
        subBusinessTypes: formData.subBusinessTypes,
        userType: "merchant", // ⭐ إضافة هذا الحقل
      };

      // استخدام authService لإنشاء الحساب
      const result = await authService.createAccount(
        formData.email,
        formData.password,
        merchantUserData,
      );

      if (result.success && result.user) {
        const user = result.user.user;
        const userData = result.userData;

        // حفظ بيانات التاجر في localStorage
        const merchantData = {
          uid: user.uid,
          email: formData.email,
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone,
          city: formData.city,
          address: formData.address,
          businessName: formData.businessName,
          businessType: formData.businessType,
          subBusinessTypes: formData.subBusinessTypes,
          userType: "merchant",
          isEmailVerified: false,
          createdAt: new Date().toISOString(),
        };

        localStorage.setItem("currentMerchant", JSON.stringify(merchantData));
        localStorage.setItem("userUid", user.uid);
        localStorage.setItem("userEmail", formData.email);
        localStorage.setItem("userPhone", formData.phone);
        localStorage.setItem("isNewMerchant", "true");

        // إرسال رابط التحقق بالبريد الإلكتروني
        try {
          await authService.sendEmailVerification(user);
          localStorage.setItem("pendingEmailVerification", "true");

          toast({
            title: "📧 رابط التحقق أرسل",
            description: "تم إرسال رابط تحقق إلى بريدك الإلكتروني",
            className: "bg-brand-50 text-brand-700 border-brand-200",
          });
        } catch (error) {
          console.warn("⚠️ لم يتم إرسال رابط التحقق:", error);
          // لا توقف العملية، يمكن التحقق لاحقاً
        }

        toast({
          title: "✅ " + currentText.success,
          description: currentText.welcomeMessage,
          duration: 3000,
          className: "bg-success/10 text-success border-success/20",
        });

        // الانتقال إلى صفحة انتظار التحقق
        setTimeout(() => {
          navigate("/waiting-email-verification", {
            state: {
              email: formData.email,
              userId: user.uid,
              merchantData,
            },
            replace: true,
          });
        }, 1500);
      } else {
        throw new Error(result.error || "فشل في إنشاء الحساب");
      }
    } catch (error: any) {
      console.error("❌ خطأ في إنشاء الحساب:", error);

      let errorMessage = error.message || "حدث خطأ غير متوقع";

      // معالجة أخطاء Firebase الشائعة
      if (
        errorMessage.includes("email-already-in-use") ||
        errorMessage.includes("البريد الإلكتروني مسجل مسبقاً")
      ) {
        errorMessage = "البريد الإلكتروني مستخدم بالفعل";
      } else if (
        errorMessage.includes("weak-password") ||
        errorMessage.includes("كلمة المرور ضعيفة")
      ) {
        errorMessage = "كلمة المرور ضعيفة. يجب أن تكون 6 أحرف على الأقل";
      } else if (errorMessage.includes("invalid-email")) {
        errorMessage = "البريد الإلكتروني غير صالح";
      } else if (errorMessage.includes("network-request-failed")) {
        errorMessage = "فشل في الاتصال بالشبكة. تحقق من اتصالك بالإنترنت";
      }

      toast({
        title: "خطأ في إنشاء الحساب",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => {
    const steps = [
      { number: 1, title: currentText.step1, icon: Mail },
      { number: 2, title: currentText.step2, icon: User },
      { number: 3, title: currentText.step3, icon: Building2 },
    ];

    return (
      <div className="flex justify-center mb-8">
        <div className="flex items-center space-x-4 rtl:space-x-reverse">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300 ${
                    currentStep >= step.number
                      ? "bg-gradient-to-r from-primary to-brand border-transparent text-white shadow-md"
                      : currentStep === step.number
                        ? "border-primary text-primary bg-primary/10"
                        : "border-muted-foreground/30 text-muted-foreground"
                  }`}
                >
                  {currentStep > step.number ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                <span className="mt-2 text-xs font-medium text-center max-w-20 text-foreground/80">
                  {step.title}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`w-8 h-0.5 transition-all duration-300 ${
                    currentStep > step.number
                      ? "bg-gradient-to-r from-primary to-brand"
                      : "bg-muted-foreground/30"
                  }`}
                ></div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label
            htmlFor="email"
            className="flex items-center text-foreground/90"
          >
            <Mail className="w-4 h-4 ml-2 rtl:mr-2 text-muted-foreground" />
            {currentText.email}
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="example@domain.com"
            required
            disabled={loading}
            className={`${formErrors.email ? "border-destructive focus-visible:ring-destructive" : ""} bg-card`}
          />
          {formErrors.email && (
            <p className="text-sm text-destructive flex items-center">
              <AlertCircle className="w-4 h-4 ml-1" />
              {formErrors.email}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label
              htmlFor="password"
              className="flex items-center text-foreground/90"
            >
              <Lock className="w-4 h-4 ml-2 rtl:mr-2 text-muted-foreground" />
              {currentText.password}
            </Label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={handleInputChange}
                required
                disabled={loading}
                className={`${formErrors.password ? "border-destructive focus-visible:ring-destructive" : ""} bg-card pr-10`}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute left-2 rtl:right-2 rtl:left-auto top-1/2 transform -translate-y-1/2 h-6 w-6 p-0 hover:bg-transparent"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Eye className="h-4 w-4 text-muted-foreground" />
                )}
              </Button>
            </div>
            {formErrors.password && (
              <p className="text-sm text-destructive flex items-center">
                <AlertCircle className="w-4 h-4 ml-1" />
                {formErrors.password}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="text-foreground/90">
              {currentText.confirmPassword}
            </Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={formData.confirmPassword}
                onChange={handleInputChange}
                required
                disabled={loading}
                className={`${formErrors.confirmPassword ? "border-destructive focus-visible:ring-destructive" : ""} bg-card pr-10`}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute left-2 rtl:right-2 rtl:left-auto top-1/2 transform -translate-y-1/2 h-6 w-6 p-0 hover:bg-transparent"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={loading}
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Eye className="h-4 w-4 text-muted-foreground" />
                )}
              </Button>
            </div>
            {formErrors.confirmPassword && (
              <p className="text-sm text-destructive flex items-center">
                <AlertCircle className="w-4 h-4 ml-1" />
                {formErrors.confirmPassword}
              </p>
            )}
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          {currentText.passwordTip}
        </p>

        <div className="flex items-center space-x-2 rtl:space-x-reverse pt-4">
          <Checkbox
            id="terms"
            checked={formData.termsAccepted}
            onCheckedChange={(checked) =>
              setFormData((prev) => ({
                ...prev,
                termsAccepted: checked as boolean,
              }))
            }
            className={`${formErrors.terms ? "border-destructive data-[state=checked]:bg-destructive" : ""}`}
          />
          <Label
            htmlFor="terms"
            className="text-sm cursor-pointer text-foreground/90"
          >
            {currentText.termsAccepted}{" "}
            <Link
              to="/terms"
              className="text-primary hover:underline hover:text-primary/80 transition-colors"
            >
              ({currentText.termsLink})
            </Link>
          </Label>
        </div>
        {formErrors.terms && (
          <p className="text-sm text-destructive flex items-center">
            <AlertCircle className="w-4 h-4 ml-1" />
            {formErrors.terms}
          </p>
        )}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label
              htmlFor="firstName"
              className="flex items-center text-foreground/90"
            >
              <User className="w-4 h-4 ml-2 rtl:mr-2 text-muted-foreground" />
              {currentText.firstName}
            </Label>
            <Input
              id="firstName"
              name="firstName"
              value={formData.firstName}
              onChange={handleInputChange}
              placeholder={isArabic ? "محمد" : "Mohammed"}
              required
              disabled={loading}
              className={`${formErrors.firstName ? "border-destructive focus-visible:ring-destructive" : ""} bg-card`}
            />
            {formErrors.firstName && (
              <p className="text-sm text-destructive flex items-center">
                <AlertCircle className="w-4 h-4 ml-1" />
                {formErrors.firstName}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="lastName"
              className="flex items-center text-foreground/90"
            >
              <User className="w-4 h-4 ml-2 rtl:mr-2 text-muted-foreground" />
              {currentText.lastName}
            </Label>
            <Input
              id="lastName"
              name="lastName"
              value={formData.lastName}
              onChange={handleInputChange}
              placeholder={isArabic ? "أحمد" : "Ahmed"}
              required
              disabled={loading}
              className={`${formErrors.lastName ? "border-destructive focus-visible:ring-destructive" : ""} bg-card`}
            />
            {formErrors.lastName && (
              <p className="text-sm text-destructive flex items-center">
                <AlertCircle className="w-4 h-4 ml-1" />
                {formErrors.lastName}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="phone"
            className="flex items-center text-foreground/90"
          >
            <Phone className="w-4 h-4 ml-2 rtl:mr-2 text-muted-foreground" />
            {currentText.phone}
          </Label>
          <Input
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            placeholder={isArabic ? "+967 7X XXX XXXX" : "+1 234 567 8900"}
            required
            disabled={loading}
            className={`${formErrors.phone ? "border-destructive focus-visible:ring-destructive" : ""} bg-card`}
          />
          {formErrors.phone && (
            <p className="text-sm text-destructive flex items-center">
              <AlertCircle className="w-4 h-4 ml-1" />
              {formErrors.phone}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            {currentText.phoneTip}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label
              htmlFor="city"
              className="flex items-center text-foreground/90"
            >
              <MapPin className="w-4 h-4 ml-2 rtl:mr-2 text-muted-foreground" />
              {currentText.city}
            </Label>
            <Select
              value={formData.city}
              onValueChange={(value) => handleSelectChange("city", value)}
              disabled={loading}
            >
              <SelectTrigger
                className={`${formErrors.city ? "border-destructive focus:ring-destructive" : ""} bg-card`}
              >
                <SelectValue
                  placeholder={isArabic ? "اختر المدينة" : "Select city"}
                />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                {cities.map((city) => (
                  <SelectItem
                    key={city}
                    value={city}
                    className="focus:bg-accent"
                  >
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {formErrors.city && (
              <p className="text-sm text-destructive flex items-center">
                <AlertCircle className="w-4 h-4 ml-1" />
                {formErrors.city}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="address"
              className="flex items-center text-foreground/90"
            >
              <MapPin className="w-4 h-4 ml-2 rtl:mr-2 text-muted-foreground" />
              {currentText.address}
            </Label>
            <Textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder={
                isArabic
                  ? "الحي - الشارع - رقم المنزل"
                  : "Street - District - House No."
              }
              rows={2}
              required
              disabled={loading}
              className={`${formErrors.address ? "border-destructive focus-visible:ring-destructive" : ""} bg-card resize-none`}
            />
            {formErrors.address && (
              <p className="text-sm text-destructive flex items-center">
                <AlertCircle className="w-4 h-4 ml-1" />
                {formErrors.address}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => {
    const hasSubTypes = availableSubTypes.length > 0;
    const allSelected =
      hasSubTypes &&
      formData.subBusinessTypes.length === availableSubTypes.length;
    const someSelected =
      hasSubTypes &&
      formData.subBusinessTypes.length > 0 &&
      formData.subBusinessTypes.length < availableSubTypes.length;

    return (
      <div className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label
              htmlFor="businessName"
              className="flex items-center text-foreground/90"
            >
              <Building2 className="w-4 h-4 ml-2 rtl:mr-2 text-muted-foreground" />
              {currentText.businessName}
            </Label>
            <Input
              id="businessName"
              name="businessName"
              value={formData.businessName}
              onChange={handleInputChange}
              placeholder={
                isArabic ? "شركة الأثاث الحديث" : "Modern Furniture Company"
              }
              required
              disabled={loading}
              className={`${formErrors.businessName ? "border-destructive focus-visible:ring-destructive" : ""} bg-card`}
            />
            {formErrors.businessName && (
              <p className="text-sm text-destructive flex items-center">
                <AlertCircle className="w-4 h-4 ml-1" />
                {formErrors.businessName}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="businessType"
              className="flex items-center text-foreground/90"
            >
              <Briefcase className="w-4 h-4 ml-2 rtl:mr-2 text-muted-foreground" />
              {currentText.businessType}
            </Label>
            <Select
              value={formData.businessType}
              onValueChange={(value) =>
                handleSelectChange("businessType", value)
              }
              disabled={loading}
            >
              <SelectTrigger
                className={`${formErrors.businessType ? "border-destructive focus:ring-destructive" : ""} bg-card`}
              >
                <SelectValue
                  placeholder={
                    isArabic ? "اختر نوع النشاط" : "Select business type"
                  }
                />
              </SelectTrigger>
              <SelectContent className="bg-card border-border max-h-60">
                {businessTypesWithSub.map((type) => (
                  <SelectItem
                    key={type.value}
                    value={type.value}
                    className="focus:bg-accent"
                  >
                    {type.label[language]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {formErrors.businessType && (
              <p className="text-sm text-destructive flex items-center">
                <AlertCircle className="w-4 h-4 ml-1" />
                {formErrors.businessType}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              {currentText.businessTip}
            </p>
          </div>

          {formData.businessType && hasSubTypes && (
            <>
              <Separator className="my-4 bg-border" />

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-foreground/90 flex items-center">
                    <Briefcase className="w-4 h-4 ml-2 rtl:mr-2 text-muted-foreground" />
                    {currentText.subBusinessTypes}
                    <span className="text-sm text-muted-foreground mr-2">
                      ({currentText.subBusinessTip})
                    </span>
                  </Label>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowSubTypes(!showSubTypes)}
                    className="text-primary hover:text-primary/80 hover:bg-primary/10"
                  >
                    {showSubTypes ? (
                      <>
                        <ChevronUp className="h-4 w-4 ml-1 rtl:mr-1" />
                        {currentText.hideSubTypes}
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-4 w-4 ml-1 rtl:mr-1" />
                        {currentText.showSubTypes}
                      </>
                    )}
                  </Button>
                </div>

                {showSubTypes && (
                  <div className="space-y-3 p-4 bg-accent/30 rounded-lg border border-border">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-foreground/80">
                        {currentText.selectSubTypes}
                      </span>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleSelectAllSubTypes}
                          disabled={allSelected || loading}
                          className="h-8 text-xs border-primary/30 hover:border-primary hover:bg-primary/10"
                        >
                          {currentText.selectAll}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleDeselectAllSubTypes}
                          disabled={
                            formData.subBusinessTypes.length === 0 || loading
                          }
                          className="h-8 text-xs border-destructive/30 hover:border-destructive hover:bg-destructive/10 text-destructive"
                        >
                          {currentText.deselectAll}
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {availableSubTypes.map((subType) => {
                        const isSelected = formData.subBusinessTypes.includes(
                          subType.value,
                        );
                        return (
                          <div
                            key={subType.value}
                            className={`flex items-center space-x-2 rtl:space-x-reverse p-2 rounded-md transition-colors ${
                              isSelected
                                ? "bg-primary/10 border border-primary/30"
                                : "hover:bg-accent/50"
                            }`}
                          >
                            <Checkbox
                              id={`subtype-${subType.value}`}
                              checked={isSelected}
                              onCheckedChange={() =>
                                handleSubTypeToggle(subType.value)
                              }
                              disabled={loading}
                              className={`${isSelected ? "border-primary bg-primary" : ""}`}
                            />
                            <Label
                              htmlFor={`subtype-${subType.value}`}
                              className={`cursor-pointer flex-1 ${
                                isSelected
                                  ? "text-primary font-medium"
                                  : "text-foreground/80"
                              }`}
                            >
                              {subType.label[language]}
                            </Label>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-4 pt-3 border-t border-border">
                      <p className="text-sm text-foreground/70 mb-2">
                        {currentText.subTypesSelected}:{" "}
                        <span className="font-medium text-primary">
                          {formData.subBusinessTypes.length} /{" "}
                          {availableSubTypes.length}
                        </span>
                      </p>
                    </div>
                  </div>
                )}

                {formData.subBusinessTypes.length > 0 && (
                  <div className="mt-3">
                    <div className="flex flex-wrap gap-2">
                      {formData.subBusinessTypes.map((typeValue) => {
                        const subType = availableSubTypes.find(
                          (sub) => sub.value === typeValue,
                        );
                        return (
                          <Badge
                            key={typeValue}
                            variant="secondary"
                            className="flex items-center gap-1 px-3 py-1 text-sm bg-accent text-foreground/80 border-border hover:bg-accent/80"
                          >
                            {subType ? subType.label[language] : typeValue}
                            <button
                              type="button"
                              onClick={() => removeSubBusiness(typeValue)}
                              className="text-destructive hover:text-destructive/80 mr-1 transition-colors"
                              disabled={loading}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {formData.businessType && !hasSubTypes && (
            <div className="mt-4 p-4 bg-accent/30 rounded-lg border border-border">
              <p className="text-sm text-muted-foreground text-center">
                {currentText.noSubTypes}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      default:
        return renderStep1();
    }
  };

  return (
    <div
      className={`min-h-screen bg-gradient-to-br from-primary-50 via-background to-brand-50 flex items-center justify-center p-4 ${isArabic ? "rtl" : "ltr"}`}
    >
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <Link
            to="/"
            className="inline-flex items-center space-x-2 rtl:space-x-reverse mb-6 hover:opacity-80 transition-opacity"
          >
            <div className="bg-gradient-to-r from-primary to-brand p-2 rounded-lg shadow-md shadow-primary/25">
              <Store className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gradient">
              {isArabic ? "منصة التجارة الذكية" : "Smart Commerce Platform"}
            </span>
          </Link>

          <h1 className="text-3xl font-bold text-foreground mb-2">
            {currentText.title}
          </h1>
          <p className="text-muted-foreground mb-6">
            {currentText.description}
          </p>

          {/* لغة الموقع */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
            className="flex items-center space-x-1 rtl:space-x-reverse mx-auto mb-4 text-muted-foreground hover:text-foreground hover:bg-accent"
          >
            <Globe className="h-4 w-4" />
            <span>{language === "ar" ? "English" : "العربية"}</span>
          </Button>
        </div>

        {/* البطاقة الرئيسية */}
        <Card className="card-shadow border-border bg-card">
          <CardHeader className="bg-gradient-to-r from-primary/10 via-brand/5 to-primary/10 border-b border-border">
            <CardTitle className="text-center text-xl text-foreground">
              {currentText.subtitle}
            </CardTitle>
            <CardDescription className="text-center text-muted-foreground">
              {currentStep === 1 && currentText.step1}
              {currentStep === 2 && currentText.step2}
              {currentStep === 3 && currentText.step3}
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-6">
            {/* مؤشر الخطوات */}
            {renderStepIndicator()}

            {/* النموذج */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleNext();
              }}
            >
              {renderCurrentStep()}

              {/* أزرار التنقل */}
              <div className="flex justify-between mt-8 pt-6 border-t border-border">
                <div>
                  {currentStep > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleBack}
                      disabled={loading}
                      className="flex items-center gap-2 border-muted-foreground/30 hover:border-foreground/50 hover:bg-accent transition-colors"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      {currentText.previous}
                    </Button>
                  )}
                </div>

                <div>
                  <Button
                    type="submit"
                    className="btn-gradient flex items-center gap-2 shadow-primary/25"
                    disabled={loading}
                  >
                    {currentStep === 3 ? (
                      loading ? (
                        <>
                          <Loader2 className="h-4 w-4 ml-2 rtl:mr-2 rtl:ml-0 animate-spin" />
                          {currentText.creating}
                        </>
                      ) : (
                        <>
                          {currentText.createAccount}
                          <ArrowRight className="h-4 w-4 ml-2 rtl:mr-2 rtl:ml-0" />
                        </>
                      )
                    ) : (
                      <>
                        {currentText.next}
                        <ArrowRight className="h-4 w-4 ml-2 rtl:mr-2 rtl:ml-0" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </form>

            {/* رابط تسجيل الدخول */}
            <div className="mt-8 pt-6 border-t border-border text-center">
              <p className="text-muted-foreground">
                {currentText.haveAccount}{" "}
                <Link
                  to="/login"
                  className="text-primary font-medium hover:underline hover:text-primary/80 transition-colors"
                >
                  {currentText.signIn}
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* معلومات إضافية */}
        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            {isArabic
              ? "بإنشائك لحساب، فإنك توافق على شروط الاستخدام وسياسة الخصوصية الخاصة بنا."
              : "By creating an account, you agree to our Terms of Use and Privacy Policy."}
          </p>
          <Link
            to="/"
            className="inline-block mt-4 text-sm text-primary hover:underline hover:text-primary/80 transition-colors"
          >
            {currentText.goHome}
          </Link>
        </div>
      </div>
    </div>
  );
}
