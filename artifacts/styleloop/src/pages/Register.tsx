import { useState } from "react";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useUpdateMeasurements } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Camera, Upload, CheckCircle2, User, Ruler, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

const step1Schema = z.object({
  fullName: z.string().min(2, "الاسم يجب أن يكون أكثر من حرفين"),
  email: z.string().email("البريد الإلكتروني غير صحيح"),
  password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
});

const step3Schema = z.object({
  height: z.coerce.number().min(100).max(250).optional(),
  weight: z.coerce.number().min(30).max(200).optional(),
  sizeShirts: z.string().optional(),
  sizeJeans: z.string().optional(),
});

export default function Register() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  
  const updateMeasurementsMutation = useUpdateMeasurements();

  const form1 = useForm<z.infer<typeof step1Schema>>({
    resolver: zodResolver(step1Schema),
    defaultValues: { fullName: "", email: "", password: "" },
  });

  const form3 = useForm<z.infer<typeof step3Schema>>({
    resolver: zodResolver(step3Schema),
    defaultValues: { height: 165, weight: 60, sizeShirts: "M", sizeJeans: "38" },
  });

  const nextStep = () => setStep(Math.min(4, step + 1));
  const prevStep = () => setStep(Math.max(1, step - 1));

  const onStep1Submit = (data: z.infer<typeof step1Schema>) => {
    console.log(data); // Registration logic would go here
    nextStep();
  };

  const handleSimulateUpload = () => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      setUploadComplete(true);
      toast({
        title: "تم التحليل بنجاح",
        description: "تم استخراج مقاساتك الدقيقة من الصورة",
      });
      setTimeout(nextStep, 1500);
    }, 3000);
  };

  const onStep3Submit = (data: z.infer<typeof step3Schema>) => {
    updateMeasurementsMutation.mutate(
      { data: data },
      {
        onSuccess: () => {
          nextStep();
        },
        onError: () => {
          toast({ variant: "destructive", title: "خطأ", description: "حدث خطأ أثناء حفظ المقاسات" });
        }
      }
    );
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-center mb-6">أنشئي ملفك الخاص</h1>
          <div className="flex items-center justify-between mb-2">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex flex-col items-center relative z-10">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-colors ${
                  step > s ? "bg-primary border-primary text-primary-foreground" :
                  step === s ? "bg-background border-primary text-primary" :
                  "bg-background border-muted text-muted-foreground"
                }`}>
                  {step > s ? <CheckCircle2 className="w-5 h-5" /> : s}
                </div>
                <span className={`text-xs mt-2 font-medium ${step >= s ? "text-foreground" : "text-muted-foreground"}`}>
                  {s === 1 ? "الحساب" : s === 2 ? "الصورة" : s === 3 ? "المقاسات" : "تأكيد"}
                </span>
              </div>
            ))}
            <div className="absolute left-[10%] right-[10%] top-[45px] h-1 bg-muted -z-10">
              <div 
                className="h-full bg-primary transition-all duration-500 ease-in-out" 
                style={{ width: `${((step - 1) / 3) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        <Card className="border-none shadow-lg">
          <CardContent className="p-8">
            {/* Step 1: Account Info */}
            {step === 1 && (
              <div className="animate-in fade-in slide-in-from-right-4">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold mb-2">المعلومات الأساسية</h2>
                  <p className="text-muted-foreground">لنبدأ بإنشاء حسابك في StyleLoop</p>
                </div>
                
                <Form {...form1}>
                  <form onSubmit={form1.handleSubmit(onStep1Submit)} className="space-y-4">
                    <FormField
                      control={form1.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>الاسم الكامل</FormLabel>
                          <FormControl>
                            <Input placeholder="أدخلي اسمك الكامل" {...field} data-testid="input-register-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form1.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>البريد الإلكتروني</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="example@email.com" {...field} data-testid="input-register-email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form1.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>كلمة المرور</FormLabel>
                          <FormControl>
                            <Input type="password" placeholder="••••••••" {...field} data-testid="input-register-password" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="pt-6 flex justify-end">
                      <Button type="submit" className="rounded-full px-8" data-testid="button-register-next-1">
                        التالي <ChevronLeft className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  </form>
                </Form>
              </div>
            )}

            {/* Step 2: Photo Upload (AI Measurement) */}
            {step === 2 && (
              <div className="animate-in fade-in slide-in-from-right-4">
                <div className="mb-6 text-center">
                  <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                    <Camera className="w-8 h-8" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">استخراج المقاسات بالذكاء الاصطناعي</h2>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    التقطي أو ارفعي صورة كاملة للجسم بملابس ضيقة للحصول على أدق المقاسات في ثوانٍ. لا نقوم بحفظ صورتك أبداً.
                  </p>
                </div>

                {!uploadComplete ? (
                  <div 
                    className="border-2 border-dashed border-muted-foreground/30 rounded-2xl p-12 text-center hover:bg-muted/30 transition-colors cursor-pointer relative"
                    onClick={isUploading ? undefined : handleSimulateUpload}
                    data-testid="area-upload-photo"
                  >
                    {isUploading ? (
                      <div className="flex flex-col items-center">
                        <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                        <h3 className="text-lg font-bold">جاري تحليل الصورة...</h3>
                        <p className="text-sm text-muted-foreground mt-2">نستخدم الذكاء الاصطناعي لاستخراج أكثر من 20 نقطة قياس</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <Upload className="w-12 h-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-bold mb-1">اضغطي لرفع الصورة</h3>
                        <p className="text-sm text-muted-foreground">PNG, JPG حتى 10MB</p>
                        <Button variant="secondary" className="mt-6 rounded-full">تصفح الملفات</Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-green-50 border border-green-200 rounded-2xl p-8 text-center text-green-800 dark:bg-green-950/30 dark:border-green-900 dark:text-green-300">
                    <CheckCircle2 className="w-16 h-16 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold mb-2">تم استخراج المقاسات بنجاح!</h3>
                    <p>قمنا بتحديد محيط الصدر، الخصر، الوركين، الطول والمزيد بدقة 99%.</p>
                  </div>
                )}

                <div className="pt-8 flex justify-between">
                  <Button variant="ghost" onClick={prevStep} className="px-6">
                    <ChevronRight className="w-4 h-4 mr-1" /> رجوع
                  </Button>
                  <Button variant="outline" onClick={nextStep} className="px-6 rounded-full" data-testid="button-skip-upload">
                    تخطي وإدخال يدوياً
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Manual Measurements & Preferences */}
            {step === 3 && (
              <div className="animate-in fade-in slide-in-from-right-4">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                    <Ruler className="w-6 h-6 text-primary" /> تأكيد المقاسات
                  </h2>
                  <p className="text-muted-foreground">راجعي المقاسات المستخرجة أو عدليها يدوياً</p>
                </div>

                <Form {...form3}>
                  <form onSubmit={form3.handleSubmit(onStep3Submit)} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form3.control}
                        name="height"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>الطول (سم)</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form3.control}
                        name="weight"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>الوزن (كغ)</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form3.control}
                        name="sizeShirts"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>مقاس البلايز المعتاد</FormLabel>
                            <FormControl>
                              <select 
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                {...field}
                              >
                                <option value="XS">XS</option>
                                <option value="S">S</option>
                                <option value="M">M</option>
                                <option value="L">L</option>
                                <option value="XL">XL</option>
                              </select>
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form3.control}
                        name="sizeJeans"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>مقاس البناطيل المعتاد</FormLabel>
                            <FormControl>
                              <select 
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                {...field}
                              >
                                <option value="34">34</option>
                                <option value="36">36</option>
                                <option value="38">38</option>
                                <option value="40">40</option>
                                <option value="42">42</option>
                                <option value="44">44</option>
                              </select>
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
                      <p className="text-sm font-medium text-primary mb-1">معلومة:</p>
                      <p className="text-xs text-muted-foreground">تم حساب مقاسات محيط الصدر والخصر تلقائياً بناءً على الصورة وسيتم استخدامها في محرك القياس الافتراضي لدينا.</p>
                    </div>

                    <div className="pt-6 flex justify-between">
                      <Button type="button" variant="ghost" onClick={prevStep} className="px-6">
                        <ChevronRight className="w-4 h-4 mr-1" /> رجوع
                      </Button>
                      <Button type="submit" className="rounded-full px-8" disabled={updateMeasurementsMutation.isPending} data-testid="button-register-finish">
                        {updateMeasurementsMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "حفظ ومتابعة"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </div>
            )}

            {/* Step 4: Success */}
            {step === 4 && (
              <div className="animate-in zoom-in-95 duration-500 text-center py-8">
                <div className="w-24 h-24 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-primary/20">
                  <Sparkles className="w-12 h-12" />
                </div>
                <h2 className="text-3xl font-bold mb-4">أهلاً بكِ في StyleLoop!</h2>
                <p className="text-muted-foreground text-lg mb-8 max-w-md mx-auto">
                  تم إنشاء حسابك وحفظ مقاساتك الدقيقة بنجاح. أنتِ الآن جاهزة لتجربة مستقبل التسوق.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button size="lg" className="rounded-full px-8" onClick={() => setLocation("/products")}>
                    ابدأي التسوق الآن
                  </Button>
                  <Button size="lg" variant="outline" className="rounded-full px-8" onClick={() => setLocation("/dashboard")}>
                    الذهاب إلى حسابي
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}