import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, Sparkles, CheckCircle2, AlertCircle, ShoppingBag, Loader2 } from "lucide-react";
import { useGetProduct, getGetProductQueryKey, useCreateTryOn, useAddToCart, useGetMeasurements } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
const product1Img = "https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=400&h=500&fit=crop";
const product2Img = "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=500&fit=crop";
const product3Img = "https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=400&h=500&fit=crop";
const product4Img = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=500&fit=crop";
const tryonResultImg = "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=500&fit=crop";

const fallbackImages: Record<number, string> = {
  1: product1Img,
  2: product2Img,
  3: product3Img,
  4: product4Img,
};

export default function TryOnStudio() {
  const { productId } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [tryOnState, setTryOnState] = useState<"idle" | "processing" | "completed" | "failed">("idle");
  const [resultImage, setResultImage] = useState<string | null>(null);

  const id = productId ? parseInt(productId, 10) : 0;

  const { data: product, isLoading: productLoading } = useGetProduct(id, {
    query: {
      enabled: !!id,
      queryKey: getGetProductQueryKey(id)
    }
  });

  const { data: measurements, isLoading: measurementsLoading } = useGetMeasurements({
    query: {
      queryKey: ["/api/measurements"]
    }
  });

  const createTryOnMutation = useCreateTryOn();
  const addToCartMutation = useAddToCart();

  const handleTryOn = () => {
    if (!product) return;
    
    setTryOnState("processing");
    
    createTryOnMutation.mutate(
      { data: { productId: product.id } },
      {
        onSuccess: (session) => {
          // Simulate the processing time
          setTimeout(() => {
            setTryOnState("completed");
            // Use the fallback result image for the demo
            setResultImage(tryonResultImg);
            toast({
              title: "اكتملت التجربة",
              description: "تم تطبيق القطعة على صورتك بنجاح",
            });
          }, 3000);
        },
        onError: () => {
          setTryOnState("failed");
          toast({
            variant: "destructive",
            title: "فشلت التجربة",
            description: "حدث خطأ أثناء معالجة الصورة، يرجى المحاولة مرة أخرى",
          });
        }
      }
    );
  };

  const handleAddToCart = () => {
    if (!product) return;
    
    addToCartMutation.mutate(
      { data: { productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          toast({
            title: "تمت الإضافة",
            description: `تم إضافة ${product.nameAr} إلى سلة التسوق`,
          });
          setLocation("/cart");
        },
      }
    );
  };

  if (!productId || isNaN(id)) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-20 text-center">
          <h2 className="text-2xl font-bold">المنتج غير موجود</h2>
          <Button onClick={() => setLocation("/products")} className="mt-4">العودة للمتجر</Button>
        </div>
      </Layout>
    );
  }

  const imageSource = product ? (fallbackImages[product.id] || product.imageUrl) : "";

  return (
    <Layout>
      <div className="bg-muted/30 border-b">
        <div className="container mx-auto px-4 py-4 sm:px-6 lg:px-8 flex items-center">
          <Button variant="ghost" size="sm" onClick={() => setLocation("/products")} className="gap-2">
            <ArrowRight className="w-4 h-4" /> العودة للمتجر
          </Button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-primary/10 p-3 rounded-xl text-primary">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">ستوديو القياس الذكي</h1>
            <p className="text-muted-foreground">شاهدي كيف ستبدو هذه القطعة عليكِ باستخدام الذكاء الاصطناعي</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left Column: Result / Processing Area */}
          <div className="lg:col-span-7">
            <Card className="overflow-hidden border-none shadow-lg bg-card h-[600px] flex flex-col relative">
              {tryOnState === "idle" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted/30 p-8 text-center">
                  <div className="w-24 h-24 bg-background rounded-full shadow-sm flex items-center justify-center mb-6">
                    <Sparkles className="w-10 h-10 text-primary opacity-50" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">مستعدة للتجربة؟</h3>
                  <p className="text-muted-foreground max-w-sm mb-8">
                    سيقوم الذكاء الاصطناعي بتطبيق هذه القطعة على صورة جسمك المحفوظة مع أخذ مقاساتك بعين الاعتبار.
                  </p>
                  <Button size="lg" className="rounded-full px-8 h-14 text-lg shadow-md shadow-primary/20" onClick={handleTryOn} data-testid="button-start-tryon">
                    <Sparkles className="w-5 h-5 mr-2" /> جربي الآن
                  </Button>
                </div>
              )}

              {tryOnState === "processing" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm z-10">
                  <div className="relative">
                    <div className="w-32 h-32 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                    <Sparkles className="w-10 h-10 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                  </div>
                  <h3 className="text-xl font-bold mt-8 mb-2">جاري المعالجة...</h3>
                  <p className="text-muted-foreground text-center max-w-sm">
                    نقوم بتحليل القصة والقماش لملاءمته بدقة مع مقاساتك المحفوظة
                  </p>
                </div>
              )}

              {tryOnState === "completed" && resultImage && (
                <div className="relative w-full h-full animate-in fade-in zoom-in-95 duration-500">
                  <img src={resultImage} alt="نتيجة القياس" className="w-full h-full object-cover object-top" data-testid="img-tryon-result" />
                  <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
                    <div className="bg-background/90 backdrop-blur-md p-3 rounded-xl shadow-lg border">
                      <div className="flex items-center gap-2 mb-1">
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                        <span className="font-bold text-sm">تطابق ممتاز</span>
                      </div>
                      <p className="text-xs text-muted-foreground">هذه القطعة تناسب مقاساتك بنسبة 98%</p>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* Right Column: Product Details */}
          <div className="lg:col-span-5 space-y-6">
            {productLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-6 w-1/4" />
                <div className="flex gap-4 pt-4">
                  <Skeleton className="w-24 h-32 rounded-lg" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                </div>
              </div>
            ) : product && (
              <>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">{product.brand}</p>
                  <h2 className="text-2xl sm:text-3xl font-bold mb-2">{product.nameAr}</h2>
                  <div className="flex items-center gap-3 mb-6">
                    <span className="text-2xl font-black">{product.price} ر.س</span>
                    {product.originalPrice && (
                      <span className="text-muted-foreground line-through">{product.originalPrice} ر.س</span>
                    )}
                  </div>
                </div>

                <Card className="border shadow-sm mb-6">
                  <CardContent className="p-4 flex gap-4">
                    <div className="w-20 h-28 rounded-md overflow-hidden bg-muted flex-shrink-0">
                      <img src={imageSource} alt={product.nameAr} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex flex-col justify-center">
                      <p className="text-sm text-muted-foreground mb-1">القطعة المحددة</p>
                      <p className="font-medium line-clamp-2">{product.nameAr}</p>
                      <Badge variant="outline" className="w-fit mt-2">مقاس: {product.size}</Badge>
                    </div>
                  </CardContent>
                </Card>

                <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 mb-8">
                  <h3 className="font-bold mb-3 flex items-center gap-2">
                    <Ruler className="w-4 h-4 text-primary" /> 
                    معلومات المقاس
                  </h3>
                  {measurementsLoading ? (
                    <Skeleton className="h-12 w-full" />
                  ) : measurements ? (
                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground">بناءً على مقاساتك المحفوظة، نقترح لكِ:</p>
                      <div className="flex justify-between items-center bg-background p-3 rounded-lg border shadow-sm">
                        <span className="font-medium">المقاس المناسب</span>
                        <Badge className="bg-primary text-primary-foreground text-sm px-3 py-1">M / 38</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-2">
                        <AlertCircle className="w-3 h-3" /> تم حساب هذا التوصية بناءً على محيط الصدر والخصر
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">لم تقومي بحفظ مقاساتك بعد. <a href="/register" className="text-primary hover:underline">أضيفيها الآن</a> لنتائج أدق.</p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
                  <Button 
                    className="flex-1 h-12 rounded-full text-base gap-2" 
                    onClick={handleAddToCart}
                    disabled={addToCartMutation.isPending}
                    data-testid="button-tryon-add-cart"
                  >
                    {addToCartMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShoppingBag className="w-5 h-5" />}
                    أضف للسلة
                  </Button>
                  
                  {tryOnState === "completed" && (
                    <Button variant="outline" className="flex-1 h-12 rounded-full text-base" onClick={() => setTryOnState("idle")}>
                      تجربة صورة أخرى
                    </Button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

function Ruler(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z" />
      <path d="m14.5 12.5 2-2" />
      <path d="m11.5 9.5 2-2" />
      <path d="m8.5 6.5 2-2" />
      <path d="m17.5 15.5 2-2" />
    </svg>
  )
}