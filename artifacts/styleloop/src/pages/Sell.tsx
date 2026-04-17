import { useState } from "react";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useCreateListing } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Upload, DollarSign, Camera, Tag, AlertCircle, Loader2, Sparkles } from "lucide-react";

const sellSchema = z.object({
  brand: z.string().min(2, "الرجاء إدخال اسم الماركة"),
  size: z.string().min(1, "الرجاء اختيار المقاس"),
  condition: z.enum(["new", "excellent", "good"], {
    required_error: "الرجاء اختيار حالة القطعة",
  }),
  description: z.string().min(10, "الرجاء كتابة وصف للقطعة (10 أحرف على الأقل)"),
  suggestedPrice: z.coerce.number().min(1, "السعر يجب أن يكون أكبر من صفر"),
  imageUrl: z.string().optional(),
});

export default function Sell() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [photoUploaded, setPhotoUploaded] = useState(false);
  
  const createListingMutation = useCreateListing();

  const form = useForm<z.infer<typeof sellSchema>>({
    resolver: zodResolver(sellSchema),
    defaultValues: {
      brand: "",
      size: "",
      description: "",
      suggestedPrice: 0,
      imageUrl: "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&q=80&w=800", // Default image for demo
    },
  });

  const onSubmit = (data: z.infer<typeof sellSchema>) => {
    createListingMutation.mutate(
      { 
        data: {
          ...data,
          imageUrl: data.imageUrl || "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&q=80&w=800"
        }
      },
      {
        onSuccess: () => {
          toast({
            title: "تم نشر القطعة بنجاح",
            description: "تم إضافة القطعة للبيع في المتجر.",
          });
          setLocation("/dashboard?tab=my-listings");
        },
        onError: () => {
          toast({
            variant: "destructive",
            title: "حدث خطأ",
            description: "لم نتمكن من نشر القطعة. يرجى المحاولة مرة أخرى.",
          });
        }
      }
    );
  };

  const conditionOptions = [
    { value: "new", label: "جديد (ببطاقة السعر)", desc: "لم يتم ارتداؤه أبداً" },
    { value: "excellent", label: "ممتاز", desc: "تم ارتداؤه قليلاً جداً، كأنه جديد" },
    { value: "good", label: "جيد", desc: "مستعمل بحالة جيدة، لا عيوب واضحة" },
  ];

  // Calculate estimated earnings (StyleLoop takes 15% commission)
  const price = form.watch("suggestedPrice");
  const estimatedEarnings = price ? (price * 0.85).toFixed(2) : 0;
  const bonusCredits = price ? (price * 0.20).toFixed(2) : 0;

  return (
    <Layout>
      <div className="bg-primary/5 py-12 border-b border-primary/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-bold mb-4 text-foreground">جددي خزانتكِ وبيعي ملابسك</h1>
          <p className="text-lg text-muted-foreground">
            ارفعي صور ملابسك التي لا تحتاجينها، دعي الذكاء الاصطناعي يحللها ويقترح السعر المناسب، واحصلي على أموال أو رصيد في المتجر.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              <Card className="border-none shadow-md overflow-hidden">
                <div className="bg-muted px-6 py-4 border-b">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <Camera className="w-5 h-5 text-primary" /> صور القطعة
                  </h2>
                </div>
                <CardContent className="p-6">
                  <div 
                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${photoUploaded ? 'border-primary bg-primary/5' : 'border-muted-foreground/30 hover:bg-muted/30'}`}
                    onClick={() => setPhotoUploaded(true)}
                  >
                    {!photoUploaded ? (
                      <div className="flex flex-col items-center">
                        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                          <Upload className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-bold mb-2">اضغطي هنا لرفع الصور</h3>
                        <p className="text-sm text-muted-foreground mb-4">أو اسحبي وأفلتي الصور هنا (حتى 5 صور)</p>
                        <Button type="button" variant="outline" className="rounded-full">تصفح المعرض</Button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <div className="flex gap-4 mb-4">
                          <div className="w-24 h-32 bg-muted rounded-md overflow-hidden border-2 border-primary">
                            <img src="https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&q=80&w=200" alt="uploaded" className="w-full h-full object-cover" />
                          </div>
                          <div className="w-24 h-32 border-2 border-dashed border-muted-foreground/30 rounded-md flex items-center justify-center text-muted-foreground hover:bg-background transition-colors">
                            <Upload className="w-6 h-6" />
                          </div>
                        </div>
                        <p className="font-medium text-primary">تم رفع صورة واحدة. سيقوم الذكاء الاصطناعي بتحليلها فوراً.</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-8">
                  <Card className="border-none shadow-md overflow-hidden">
                    <div className="bg-muted px-6 py-4 border-b">
                      <h2 className="text-xl font-bold flex items-center gap-2">
                        <Tag className="w-5 h-5 text-primary" /> تفاصيل القطعة
                      </h2>
                    </div>
                    <CardContent className="p-6 space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="brand"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>الماركة</FormLabel>
                              <FormControl>
                                <Input placeholder="مثال: زارا، مانجو..." {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="size"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>المقاس</FormLabel>
                              <FormControl>
                                <select 
                                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                  {...field}
                                >
                                  <option value="">اختر المقاس</option>
                                  <option value="XS">XS</option>
                                  <option value="S">S</option>
                                  <option value="M">M</option>
                                  <option value="L">L</option>
                                  <option value="XL">XL</option>
                                  <option value="Free Size">Free Size (مقاس موحد)</option>
                                </select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="condition"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>حالة القطعة</FormLabel>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-2">
                              {conditionOptions.map((opt) => (
                                <div 
                                  key={opt.value}
                                  className={`border rounded-lg p-3 cursor-pointer transition-colors ${field.value === opt.value ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'hover:border-muted-foreground'}`}
                                  onClick={() => field.onChange(opt.value)}
                                >
                                  <p className="font-bold text-sm mb-1">{opt.label}</p>
                                  <p className="text-xs text-muted-foreground">{opt.desc}</p>
                                </div>
                              ))}
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>الوصف</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="صفي القطعة، الخامة، متى تم شراؤها، وأي تفاصيل أخرى تفيد المشتري..." 
                                className="min-h-32" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>
                </div>

                <div className="space-y-6">
                  <Card className="border-none shadow-md overflow-hidden bg-primary/5 border border-primary/20">
                    <div className="bg-primary/10 px-6 py-4 border-b border-primary/10">
                      <h2 className="text-xl font-bold flex items-center gap-2">
                        <DollarSign className="w-5 h-5 text-primary" /> التسعير
                      </h2>
                    </div>
                    <CardContent className="p-6">
                      <FormField
                        control={form.control}
                        name="suggestedPrice"
                        render={({ field }) => (
                          <FormItem className="mb-6">
                            <FormLabel>سعر البيع (ر.س)</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">ر.س</span>
                                <Input type="number" className="pl-12 text-lg font-bold" {...field} />
                              </div>
                            </FormControl>
                            <p className="text-xs text-muted-foreground mt-2">
                              {photoUploaded ? "هذا هو السعر المقترح من الذكاء الاصطناعي بناءً على الصورة والمواصفات." : "أدخلي السعر المناسب للقطعة."}
                            </p>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="space-y-4 pt-4 border-t border-primary/10">
                        <h3 className="font-bold text-sm">أرباحك المتوقعة:</h3>
                        
                        <div className="bg-background rounded-lg p-4 border shadow-sm flex justify-between items-center">
                          <div>
                            <p className="font-bold text-lg">{estimatedEarnings} ر.س</p>
                            <p className="text-xs text-muted-foreground">كاش (تحويل بنكي)</p>
                          </div>
                          <Badge variant="outline">رسوم 15%</Badge>
                        </div>
                        
                        <div className="flex items-center gap-2 text-center my-2">
                          <div className="h-px bg-border flex-grow"></div>
                          <span className="text-xs text-muted-foreground font-medium uppercase">أو</span>
                          <div className="h-px bg-border flex-grow"></div>
                        </div>
                        
                        <div className="bg-primary text-primary-foreground rounded-lg p-4 shadow-sm flex justify-between items-center relative overflow-hidden">
                          <div className="absolute right-0 top-0 bottom-0 w-16 bg-white/10 skew-x-12 translate-x-4"></div>
                          <div className="relative z-10">
                            <p className="font-bold text-lg flex items-center gap-2">
                              {(Number(price) + Number(bonusCredits)).toFixed(2)} ر.س 
                              <Sparkles className="w-4 h-4 text-yellow-300" />
                            </p>
                            <p className="text-xs text-primary-foreground/80">رصيد متجر StyleLoop</p>
                          </div>
                          <Badge className="bg-yellow-400 text-yellow-950 border-none font-bold relative z-10">
                            +20% بونص
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="bg-muted p-4 rounded-xl text-sm flex gap-3">
                    <AlertCircle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                    <p className="text-muted-foreground">
                      بنشرك لهذه القطعة، أنتِ توافقين على <a href="#" className="underline">شروط بيع السلع</a> الخاصة بنا. سيتم مراجعة القطعة قبل نشرها في المتجر.
                    </p>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-14 text-lg rounded-full shadow-lg shadow-primary/20"
                    disabled={createListingMutation.isPending}
                    data-testid="button-submit-listing"
                  >
                    {createListingMutation.isPending ? <Loader2 className="w-6 h-6 animate-spin mr-2" /> : null}
                    انشر القطعة للبيع
                  </Button>
                </div>
              </div>

            </form>
          </Form>
        </div>
      </div>
    </Layout>
  );
}