import React, { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { inquiryService } from "@/lib/src/services";
import type { InquiryType } from "@/lib/src/types";

interface InquiryFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  storeId: string;
  merchantId: string;
  customerId?: string;
  storeColors?: {
    primary: string;
    secondary: string;
  };
}

export default function InquiryForm({
  open,
  onOpenChange,
  storeId,
  merchantId,
  customerId,
  storeColors = { primary: "#FF6B35", secondary: "#4A90E2" },
}: InquiryFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    inquiryType: "inquiry" as InquiryType,
    subject: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleTypeChange = (value: InquiryType) => {
    setFormData((prev) => ({
      ...prev,
      inquiryType: value,
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.customerName.trim()) {
      toast({
        title: "خطأ",
        description: "يرجى إدخال اسمك",
        variant: "destructive",
      });
      return false;
    }

    if (!formData.customerEmail.trim()) {
      toast({
        title: "خطأ",
        description: "يرجى إدخال بريدك الإلكتروني",
        variant: "destructive",
      });
      return false;
    }

    // التحقق من صيغة البريد الإلكتروني
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.customerEmail)) {
      toast({
        title: "خطأ",
        description: "يرجى إدخال بريد إلكتروني صحيح",
        variant: "destructive",
      });
      return false;
    }

    if (!formData.subject.trim()) {
      toast({
        title: "خطأ",
        description: "يرجى إدخال موضوع الاستفسار",
        variant: "destructive",
      });
      return false;
    }

    if (!formData.message.trim()) {
      toast({
        title: "خطأ",
        description: "يرجى إدخال رسالتك",
        variant: "destructive",
      });
      return false;
    }

    if (formData.message.length < 10) {
      toast({
        title: "خطأ",
        description: "يجب أن تحتوي الرسالة على 10 أحرف على الأقل",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await inquiryService.create({
        merchantId,
        storeId,
        customerId,
        customerEmail: formData.customerEmail,
        customerName: formData.customerName,
        customerPhone: formData.customerPhone || undefined,
        type: formData.inquiryType,
        subject: formData.subject,
        message: formData.message,
        priority: "medium",
      });

      toast({
        title: "تم الإرسال بنجاح",
        description:
          "شكراً لك! سيتم الرد على استفسارك في أقرب وقت ممكن",
      });

      // إعادة تعيين النموذج
      setFormData({
        customerName: "",
        customerEmail: "",
        customerPhone: "",
        inquiryType: "inquiry",
        subject: "",
        message: "",
      });

      onOpenChange(false);
    } catch (error) {
      console.error("❌ خطأ في إرسال الاستفسار:", error);
      toast({
        title: "خطأ في الإرسال",
        description: "تعذر إرسال الاستفسار. يرجى محاولة مرة أخرى",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>استفسار أو شكوى</DialogTitle>
          <DialogDescription>
            شارك معنا استفسارك أو شكواك أو اقتراحك. سيتم الرد عليك في أقرب وقت
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="customer-name">الاسم *</Label>
              <Input
                id="customer-name"
                name="customerName"
                value={formData.customerName}
                onChange={handleChange}
                placeholder="أدخل اسمك الكامل"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="customer-email">البريد الإلكتروني *</Label>
              <Input
                id="customer-email"
                name="customerEmail"
                type="email"
                value={formData.customerEmail}
                onChange={handleChange}
                placeholder="أدخل بريدك الإلكتروني"
                disabled={loading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="customer-phone">رقم الهاتف</Label>
            <Input
              id="customer-phone"
              name="customerPhone"
              value={formData.customerPhone}
              onChange={handleChange}
              placeholder="أدخل رقم هاتفك (اختياري)"
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="inquiry-type">نوع الاستفسار *</Label>
            <Select
              value={formData.inquiryType}
              onValueChange={handleTypeChange}
              disabled={loading}
            >
              <SelectTrigger id="inquiry-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="inquiry">استفسار عام</SelectItem>
                <SelectItem value="complaint">شكوى</SelectItem>
                <SelectItem value="suggestion">اقتراح</SelectItem>
                <SelectItem value="feedback">تقييم</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">الموضوع *</Label>
            <Input
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              placeholder="أدخل موضوع استفسارك"
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">الرسالة *</Label>
            <Textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="أخبرنا بتفاصيل أكثر عن استفسارك..."
              rows={5}
              disabled={loading}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground">
              {formData.message.length}/1000 أحرف
            </p>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              disabled={loading}
              style={{ backgroundColor: storeColors.primary, color: "white" }}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  جاري الإرسال...
                </>
              ) : (
                "إرسال"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
