import React, { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  Loader2,
  MessageSquare,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react";
import { inquiryService } from "@/lib/src/services";
import type { Inquiry, InquiryStatus } from "@/lib/src/types";

interface InquiriesTabProps {
  storeId: string;
  merchantId: string;
}

const InquiriesTab: React.FC<InquiriesTabProps> = ({
  storeId,
  merchantId,
}) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [filteredInquiries, setFilteredInquiries] = useState<Inquiry[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [respondingStatus, setRespondingStatus] = useState(false);
  const [merchantResponse, setMerchantResponse] = useState("");

  // Load inquiries on mount
  useEffect(() => {
    loadInquiries();
  }, [storeId]);

  // Apply filters
  useEffect(() => {
    filterInquiries();
  }, [inquiries, searchTerm, statusFilter]);

  const loadInquiries = async () => {
    setLoading(true);
    try {
      const data = await inquiryService.getByStore(storeId);
      setInquiries(data);
    } catch (error) {
      console.error("❌ خطأ في تحميل الاستفسارات:", error);
      toast({
        title: "خطأ",
        description: "تعذر تحميل الاستفسارات",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterInquiries = () => {
    let filtered = inquiries;

    // Filter by search term
    if (searchTerm.trim()) {
      filtered = filtered.filter(
        (inquiry) =>
          inquiry.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          inquiry.customerEmail
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          inquiry.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
          inquiry.message.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter((inquiry) => inquiry.status === statusFilter);
    }

    setFilteredInquiries(filtered);
  };

  const handleViewInquiry = (inquiry: Inquiry) => {
    setSelectedInquiry(inquiry);
    setMerchantResponse(inquiry.merchantResponse || "");
  };

  const handleRespond = async () => {
    if (!selectedInquiry || !merchantResponse.trim()) {
      toast({
        title: "خطأ",
        description: "يرجى إدخال الرد",
        variant: "destructive",
      });
      return;
    }

    setRespondingStatus(true);
    try {
      await inquiryService.respond(storeId, selectedInquiry.id, {
        response: merchantResponse,
        respondedByMerchantId: merchantId,
      });

      toast({
        title: "تم الرد بنجاح",
        description: "تم إرسال الرد على الاستفسار",
      });

      // Update local state
      setInquiries((prev) =>
        prev.map((inquiry) =>
          inquiry.id === selectedInquiry.id
            ? {
                ...inquiry,
                merchantResponse,
                status: "in_progress" as InquiryStatus,
                updatedAt: new Date(),
              }
            : inquiry,
        ),
      );

      setSelectedInquiry(null);
      setMerchantResponse("");
      loadInquiries();
    } catch (error) {
      console.error("❌ خطأ في إرسال الرد:", error);
      toast({
        title: "خطأ في الإرسال",
        description: "تعذر إرسال الرد",
        variant: "destructive",
      });
    } finally {
      setRespondingStatus(false);
    }
  };

  const handleUpdateStatus = async (
    inquiryId: string,
    newStatus: InquiryStatus,
  ) => {
    try {
      await inquiryService.update(storeId, inquiryId, {
        status: newStatus,
      });

      setInquiries((prev) =>
        prev.map((inquiry) =>
          inquiry.id === inquiryId
            ? {
                ...inquiry,
                status: newStatus,
                updatedAt: new Date(),
                closedAt:
                  newStatus === "closed" || newStatus === "resolved"
                    ? new Date()
                    : inquiry.closedAt,
              }
            : inquiry,
        ),
      );

      toast({
        title: "تم التحديث",
        description: `تم تحديث حالة الاستفسار`,
      });
    } catch (error) {
      console.error("❌ خطأ في تحديث الحالة:", error);
      toast({
        title: "خطأ",
        description: "تعذر تحديث الحالة",
        variant: "destructive",
      });
    }
  };

  const handleDeleteInquiry = async (inquiryId: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا الاستفسار؟")) {
      return;
    }

    try {
      await inquiryService.delete(storeId, inquiryId);
      setInquiries((prev) => prev.filter((i) => i.id !== inquiryId));

      toast({
        title: "تم الحذف",
        description: "تم حذف الاستفسار بنجاح",
      });
    } catch (error) {
      console.error("❌ خطأ في الحذف:", error);
      toast({
        title: "خطأ",
        description: "تعذر حذف الاستفسار",
        variant: "destructive",
      });
    }
  };

  const getStatusIcon = (status: InquiryStatus) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4" />;
      case "in_progress":
        return <MessageSquare className="h-4 w-4" />;
      case "resolved":
        return <CheckCircle className="h-4 w-4" />;
      case "closed":
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getStatusLabel = (status: InquiryStatus) => {
    switch (status) {
      case "pending":
        return "قيد الانتظار";
      case "in_progress":
        return "قيد المعالجة";
      case "resolved":
        return "تم الحل";
      case "closed":
        return "مغلق";
      default:
        return "غير معروف";
    }
  };

  const getStatusBadgeColor = (status: InquiryStatus) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      case "resolved":
        return "bg-green-100 text-green-800";
      case "closed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "inquiry":
        return "استفسار";
      case "complaint":
        return "شكوى";
      case "suggestion":
        return "اقتراح";
      case "feedback":
        return "تقييم";
      default:
        return type;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle>الاستفسارات والشكاوى</CardTitle>
          <CardDescription>
            إدارة استفسارات وشكاوى العملاء والرد عليها
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="ابحث باسم العميل أو البريد أو الموضوع..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="pending">قيد الانتظار</SelectItem>
                <SelectItem value="in_progress">قيد المعالجة</SelectItem>
                <SelectItem value="resolved">تم الحل</SelectItem>
                <SelectItem value="closed">مغلق</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Inquiries Table */}
      <Card>
        <CardContent className="pt-6">
          {filteredInquiries.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {inquiries.length === 0
                  ? "لا توجد استفسارات بعد"
                  : "لا توجد نتائج للبحث"}
              </p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>النوع</TableHead>
                    <TableHead>العميل</TableHead>
                    <TableHead>الموضوع</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>التاريخ</TableHead>
                    <TableHead className="text-left">إجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInquiries.map((inquiry) => (
                    <TableRow key={inquiry.id}>
                      <TableCell>
                        <Badge variant="outline">
                          {getTypeLabel(inquiry.type)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{inquiry.customerName}</p>
                          <p className="text-xs text-muted-foreground">
                            {inquiry.customerEmail}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {inquiry.subject}
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusBadgeColor(inquiry.status)}>
                          {getStatusIcon(inquiry.status)}
                          <span className="ml-1">
                            {getStatusLabel(inquiry.status)}
                          </span>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(inquiry.createdAt).toLocaleDateString("ar-SA")}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewInquiry(inquiry)}
                          >
                            عرض
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Inquiry Details Dialog */}
      {selectedInquiry && (
        <Dialog
          open={!!selectedInquiry}
          onOpenChange={(open) => !open && setSelectedInquiry(null)}
        >
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>تفاصيل الاستفسار</DialogTitle>
              <DialogDescription>
                استفسار من {selectedInquiry.customerName}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Customer Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">الاسم</Label>
                  <p className="font-medium">{selectedInquiry.customerName}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">البريد الإلكتروني</Label>
                  <p className="font-medium">{selectedInquiry.customerEmail}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">الهاتف</Label>
                  <p className="font-medium">
                    {selectedInquiry.customerPhone || "غير متوفر"}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">النوع</Label>
                  <p className="font-medium">
                    {getTypeLabel(selectedInquiry.type)}
                  </p>
                </div>
              </div>

              <Separator />

              {/* Inquiry Details */}
              <div className="space-y-4">
                <div>
                  <Label className="text-muted-foreground">الموضوع</Label>
                  <p className="font-medium">{selectedInquiry.subject}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">الرسالة</Label>
                  <p className="whitespace-pre-wrap bg-gray-50 p-3 rounded-md text-sm">
                    {selectedInquiry.message}
                  </p>
                </div>
              </div>

              <Separator />

              {/* Status and Response Section */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="status">الحالة</Label>
                    <Select
                      value={selectedInquiry.status}
                      onValueChange={(value) =>
                        handleUpdateStatus(selectedInquiry.id, value as InquiryStatus)
                      }
                    >
                      <SelectTrigger id="status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">قيد الانتظار</SelectItem>
                        <SelectItem value="in_progress">قيد المعالجة</SelectItem>
                        <SelectItem value="resolved">تم الحل</SelectItem>
                        <SelectItem value="closed">مغلق</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">التاريخ</Label>
                    <p className="font-medium pt-2">
                      {new Date(selectedInquiry.createdAt).toLocaleString(
                        "ar-SA",
                      )}
                    </p>
                  </div>
                </div>

                {selectedInquiry.merchantResponse && (
                  <div>
                    <Label className="text-muted-foreground">الرد السابق</Label>
                    <p className="whitespace-pre-wrap bg-blue-50 p-3 rounded-md text-sm border border-blue-200">
                      {selectedInquiry.merchantResponse}
                    </p>
                  </div>
                )}

                <div>
                  <Label htmlFor="merchant-response">الرد من التاجر</Label>
                  <Textarea
                    id="merchant-response"
                    value={merchantResponse}
                    onChange={(e) => setMerchantResponse(e.target.value)}
                    placeholder="أدخل ردك على الاستفسار..."
                    rows={4}
                    disabled={respondingStatus}
                    className="resize-none"
                  />
                </div>
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => setSelectedInquiry(null)}
                disabled={respondingStatus}
              >
                إغلاق
              </Button>
              <Button
                onClick={handleRespond}
                disabled={respondingStatus || !merchantResponse.trim()}
              >
                {respondingStatus ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    جاري الإرسال...
                  </>
                ) : (
                  "إرسال الرد"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default InquiriesTab;
