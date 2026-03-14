// 📁 ملف: /src/pages/admin/AdminStoreApprovals.tsx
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
import { Badge } from "@/components/ui/badge";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Eye,
  Clock,
  AlertCircle,
  Building,
  Store,
  User,
  FileText,
  MoreVertical,
  Calendar,
  Phone,
  Mail,
  MapPin,
  Download,
  Shield,
  RefreshCw,
  FileCheck,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { adminService } from "@/lib/src/services/admin/admin.service";
import { StoreApplication } from "@/lib/src/types/store.types";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

const AdminStoreApprovals: React.FC = () => {
  const { toast } = useToast();
  const [applications, setApplications] = useState<StoreApplication[]>([]);
  const [filteredApplications, setFilteredApplications] = useState<
    StoreApplication[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedApplication, setSelectedApplication] =
    useState<StoreApplication | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [reviewNotes, setReviewNotes] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [verificationNotes, setVerificationNotes] = useState("");
  const [showVerificationSection, setShowVerificationSection] = useState(false);

  // تحميل طلبات المتاجر
  useEffect(() => {
    fetchApplications();
  }, []);

  // تصفية الطلبات
  useEffect(() => {
    let filtered = applications;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (app) =>
          app.storeConfig?.storeName?.toLowerCase().includes(query) ||
          app.merchantData?.businessName?.toLowerCase().includes(query) ||
          app.merchantData?.email?.toLowerCase().includes(query) ||
          app.merchantData?.phone?.includes(query) ||
          app.verificationData?.nationalId?.includes(query),
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((app) => app.status === statusFilter);
    }

    setFilteredApplications(filtered);
  }, [applications, searchQuery, statusFilter]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const data = await adminService.getStoreApplications();
      setApplications(data);
      setFilteredApplications(data);
    } catch (error) {
      console.error("❌ خطأ في تحميل الطلبات:", error);
      toast({
        title: "خطأ في التحميل",
        description: "تعذر تحميل طلبات المتاجر",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (application: StoreApplication) => {
    setSelectedApplication(application);
    setViewDialogOpen(true);
  };

  const handleOpenReview = (
    application: StoreApplication,
    action: "approve" | "reject",
  ) => {
    setSelectedApplication(application);
    setRejectionReason("");
    setReviewNotes("");
    setVerificationNotes("");
    setReviewDialogOpen(true);
  };

  const handleApproveApplication = async () => {
    if (!selectedApplication) return;

    setReviewLoading(true);
    try {
      // التحقق من توثيق المستندات أولاً
      if (
        selectedApplication.verificationData?.verificationStatus !== "verified"
      ) {
        toast({
          title: "تحذير",
          description: "يجب التحقق من المستندات أولاً قبل الموافقة",
          variant: "destructive",
        });
        setReviewLoading(false);
        return;
      }

      await adminService.approveStoreApplication(
        selectedApplication.id,
        reviewNotes || "تمت الموافقة على الطلب",
      );

      toast({
        title: "تمت الموافقة بنجاح",
        description: "تمت الموافقة على طلب المتجر وتفعيله",
      });

      await fetchApplications();
      setReviewDialogOpen(false);
      setViewDialogOpen(false);
    } catch (error: any) {
      console.error("❌ خطأ في الموافقة:", error);
      toast({
        title: "خطأ في الموافقة",
        description: error.message || "تعذر الموافقة على الطلب",
        variant: "destructive",
      });
    } finally {
      setReviewLoading(false);
    }
  };

  const handleRejectApplication = async () => {
    if (!selectedApplication || !rejectionReason.trim()) {
      toast({
        title: "سبب الرفض مطلوب",
        description: "يرجى إدخال سبب رفض الطلب",
        variant: "destructive",
      });
      return;
    }

    setReviewLoading(true);
    try {
      await adminService.rejectStoreApplication(
        selectedApplication.id,
        rejectionReason,
      );

      toast({
        title: "تم رفض الطلب",
        description: "تم رفض طلب المتجر",
      });

      await fetchApplications();
      setReviewDialogOpen(false);
      setViewDialogOpen(false);
      setRejectionReason("");
    } catch (error: any) {
      console.error("❌ خطأ في الرفض:", error);
      toast({
        title: "خطأ في الرفض",
        description: error.message || "تعذر رفض الطلب",
        variant: "destructive",
      });
    } finally {
      setReviewLoading(false);
    }
  };

  const handleVerifyDocuments = async (verified: boolean) => {
    if (!selectedApplication) return;

    try {
      await adminService.verifyMerchantDocuments(selectedApplication.id, {
        verified,
        notes: verificationNotes,
        verifiedBy: "admin",
      });

      toast({
        title: verified ? "تم التحقق من المستندات" : "تم رفض المستندات",
        description: verified ? "المستندات معتمدة" : "المستندات مرفوضة",
      });

      await fetchApplications();
      setVerificationNotes("");
    } catch (error) {
      console.error("❌ خطأ في التحقق:", error);
      toast({
        title: "خطأ في التحقق",
        description: "تعذر تحديث حالة المستندات",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "approved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "in_review":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4" />;
      case "approved":
        return <CheckCircle className="h-4 w-4" />;
      case "rejected":
        return <XCircle className="h-4 w-4" />;
      case "in_review":
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "قيد المراجعة";
      case "approved":
        return "تمت الموافقة";
      case "rejected":
        return "مرفوض";
      case "in_review":
        return "قيد المراجعة النهائية";
      default:
        return status;
    }
  };

  const getVerificationStatus = (application: StoreApplication) => {
    if (!application.verificationData)
      return {
        text: "غير مطلوب",
        color: "bg-gray-100 text-gray-800",
        icon: <FileCheck className="h-4 w-4" />,
      };

    switch (application.verificationData.verificationStatus) {
      case "verified":
        return {
          text: "تم التحقق",
          color: "bg-green-100 text-green-800",
          icon: <CheckCircle className="h-4 w-4" />,
        };
      case "rejected":
        return {
          text: "مرفوض",
          color: "bg-red-100 text-red-800",
          icon: <XCircle className="h-4 w-4" />,
        };
      default:
        return {
          text: "قيد التحقق",
          color: "bg-yellow-100 text-yellow-800",
          icon: <Clock className="h-4 w-4" />,
        };
    }
  };

  // دالة لتحويل Timestamp إلى Date
  const convertToDate = (timestamp: any): Date => {
    if (!timestamp) return new Date();

    if (timestamp instanceof Date) {
      return timestamp;
    }

    if (timestamp && typeof timestamp.toDate === "function") {
      return timestamp.toDate();
    }

    if (timestamp?.seconds) {
      return new Date(timestamp.seconds * 1000);
    }

    return new Date();
  };

  const formatDate = (date: any): string => {
    if (!date) return "غير محدد";
    try {
      const dateObj = convertToDate(date);
      return format(dateObj, "dd/MM/yyyy - HH:mm", { locale: ar });
    } catch {
      return "تاريخ غير صالح";
    }
  };

  const pendingCount = applications.filter(
    (app) => app.status === "pending",
  ).length;
  const approvedCount = applications.filter(
    (app) => app.status === "approved",
  ).length;
  const rejectedCount = applications.filter(
    (app) => app.status === "rejected",
  ).length;
  const totalCount = applications.length;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* العنوان والإحصائيات */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                إدارة طلبات المتاجر
              </h1>
              <p className="text-gray-600 mt-2">
                مراجعة وتفعيل طلبات إنشاء المتاجر الجديدة
              </p>
            </div>
            <Button
              variant="outline"
              onClick={fetchApplications}
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              تحديث
            </Button>
          </div>

          {/* بطاقات الإحصائيات */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">إجمالي الطلبات</p>
                    <p className="text-2xl font-bold">{totalCount}</p>
                  </div>
                  <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <FileText className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">قيد المراجعة</p>
                    <p className="text-2xl font-bold">{pendingCount}</p>
                  </div>
                  <div className="h-12 w-12 bg-yellow-100 rounded-full flex items-center justify-center">
                    <Clock className="h-6 w-6 text-yellow-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">مقبولة</p>
                    <p className="text-2xl font-bold">{approvedCount}</p>
                  </div>
                  <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">مرفوضة</p>
                    <p className="text-2xl font-bold">{rejectedCount}</p>
                  </div>
                  <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
                    <XCircle className="h-6 w-6 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* البحث والتصفية */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="ابحث باسم المتجر، التاجر، البريد، الهاتف..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pr-10"
                  />
                </div>
              </div>

              <div className="w-full md:w-auto">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full md:w-auto">
                      <Filter className="h-4 w-4 ml-2" />
                      تصفية حسب الحالة
                      {statusFilter !== "all" && (
                        <Badge variant="secondary" className="mr-2">
                          {getStatusText(statusFilter)}
                        </Badge>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>تصفية الحالة</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setStatusFilter("all")}>
                      جميع الطلبات ({totalCount})
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setStatusFilter("pending")}
                    >
                      <Clock className="h-4 w-4 ml-2 text-yellow-600" />
                      قيد المراجعة ({pendingCount})
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setStatusFilter("approved")}
                    >
                      <CheckCircle className="h-4 w-4 ml-2 text-green-600" />
                      مقبولة ({approvedCount})
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setStatusFilter("rejected")}
                    >
                      <XCircle className="h-4 w-4 ml-2 text-red-600" />
                      مرفوضة ({rejectedCount})
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* تبويبات وعرض الجدول */}
        <Tabs defaultValue="all" className="mb-6">
          <TabsList className="grid w-full md:w-auto grid-cols-4">
            <TabsTrigger value="all" onClick={() => setStatusFilter("all")}>
              الكل ({totalCount})
            </TabsTrigger>
            <TabsTrigger
              value="pending"
              onClick={() => setStatusFilter("pending")}
            >
              قيد المراجعة ({pendingCount})
            </TabsTrigger>
            <TabsTrigger
              value="approved"
              onClick={() => setStatusFilter("approved")}
            >
              مقبولة ({approvedCount})
            </TabsTrigger>
            <TabsTrigger
              value="rejected"
              onClick={() => setStatusFilter("rejected")}
            >
              مرفوضة ({rejectedCount})
            </TabsTrigger>
          </TabsList>

          <TabsContent value={statusFilter || "all"}>
            <Card>
              <CardHeader>
                <CardTitle>طلبات المتاجر</CardTitle>
                <CardDescription>
                  {filteredApplications.length} طلباً
                  {statusFilter !== "all" &&
                    ` (${getStatusText(statusFilter)})`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">جاري تحميل الطلبات...</p>
                  </div>
                ) : filteredApplications.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900">
                      لا توجد طلبات
                    </h3>
                    <p className="text-gray-600 mt-2">
                      {searchQuery
                        ? "لم يتم العثور على نتائج للبحث"
                        : "لا توجد طلبات متاحة"}
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>المتجر / المنشأة</TableHead>
                          <TableHead>التاجر</TableHead>
                          <TableHead>حالة التوثيق</TableHead>
                          <TableHead>حالة الطلب</TableHead>
                          <TableHead>تاريخ الطلب</TableHead>
                          <TableHead className="text-left">الإجراءات</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredApplications.map((application) => {
                          const verification =
                            getVerificationStatus(application);
                          return (
                            <TableRow key={application.id}>
                              <TableCell>
                                <div>
                                  <p className="font-semibold">
                                    {application.storeConfig?.storeName}
                                  </p>
                                  <p className="text-sm text-gray-600">
                                    {application.merchantData?.businessName}
                                  </p>
                                  <div className="flex items-center gap-1 mt-1">
                                    {application.verificationData
                                      ?.nationalId && (
                                      <Badge
                                        variant="outline"
                                        className="text-xs"
                                      >
                                        {
                                          application.verificationData
                                            .nationalId
                                        }
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div>
                                  <p className="font-medium">
                                    {application.merchantData?.firstName}{" "}
                                    {application.merchantData?.lastName}
                                  </p>
                                  <div className="flex items-center gap-1 mt-1 text-sm text-gray-600">
                                    <Building className="h-3 w-3" />
                                    <span>
                                      {application.merchantData?.businessType}
                                    </span>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  className={`${verification.color} flex items-center gap-1 w-fit`}
                                >
                                  {verification.icon}
                                  {verification.text}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  className={`${getStatusColor(application.status)} flex items-center gap-1 w-fit`}
                                >
                                  {getStatusIcon(application.status)}
                                  {getStatusText(application.status)}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Calendar className="h-4 w-4 text-gray-400" />
                                  <span className="text-sm">
                                    {formatDate(application.submittedAt)}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                      handleViewDetails(application)
                                    }
                                    className="flex items-center gap-1"
                                  >
                                    <Eye className="h-4 w-4" />
                                    التفاصيل
                                  </Button>

                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button size="sm" variant="ghost">
                                        <MoreVertical className="h-4 w-4" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                      <DropdownMenuLabel>
                                        الإجراءات
                                      </DropdownMenuLabel>
                                      <DropdownMenuSeparator />

                                      <DropdownMenuItem
                                        onClick={() =>
                                          handleViewDetails(application)
                                        }
                                      >
                                        <Eye className="h-4 w-4 ml-2" />
                                        عرض التفاصيل
                                      </DropdownMenuItem>

                                      {application.status === "pending" && (
                                        <>
                                          <DropdownMenuItem
                                            onClick={() =>
                                              handleOpenReview(
                                                application,
                                                "approve",
                                              )
                                            }
                                          >
                                            <CheckCircle className="h-4 w-4 ml-2 text-green-600" />
                                            الموافقة على الطلب
                                          </DropdownMenuItem>
                                          <DropdownMenuItem
                                            onClick={() =>
                                              handleOpenReview(
                                                application,
                                                "reject",
                                              )
                                            }
                                          >
                                            <XCircle className="h-4 w-4 ml-2 text-red-600" />
                                            رفض الطلب
                                          </DropdownMenuItem>
                                        </>
                                      )}

                                      <DropdownMenuItem>
                                        <Download className="h-4 w-4 ml-2" />
                                        تحميل المستندات
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* نافذة عرض التفاصيل */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedApplication && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Store className="h-5 w-5" />
                  تفاصيل طلب المتجر
                </DialogTitle>
                <DialogDescription>
                  طلب: {selectedApplication.storeConfig?.storeName}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                {/* حالة الطلب */}
                <div
                  className={`p-4 rounded-lg ${getStatusColor(selectedApplication.status)}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(selectedApplication.status)}
                      <div>
                        <h3 className="font-bold">
                          حالة الطلب:{" "}
                          {getStatusText(selectedApplication.status)}
                        </h3>
                        <p className="text-sm">
                          تاريخ الطلب:{" "}
                          {formatDate(selectedApplication.submittedAt)}
                        </p>
                        {selectedApplication.reviewedBy && (
                          <p className="text-sm">
                            تمت المراجعة بواسطة:{" "}
                            {selectedApplication.reviewedBy}
                          </p>
                        )}
                      </div>
                    </div>
                    {selectedApplication.status === "pending" && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() =>
                            handleOpenReview(selectedApplication, "approve")
                          }
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="h-4 w-4 ml-2" />
                          الموافقة
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() =>
                            handleOpenReview(selectedApplication, "reject")
                          }
                        >
                          <XCircle className="h-4 w-4 ml-2" />
                          الرفض
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {/* معلومات التاجر */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      معلومات التاجر
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-semibold mb-2">البيانات الشخصية</h4>
                        <div className="space-y-2">
                          <p>
                            <span className="font-medium">الاسم:</span>{" "}
                            {selectedApplication.merchantData?.firstName}{" "}
                            {selectedApplication.merchantData?.lastName}
                          </p>
                          <p>
                            <span className="font-medium">
                              البريد الإلكتروني:
                            </span>{" "}
                            {selectedApplication.merchantData?.email}
                          </p>
                          <p>
                            <span className="font-medium">الهاتف:</span>{" "}
                            {selectedApplication.merchantData?.phone}
                          </p>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            <span>
                              {selectedApplication.merchantData?.city} -{" "}
                              {selectedApplication.merchantData?.address}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2">
                          البيانات التجارية
                        </h4>
                        <div className="space-y-2">
                          <p>
                            <span className="font-medium">اسم المنشأة:</span>{" "}
                            {selectedApplication.merchantData?.businessName}
                          </p>
                          <p>
                            <span className="font-medium">نوع النشاط:</span>{" "}
                            {selectedApplication.merchantData?.businessType}
                          </p>
                          {selectedApplication.merchantData?.subBusinessTypes &&
                            selectedApplication.merchantData.subBusinessTypes
                              .length > 0 && (
                              <div>
                                <p className="font-medium mb-1">
                                  الأنشطة الفرعية:
                                </p>
                                <div className="flex flex-wrap gap-1">
                                  {selectedApplication.merchantData.subBusinessTypes.map(
                                    (type, idx) => (
                                      <Badge key={idx} variant="secondary">
                                        {type}
                                      </Badge>
                                    ),
                                  )}
                                </div>
                              </div>
                            )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* معلومات المتجر */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Store className="h-5 w-5" />
                      معلومات المتجر
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p>
                          <span className="font-medium">اسم المتجر:</span>{" "}
                          {selectedApplication.storeConfig?.storeName}
                        </p>
                        <p>
                          <span className="font-medium">الرابط الفرعي:</span>{" "}
                          {
                            selectedApplication.storeConfig?.customization
                              ?.subdomain
                          }
                          .yourplatform.com
                        </p>
                        {selectedApplication.storeConfig?.customization
                          ?.customDomain && (
                          <p>
                            <span className="font-medium">النطاق المخصص:</span>{" "}
                            {
                              selectedApplication.storeConfig.customization
                                .customDomain
                            }
                          </p>
                        )}
                      </div>
                      <div>
                        <p className="font-medium mb-2">وصف المتجر:</p>
                        <p className="text-gray-600 bg-gray-50 p-3 rounded">
                          {selectedApplication.storeConfig?.customization
                            ?.storeDescription || "لا يوجد وصف"}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* بيانات التوثيق */}
                {selectedApplication.verificationData && (
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                          <Shield className="h-5 w-5" />
                          بيانات التوثيق
                          <Badge
                            className={`${getVerificationStatus(selectedApplication).color} ml-2`}
                          >
                            {getVerificationStatus(selectedApplication).text}
                          </Badge>
                        </CardTitle>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setShowVerificationSection(!showVerificationSection)
                          }
                        >
                          {showVerificationSection ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </CardHeader>

                    {showVerificationSection && (
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-4">
                            <div>
                              <p>
                                <span className="font-medium">
                                  الرقم الوطني:
                                </span>{" "}
                                {
                                  selectedApplication.verificationData
                                    .nationalId
                                }
                              </p>
                              <p>
                                <span className="font-medium">
                                  رقم السجل التجاري:
                                </span>{" "}
                                {
                                  selectedApplication.verificationData
                                    .commercialRegisterNumber
                                }
                              </p>
                            </div>

                            <div className="space-y-2">
                              <p className="font-medium">صور الهوية:</p>
                              <div className="flex gap-4">
                                {selectedApplication.verificationData
                                  .nationalIdFront ? (
                                  <div>
                                    <p className="text-sm text-gray-500 mb-2">
                                      الأمامية
                                    </p>
                                    <img
                                      src={
                                        selectedApplication.verificationData
                                          .nationalIdFront
                                      }
                                      alt="الهوية الأمامية"
                                      className="h-32 w-48 object-cover rounded border"
                                    />
                                  </div>
                                ) : (
                                  <div className="h-32 w-48 border-2 border-dashed border-gray-300 rounded flex items-center justify-center">
                                    <FileText className="h-8 w-8 text-gray-400" />
                                  </div>
                                )}
                                {selectedApplication.verificationData
                                  .nationalIdBack ? (
                                  <div>
                                    <p className="text-sm text-gray-500 mb-2">
                                      الخلفية
                                    </p>
                                    <img
                                      src={
                                        selectedApplication.verificationData
                                          .nationalIdBack
                                      }
                                      alt="الهوية الخلفية"
                                      className="h-32 w-48 object-cover rounded border"
                                    />
                                  </div>
                                ) : (
                                  <div className="h-32 w-48 border-2 border-dashed border-gray-300 rounded flex items-center justify-center">
                                    <FileText className="h-8 w-8 text-gray-400" />
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          <div>
                            <div className="space-y-4">
                              <div>
                                <p className="font-medium mb-2">
                                  السجل التجاري:
                                </p>
                                {selectedApplication.verificationData
                                  .commercialRegisterFile ? (
                                  <div className="border rounded p-4">
                                    <FileText className="h-12 w-12 text-green-500 mx-auto mb-2" />
                                    <p className="text-center text-sm text-green-600">
                                      تم رفع ملف السجل التجاري
                                    </p>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="w-full mt-2"
                                    >
                                      <Download className="h-4 w-4 ml-2" />
                                      تحميل الملف
                                    </Button>
                                  </div>
                                ) : (
                                  <div className="border-2 border-dashed border-gray-300 rounded p-8 text-center">
                                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                                    <p className="text-gray-500">
                                      لم يتم رفع ملف السجل التجاري
                                    </p>
                                  </div>
                                )}
                              </div>

                              {/* أزرار التحقق */}
                              <div className="space-y-2">
                                <Label htmlFor="verificationNotes">
                                  ملاحظات التحقق
                                </Label>
                                <Textarea
                                  id="verificationNotes"
                                  value={verificationNotes}
                                  onChange={(e) =>
                                    setVerificationNotes(e.target.value)
                                  }
                                  placeholder="أدخل ملاحظات التحقق..."
                                  rows={2}
                                />
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    variant="default"
                                    onClick={() => handleVerifyDocuments(true)}
                                    className="bg-green-600 hover:bg-green-700"
                                    disabled={
                                      !selectedApplication.verificationData
                                        ?.nationalId
                                    }
                                  >
                                    <CheckCircle className="h-4 w-4 ml-2" />
                                    التحقق من المستندات
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleVerifyDocuments(false)}
                                    disabled={
                                      !selectedApplication.verificationData
                                        ?.nationalId
                                    }
                                  >
                                    <XCircle className="h-4 w-4 ml-2" />
                                    رفض المستندات
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    )}
                  </Card>
                )}

                {/* ملاحظات المراجعة */}
                {selectedApplication.notes && (
                  <Card>
                    <CardHeader>
                      <CardTitle>ملاحظات المراجعة</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-gray-50 p-4 rounded">
                        <p>{selectedApplication.notes}</p>
                        {selectedApplication.reviewedBy && (
                          <p className="text-sm text-gray-500 mt-2">
                            تمت المراجعة بواسطة:{" "}
                            {selectedApplication.reviewedBy}
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              <DialogFooter className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setViewDialogOpen(false)}
                >
                  إغلاق
                </Button>
                {selectedApplication.status === "pending" && (
                  <>
                    <Button
                      variant="destructive"
                      onClick={() =>
                        handleOpenReview(selectedApplication, "reject")
                      }
                    >
                      رفض الطلب
                    </Button>
                    <Button
                      onClick={() =>
                        handleOpenReview(selectedApplication, "approve")
                      }
                      className="bg-green-600 hover:bg-green-700"
                    >
                      الموافقة على الطلب
                    </Button>
                  </>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* نافذة المراجعة */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedApplication?.storeConfig?.storeName}
            </DialogTitle>
            <DialogDescription>
              {selectedApplication &&
                `طلب من: ${selectedApplication.merchantData?.firstName} ${selectedApplication.merchantData?.lastName}`}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="reviewNotes" className="mb-2 block">
                ملاحظات المراجعة (اختياري)
              </Label>
              <Textarea
                id="reviewNotes"
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="أضف أي ملاحظات إضافية..."
                rows={3}
              />
            </div>

            {/* حقل سبب الرفض */}
            <div className={`${selectedApplication ? "block" : "hidden"}`}>
              <Label htmlFor="rejectionReason" className="mb-2 block">
                سبب الرفض *
              </Label>
              <Textarea
                id="rejectionReason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="أدخل سبب رفض الطلب..."
                rows={3}
                required
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReviewDialogOpen(false)}
              disabled={reviewLoading}
            >
              إلغاء
            </Button>

            {rejectionReason.trim() ? (
              <Button
                variant="destructive"
                onClick={handleRejectApplication}
                disabled={reviewLoading || !rejectionReason.trim()}
              >
                {reviewLoading ? "جاري الرفض..." : "تأكيد الرفض"}
              </Button>
            ) : (
              <Button
                onClick={handleApproveApplication}
                className="bg-green-600 hover:bg-green-700"
                disabled={reviewLoading}
              >
                {reviewLoading ? "جاري الموافقة..." : "تأكيد الموافقة"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminStoreApprovals;
