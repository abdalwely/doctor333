import React, { useState, useEffect } from "react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Loader2,
  Search,
  UserPlus,
  Mail,
  Phone,
  Calendar,
  ShoppingBag,
  DollarSign,
  Filter,
  Download,
  Settings,
  Eye,
  MoreHorizontal,
  Lock,
  Bell,
  Eye as EyeIcon,
  EyeOff,
  CheckCircle,
  XCircle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { customerService, orderService } from "@/lib/src";
import { StoreCustomer } from "@/lib/src";
import { getCurrentStoreId } from "@/lib/src/firebase/firebase";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface CustomersTabProps {
  customers?: StoreCustomer[];
  subActiveTab?: string;
  setSubActiveTab?: (tabId: string) => void;
  navigate?: any;
}

interface CustomerSettings {
  storeId: string;
  allowNewRegistrations: boolean;
  enableCustomerNotifications: boolean;
  enableOrderNotifications: boolean;
  enablePromotionalEmails: boolean;
  privacyMode: boolean;
  requirePhoneVerification: boolean;
  autoBlockSuspiciousActivity: boolean;
  dataRetentionDays: number;
}

const defaultCustomerSettings: CustomerSettings = {
  storeId: "",
  allowNewRegistrations: true,
  enableCustomerNotifications: true,
  enableOrderNotifications: true,
  enablePromotionalEmails: true,
  privacyMode: false,
  requirePhoneVerification: false,
  autoBlockSuspiciousActivity: true,
  dataRetentionDays: 365,
};

const CustomersTab: React.FC<CustomersTabProps> = ({
  customers: propCustomers,
  subActiveTab = "view",
  setSubActiveTab = () => {},
}) => {
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState<StoreCustomer[]>(
    propCustomers || [],
  );
  const [filteredCustomers, setFilteredCustomers] = useState<StoreCustomer[]>(
    [],
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomer, setSelectedCustomer] =
    useState<StoreCustomer | null>(null);
  const [storeId, setStoreId] = useState<string | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  // Customer settings state
  const [customerSettings, setCustomerSettings] = useState<CustomerSettings>(
    defaultCustomerSettings,
  );

  // حالة إضافة عميل جديد
  const [newCustomer, setNewCustomer] = useState({
    email: "",
    firstName: "",
    lastName: "",
    phone: "",
    notes: "",
  });
  const [addingCustomer, setAddingCustomer] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  // تحميل العملاء
  useEffect(() => {
    const loadCustomers = async () => {
      try {
        setLoading(true);

        // الحصول على storeId الحالي
        const currentStoreId = await getCurrentStoreId();
        setStoreId(currentStoreId);
        setCustomerSettings((prev) => ({
          ...prev,
          storeId: currentStoreId || "",
        }));

        if (!currentStoreId) {
          toast({
            title: "لم يتم تحديد متجر",
            description: "يجب تحديد متجر أولاً",
            variant: "destructive",
          });
          return;
        }

        // إذا لم نحصل على عملاء من الـ props، جلبها من الخادم
        if (!propCustomers || propCustomers.length === 0) {
          const storeCustomers =
            await customerService.getByStore(currentStoreId);
          setCustomers(storeCustomers);
          setFilteredCustomers(storeCustomers);
        } else {
          setFilteredCustomers(propCustomers);
        }

        // تحميل إعدادات العملاء من Firestore
        try {
          const settingsDoc = await (
            await import("firebase/firestore")
          ).getDoc(doc(db, "stores", currentStoreId, "settings", "customers"));
          if (settingsDoc.exists()) {
            setCustomerSettings((prev) => ({
              ...prev,
              ...settingsDoc.data(),
            }));
          }
        } catch (settingsError) {
          console.warn("⚠️ لم يتم تحميل إعدادات العملاء:", settingsError);
        }
      } catch (error) {
        console.error("❌ خطأ في تحميل العملاء:", error);
        toast({
          title: "خطأ في تحميل العملاء",
          description: "تعذر تحميل قائمة العملاء",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadCustomers();
  }, [toast, propCustomers]);

  // البحث والعملاء
  useEffect(() => {
    const customerList = propCustomers || customers;

    if (!searchTerm.trim()) {
      setFilteredCustomers(customerList);
      return;
    }

    const filtered = customerList.filter(
      (customer) =>
        customer.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.phone?.toLowerCase().includes(searchTerm.toLowerCase()),
    );

    setFilteredCustomers(filtered);
  }, [searchTerm, customers, propCustomers]);

  // إضافة عميل جديد
  const handleAddCustomer = async () => {
    if (!storeId) {
      toast({
        title: "لم يتم تحديد متجر",
        variant: "destructive",
      });
      return;
    }

    if (!newCustomer.email || !newCustomer.firstName) {
      toast({
        title: "بيانات ناقصة",
        description: "الرجاء إدخال البريد الإلكتروني والاسم الأول",
        variant: "destructive",
      });
      return;
    }

    setAddingCustomer(true);
    try {
      toast({
        title: "إضافة عميل",
        description:
          "في النظام الجديد، يتم إنشاء العملاء تلقائياً عند زيارتهم للمتجر",
      });

      setIsAddDialogOpen(false);
      setNewCustomer({
        email: "",
        firstName: "",
        lastName: "",
        phone: "",
        notes: "",
      });
    } catch (error) {
      console.error("❌ خطأ في إضافة العميل:", error);
      toast({
        title: "فشل في إضافة العميل",
        description: "تعذر إضافة العميل الجديد",
        variant: "destructive",
      });
    } finally {
      setAddingCustomer(false);
    }
  };

  // عرض تفاصيل العميل
  const handleViewCustomer = async (customer: StoreCustomer) => {
    setSelectedCustomer(customer);
  };

  // تفعيل/تعطيل العميل
  const handleToggleCustomerStatus = async (
    customer: StoreCustomer,
    isActive: boolean,
  ) => {
    if (!storeId) return;

    try {
      await customerService.update(customer.uid, {
        isActive,
        storeId,
      });

      // تحديث الحالة المحلية
      setCustomers((prev) =>
        prev.map((c) => (c.uid === customer.uid ? { ...c, isActive } : c)),
      );

      setFilteredCustomers((prev) =>
        prev.map((c) => (c.uid === customer.uid ? { ...c, isActive } : c)),
      );

      toast({
        title: "تم التحديث",
        description: `تم ${isActive ? "تفعيل" : "تعطيل"} العميل`,
      });
    } catch (error) {
      console.error("❌ خطأ في تحديث حالة العميل:", error);
      toast({
        title: "خطأ",
        description: "تعذر تحديث حالة العميل",
        variant: "destructive",
      });
    }
  };

  // تصدير العملاء
  const handleExportCustomers = () => {
    try {
      const csvData = [
        [
          "الاسم",
          "البريد الإلكتروني",
          "الهاتف",
          "آخر زيارة",
          "عدد الطلبات",
          "إجمالي المشتريات",
        ],
        ...filteredCustomers.map((c) => [
          `${c.firstName} ${c.lastName}`,
          c.email,
          c.phone || "",
          c.lastVisit ? new Date(c.lastVisit).toLocaleDateString("ar-SA") : "",
          c.totalOrders || 0,
          c.totalSpent || 0,
        ]),
      ];

      const csvContent = csvData.map((row) => row.join(",")).join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `customers_${new Date().toISOString().split("T")[0]}.csv`;
      link.click();

      toast({
        title: "تم التصدير",
        description: `تم تصدير ${filteredCustomers.length} عميل`,
      });
    } catch (error) {
      console.error("❌ خطأ في تصدير العملاء:", error);
      toast({
        title: "خطأ في التصدير",
        variant: "destructive",
      });
    }
  };

  // ترشيح حسب النشاط
  const filterByActivity = (days: number) => {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const filtered = (propCustomers || customers).filter((customer) => {
      const lastVisit = new Date(customer.lastVisit);
      return lastVisit >= cutoffDate;
    });

    setFilteredCustomers(filtered);
    setSearchTerm("");
  };

  // إعادة تعيين التصفية
  const resetFilter = () => {
    setFilteredCustomers(propCustomers || customers);
    setSearchTerm("");
  };

  // حفظ إعدادات العملاء
  const handleSaveCustomerSettings = async () => {
    if (!storeId) return;

    setSavingSettings(true);
    try {
      await updateDoc(doc(db, "stores", storeId, "settings", "customers"), {
        ...customerSettings,
        updatedAt: new Date(),
      });

      toast({
        title: "✅ تم الحفظ",
        description: "تم حفظ إعدادات العملاء بنجاح",
      });
    } catch (error) {
      console.error("❌ خطأ في حفظ الإعدادات:", error);
      toast({
        title: "خطأ",
        description: "تعذر حفظ الإعدادات",
        variant: "destructive",
      });
    } finally {
      setSavingSettings(false);
    }
  };

  // حساب إجمالي الإيرادات
  const totalRevenue = filteredCustomers.reduce(
    (sum, customer) => sum + (customer.totalSpent || 0),
    0,
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* تبويبات الأقسام الرئيسية */}
      <Tabs value={subActiveTab} onValueChange={setSubActiveTab}>
        {/* <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="view" className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            <span className="hidden sm:inline">عرض العملاء</span>
            <span className="sm:hidden">عرض</span>
          </TabsTrigger>
          <TabsTrigger value="manage" className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" />
            <span className="hidden sm:inline">إدارة العملاء</span>
            <span className="sm:hidden">إدارة</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">الإعدادات</span>
            <span className="sm:hidden">⚙️</span>
          </TabsTrigger>
        </TabsList> */}

        {/* تبويب عرض العملاء */}
        <TabsContent value="view" className="space-y-6">
          {/* الإحصائيات */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      إجمالي العملاء
                    </p>
                    <p className="text-2xl font-bold">
                      {(propCustomers || customers).length}
                    </p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <UserPlus className="h-5 w-5 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      العملاء النشطين
                    </p>
                    <p className="text-2xl font-bold">
                      {
                        (propCustomers || customers).filter((c) => c.isActive)
                          .length
                      }
                    </p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      إجمالي الطلبات
                    </p>
                    <p className="text-2xl font-bold">
                      {(propCustomers || customers).reduce(
                        (sum, c) => sum + (c.totalOrders || 0),
                        0,
                      )}
                    </p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                    <ShoppingBag className="h-5 w-5 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      إجمالي الإيرادات
                    </p>
                    <p className="text-2xl font-bold">
                      {totalRevenue.toLocaleString()} ريال
                    </p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                    <DollarSign className="h-5 w-5 text-amber-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* أدوات البحث والتصفية */}
          <Card>
            <CardHeader>
              <CardTitle>قائمة العملاء</CardTitle>
              <CardDescription>عرض وتصفية جميع عملائك</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="ابحث عن عميل..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="outline" onClick={resetFilter}>
                    الكل
                  </Button>

                  <Button
                    variant="outline"
                    onClick={() => filterByActivity(30)}
                  >
                    <Calendar className="ml-2 h-4 w-4" />
                    نشط (٣٠ يوم)
                  </Button>

                  <Button variant="outline" onClick={handleExportCustomers}>
                    <Download className="ml-2 h-4 w-4" />
                    تصدير
                  </Button>
                </div>
              </div>

              {/* جدول العملاء */}
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>العميل</TableHead>
                      <TableHead>البريد والهاتف</TableHead>
                      <TableHead>آخر زيارة</TableHead>
                      <TableHead>الطلبات</TableHead>
                      <TableHead>المشتريات</TableHead>
                      <TableHead>الحالة</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCustomers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8">
                          {searchTerm
                            ? "لا توجد نتائج للبحث"
                            : "لا يوجد عملاء بعد"}
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredCustomers.map((customer) => (
                        <TableRow key={customer.uid}>
                          <TableCell>
                            <div>
                              <p className="font-medium">
                                {customer.firstName} {customer.lastName}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                ID: {customer.uid.substring(0, 8)}...
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-sm">
                                <Mail className="h-3 w-3" />
                                {customer.email}
                              </div>
                              {customer.phone && (
                                <div className="flex items-center gap-2 text-sm">
                                  <Phone className="h-3 w-3" />
                                  {customer.phone}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            {new Date(customer.lastVisit).toLocaleDateString(
                              "ar-SA",
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            {customer.totalOrders || 0}
                          </TableCell>
                          <TableCell className="text-center">
                            {(customer.totalSpent || 0).toLocaleString()} ريال
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                customer.isActive ? "default" : "secondary"
                              }
                            >
                              {customer.isActive ? "نشط" : "معطل"}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* تبويب إدارة العملاء */}
        <TabsContent value="manage" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>إدارة العملاء</CardTitle>
              <CardDescription>
                أضف عملاء جدد وتحكم في تفاصيلهم وحالتهم
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* زر إضافة عميل */}
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <UserPlus className="ml-2 h-4 w-4" />
                    إضافة عميل جديد
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>إضافة عميل جديد</DialogTitle>
                    <DialogDescription>
                      أضف عميلاً يدويًا للمتجر. العملاء يتم إنشاؤهم تلقائياً عند
                      زيارتهم أيضًا.
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="customer-email">
                        البريد الإلكتروني *
                      </Label>
                      <Input
                        id="customer-email"
                        type="email"
                        placeholder="customer@example.com"
                        value={newCustomer.email}
                        onChange={(e) =>
                          setNewCustomer({
                            ...newCustomer,
                            email: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="customer-firstName">
                          الاسم الأول *
                        </Label>
                        <Input
                          id="customer-firstName"
                          value={newCustomer.firstName}
                          onChange={(e) =>
                            setNewCustomer({
                              ...newCustomer,
                              firstName: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="customer-lastName">اسم العائلة</Label>
                        <Input
                          id="customer-lastName"
                          value={newCustomer.lastName}
                          onChange={(e) =>
                            setNewCustomer({
                              ...newCustomer,
                              lastName: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="customer-phone">رقم الهاتف</Label>
                      <Input
                        id="customer-phone"
                        type="tel"
                        placeholder="+967 XXX XXX XXX"
                        value={newCustomer.phone}
                        onChange={(e) =>
                          setNewCustomer({
                            ...newCustomer,
                            phone: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="customer-notes">ملاحظات</Label>
                      <textarea
                        id="customer-notes"
                        className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        placeholder="ملاحظات حول العميل..."
                        value={newCustomer.notes}
                        onChange={(e) =>
                          setNewCustomer({
                            ...newCustomer,
                            notes: e.target.value,
                          })
                        }
                      />
                    </div>
                  </div>

                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => setIsAddDialogOpen(false)}
                    >
                      إلغاء
                    </Button>
                    <Button
                      onClick={handleAddCustomer}
                      disabled={addingCustomer}
                    >
                      {addingCustomer ? (
                        <>
                          <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                          جاري الإضافة...
                        </>
                      ) : (
                        "إضافة العميل"
                      )}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Separator />

              {/* قائمة العملاء مع خيارات الإدارة */}
              <div className="space-y-4">
                <h3 className="font-semibold">إدارة حالة العملاء</h3>
                {filteredCustomers.length === 0 ? (
                  <p className="text-muted-foreground">لا يوجد عملاء لعرضهم</p>
                ) : (
                  <div className="space-y-3">
                    {filteredCustomers.slice(0, 10).map((customer) => (
                      <div
                        key={customer.uid}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex-1">
                          <p className="font-medium">
                            {customer.firstName} {customer.lastName}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {customer.email}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <Badge
                            variant={
                              customer.isActive ? "default" : "secondary"
                            }
                          >
                            {customer.isActive ? "نشط" : "معطل"}
                          </Badge>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => handleViewCustomer(customer)}
                              >
                                عرض التفاصيل
                              </DropdownMenuItem>
                              {customer.isActive ? (
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleToggleCustomerStatus(customer, false)
                                  }
                                >
                                  <XCircle className="ml-2 h-4 w-4" />
                                  تعطيل
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleToggleCustomerStatus(customer, true)
                                  }
                                >
                                  <CheckCircle className="ml-2 h-4 w-4" />
                                  تفعيل
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    ))}
                    {filteredCustomers.length > 10 && (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        عرض {10} من {filteredCustomers.length} عميل. استخدم
                        البحث لتصفية البيانات
                      </p>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* تبويب إعدادات العملاء */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>إعدادات العملاء</CardTitle>
              <CardDescription>
                تخصيص إعدادات العملاء والخصوصية والإشعارات
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* قسم التسجيل */}
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <Label className="text-base font-semibold">
                      تسجيل العملاء الجدد
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      السماح للعملاء الجدد بإنشاء حسابات في المتجر
                    </p>
                  </div>
                  <Switch
                    checked={customerSettings.allowNewRegistrations}
                    onCheckedChange={(checked) =>
                      setCustomerSettings({
                        ...customerSettings,
                        allowNewRegistrations: checked,
                      })
                    }
                  />
                </div>

                <Separator />

                {/* قسم الإشعارات */}
                <div className="space-y-4 pt-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Bell className="h-4 w-4" />
                    الإشعارات
                  </h3>

                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <Label>إشعارات العميل العامة</Label>
                      <p className="text-sm text-muted-foreground">
                        السماح بإرسال إشعارات عامة للعملاء
                      </p>
                    </div>
                    <Switch
                      checked={customerSettings.enableCustomerNotifications}
                      onCheckedChange={(checked) =>
                        setCustomerSettings({
                          ...customerSettings,
                          enableCustomerNotifications: checked,
                        })
                      }
                    />
                  </div>

                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <Label>إشعارات الطلبات</Label>
                      <p className="text-sm text-muted-foreground">
                        إرسال إشعارات تحديثات الطلبات للعملاء
                      </p>
                    </div>
                    <Switch
                      checked={customerSettings.enableOrderNotifications}
                      onCheckedChange={(checked) =>
                        setCustomerSettings({
                          ...customerSettings,
                          enableOrderNotifications: checked,
                        })
                      }
                    />
                  </div>

                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <Label>الرسائل الترويجية</Label>
                      <p className="text-sm text-muted-foreground">
                        السماح بإرسال عروض وأخبار للعملاء
                      </p>
                    </div>
                    <Switch
                      checked={customerSettings.enablePromotionalEmails}
                      onCheckedChange={(checked) =>
                        setCustomerSettings({
                          ...customerSettings,
                          enablePromotionalEmails: checked,
                        })
                      }
                    />
                  </div>
                </div>

                <Separator />

                {/* قسم الخصوصية والأمان */}
                <div className="space-y-4 pt-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Lock className="h-4 w-4" />
                    الخصوصية والأمان
                  </h3>

                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <Label>وضع الخصوصية</Label>
                      <p className="text-sm text-muted-foreground">
                        تفعيل وضع الخصوصية الصارم
                      </p>
                    </div>
                    <Switch
                      checked={customerSettings.privacyMode}
                      onCheckedChange={(checked) =>
                        setCustomerSettings({
                          ...customerSettings,
                          privacyMode: checked,
                        })
                      }
                    />
                  </div>

                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <Label>التحقق من رقم الهاتف</Label>
                      <p className="text-sm text-muted-foreground">
                        طلب التحقق من الهاتف أثناء التسجيل
                      </p>
                    </div>
                    <Switch
                      checked={customerSettings.requirePhoneVerification}
                      onCheckedChange={(checked) =>
                        setCustomerSettings({
                          ...customerSettings,
                          requirePhoneVerification: checked,
                        })
                      }
                    />
                  </div>

                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <Label>حجب النشاط المريب تلقائياً</Label>
                      <p className="text-sm text-muted-foreground">
                        تفعيل النظام التلقائي لمنع الأنشطة المريبة
                      </p>
                    </div>
                    <Switch
                      checked={customerSettings.autoBlockSuspiciousActivity}
                      onCheckedChange={(checked) =>
                        setCustomerSettings({
                          ...customerSettings,
                          autoBlockSuspiciousActivity: checked,
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="data-retention">
                      الاحتفاظ ببيانات العميل (أيام)
                    </Label>
                    <Input
                      id="data-retention"
                      type="number"
                      min="30"
                      max="2555"
                      value={customerSettings.dataRetentionDays}
                      onChange={(e) =>
                        setCustomerSettings({
                          ...customerSettings,
                          dataRetentionDays: parseInt(e.target.value),
                        })
                      }
                    />
                    <p className="text-xs text-muted-foreground">
                      عدد الأيام للاحتفاظ ببيانات العميل قبل حذفها
                    </p>
                  </div>
                </div>

                <Separator />

                {/* زر الحفظ */}
                <div className="flex justify-end gap-4 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setCustomerSettings(defaultCustomerSettings)}
                  >
                    إعادة تعيين
                  </Button>
                  <Button
                    onClick={handleSaveCustomerSettings}
                    disabled={savingSettings}
                  >
                    {savingSettings ? (
                      <>
                        <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                        جاري الحفظ...
                      </>
                    ) : (
                      "حفظ الإعدادات"
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* حوار تفاصيل العميل */}
      {selectedCustomer && (
        <Dialog
          open={!!selectedCustomer}
          onOpenChange={(open) => !open && setSelectedCustomer(null)}
        >
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>تفاصيل العميل</DialogTitle>
              <DialogDescription>
                معلومات كاملة عن العميل وتاريخه
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">المعلومات الشخصية</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">الاسم:</span>
                      <span className="font-medium">
                        {selectedCustomer.firstName} {selectedCustomer.lastName}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">البريد:</span>
                      <span>{selectedCustomer.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">الهاتف:</span>
                      <span>{selectedCustomer.phone || "غير محدد"}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">الإحصائيات</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">الطلبات:</span>
                      <span>{selectedCustomer.totalOrders || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">المشتريات:</span>
                      <span>
                        {(selectedCustomer.totalSpent || 0).toLocaleString()}{" "}
                        ريال
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">الحالة:</span>
                      <Badge
                        variant={
                          selectedCustomer.isActive ? "default" : "secondary"
                        }
                      >
                        {selectedCustomer.isActive ? "نشط" : "معطل"}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default CustomersTab;
