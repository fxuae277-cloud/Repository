import { useLocation } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetCart, useRemoveFromCart } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2, ShoppingBag, ArrowRight, ShieldCheck, CreditCard } from "lucide-react";
const product1Img = "https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=400&h=500&fit=crop";
const product2Img = "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=500&fit=crop";
const product3Img = "https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=400&h=500&fit=crop";
const product4Img = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=500&fit=crop";

const fallbackImages: Record<number, string> = {
  1: product1Img,
  2: product2Img,
  3: product3Img,
  4: product4Img,
};

export default function Cart() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: cart, isLoading } = useGetCart({
    query: { queryKey: ["/api/cart"] }
  });

  const removeFromCartMutation = useRemoveFromCart();

  const handleRemove = (productId: number, name: string) => {
    removeFromCartMutation.mutate(
      { data: { productId } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
          toast({
            title: "تم الإزالة",
            description: `تم إزالة ${name} من السلة`,
          });
        }
      }
    );
  };

  const isEmpty = !isLoading && (!cart || !cart.items || cart.items.length === 0);

  return (
    <Layout>
      <div className="bg-muted/30 border-b py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <ShoppingBag className="w-8 h-8 text-primary" /> سلة التسوق
          </h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8 max-w-6xl">
        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-32 w-full rounded-xl" />
              ))}
            </div>
            <div className="lg:col-span-1">
              <Skeleton className="h-64 w-full rounded-xl" />
            </div>
          </div>
        ) : isEmpty ? (
          <div className="py-20 text-center flex flex-col items-center">
            <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
              <ShoppingBag className="w-12 h-12 text-muted-foreground opacity-50" />
            </div>
            <h2 className="text-2xl font-bold mb-4">سلتك فارغة تماماً!</h2>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto">
              اكتشفي أحدث المجموعات وجربي الملابس افتراضياً قبل إضافتها للسلة.
            </p>
            <Button size="lg" className="rounded-full px-8 h-14 text-lg" onClick={() => setLocation("/products")}>
              تسوقي الآن
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative">
            <div className="lg:col-span-2 space-y-4">
              {cart.items.map((item) => {
                const imageSource = fallbackImages[item.productId] || item.imageUrl;
                
                return (
                  <Card key={item.productId} className="border-none shadow-sm overflow-hidden flex flex-col sm:flex-row">
                    <div className="w-full sm:w-32 h-40 sm:h-auto bg-muted flex-shrink-0 cursor-pointer" onClick={() => setLocation(`/products?id=${item.productId}`)}>
                      <img src={imageSource} alt={item.productNameAr} className="w-full h-full object-cover object-top" />
                    </div>
                    <CardContent className="p-4 flex-grow flex flex-col sm:flex-row justify-between">
                      <div className="mb-4 sm:mb-0">
                        <p className="text-xs text-muted-foreground uppercase mb-1">{item.brand}</p>
                        <h3 className="font-bold text-lg mb-1 cursor-pointer hover:text-primary transition-colors" onClick={() => setLocation(`/products?id=${item.productId}`)}>{item.productNameAr}</h3>
                        <p className="text-sm text-muted-foreground mb-3">المقاس: {item.size}</p>
                        <div className="font-black text-lg">{item.price} ر.س</div>
                      </div>
                      
                      <div className="flex sm:flex-col justify-between items-end border-t sm:border-t-0 pt-4 sm:pt-0">
                        <div className="flex items-center gap-3 border rounded-md px-3 py-1">
                          <span className="text-muted-foreground text-sm">الكمية:</span>
                          <span className="font-bold">{item.quantity}</span>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleRemove(item.productId, item.productNameAr)}
                          disabled={removeFromCartMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4 mr-1" /> إزالة
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <Card className="border-none shadow-md bg-card">
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold mb-6 border-b pb-4">ملخص الطلب</h3>
                    
                    <div className="space-y-3 mb-6">
                      <div className="flex justify-between text-muted-foreground">
                        <span>المجموع الفرعي ({cart.items.length} قطع)</span>
                        <span>{cart.total} ر.س</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>رسوم التوصيل</span>
                        <span className="text-green-600 font-medium">مجانًا</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>الضرائب (15%)</span>
                        <span>{(cart.total * 0.15).toFixed(2)} ر.س</span>
                      </div>
                    </div>
                    
                    <Separator className="my-4" />
                    
                    <div className="flex justify-between items-center mb-8">
                      <span className="font-bold text-lg">الإجمالي</span>
                      <span className="font-black text-2xl text-primary">{(cart.total * 1.15).toFixed(2)} ر.س</span>
                    </div>

                    <Button className="w-full h-14 rounded-full text-lg font-bold shadow-lg shadow-primary/20 mb-4" data-testid="button-checkout">
                      متابعة الدفع
                    </Button>
                    
                    <Button variant="outline" className="w-full h-12 rounded-full" onClick={() => setLocation("/products")}>
                      <ArrowRight className="w-4 h-4 mr-2" /> متابعة التسوق
                    </Button>
                  </CardContent>
                </Card>

                <div className="mt-6 flex flex-col gap-4">
                  <div className="flex items-start gap-3 bg-primary/5 p-4 rounded-xl border border-primary/10">
                    <ShieldCheck className="w-6 h-6 text-primary flex-shrink-0" />
                    <div>
                      <p className="font-bold text-sm">تسوق آمن 100%</p>
                      <p className="text-xs text-muted-foreground">نضمن حماية بياناتك ومعلومات الدفع الخاصة بك.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 bg-muted p-4 rounded-xl">
                    <CreditCard className="w-6 h-6 text-muted-foreground flex-shrink-0" />
                    <div>
                      <p className="font-bold text-sm">وسائل دفع متعددة</p>
                      <p className="text-xs text-muted-foreground">مدى، فيزا، أبل باي، والدفع عند الاستلام.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}