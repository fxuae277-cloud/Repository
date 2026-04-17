import { Link, useLocation } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkles, Camera, Ruler, RefreshCcw, ShoppingBag, ArrowLeft } from "lucide-react";
import { useGetFeaturedProducts } from "@workspace/api-client-react";
const heroImg = "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&h=600&fit=crop";

export default function Home() {
  const [, setLocation] = useLocation();
  const { data: featuredProducts, isLoading } = useGetFeaturedProducts({
    query: {
      queryKey: ["/api/products/featured"]
    }
  });

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-16 lg:py-24">
            <div className="z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
              <Badge variant="outline" className="mb-6 border-primary/20 text-primary bg-primary/5 text-sm py-1 px-3">
                <Sparkles className="w-3 h-3 ml-2 inline-block" />
                الجيل الجديد من التسوق الذكي
              </Badge>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-foreground leading-[1.1] mb-6">
                قيسي أزيائك <span className="text-transparent bg-clip-text bg-gradient-to-l from-primary to-rose-400">افتراضياً</span> قبل الشراء
              </h1>
              <p className="text-xl text-muted-foreground mb-8 max-w-lg leading-relaxed">
                استخدمي تقنية الذكاء الاصطناعي لرؤية كيف ستبدو الملابس عليكِ، واحتفظي بمقاساتك الدقيقة للأبد.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="rounded-full text-base h-14 px-8 shadow-lg shadow-primary/20" onClick={() => setLocation("/products")} data-testid="button-hero-shop">
                  تسوقي الآن <ShoppingBag className="mr-2 w-5 h-5" />
                </Button>
                <Button size="lg" variant="outline" className="rounded-full text-base h-14 px-8 border-primary/20 hover:bg-primary/5" onClick={() => setLocation("/register")} data-testid="button-hero-register">
                  أنشئي ملف مقاساتك
                </Button>
              </div>
            </div>
            
            <div className="relative lg:h-[600px] flex items-center justify-center animate-in fade-in slide-in-from-left-8 duration-1000 delay-200">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent rounded-full blur-3xl opacity-60"></div>
              <div className="relative z-10 w-full max-w-md aspect-[4/5] rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-white/50 dark:border-white/10">
                <img 
                  src={heroImg} 
                  alt="امرأة أنيقة" 
                  className="w-full h-full object-cover object-top"
                  data-testid="img-hero"
                />
                
                {/* Floating elements */}
                <div className="absolute bottom-8 right-8 bg-background/90 backdrop-blur-md p-4 rounded-2xl shadow-xl flex items-center gap-3 animate-in slide-in-from-bottom-4 fade-in duration-500 delay-700">
                  <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-full text-green-600 dark:text-green-400">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">تطابق المقاس</p>
                    <p className="font-bold text-foreground">98% ممتاز</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">كيف يعمل StyleLoop؟</h2>
            <p className="text-muted-foreground text-lg">تجربة تسوق سلسة تجمع بين دقة التكنولوجيا وجمال الموضة</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Camera,
                title: "1. التقطي صورة",
                desc: "قومي برفع صورة واحدة ومسح سريع. سيقوم الذكاء الاصطناعي باستخراج مقاساتك الدقيقة بثوانٍ."
              },
              {
                icon: Sparkles,
                title: "2. جربي افتراضياً",
                desc: "شاهدي كيف ستبدو الملابس عليكِ حقاً قبل الشراء. تقنيتنا تحاكي القماش والقصة على شكل جسمك."
              },
              {
                icon: RefreshCcw,
                title: "3. جددي خزانتك",
                desc: "بيعي الملابس التي لم تعودي تلبسينها واحصلي على رصيد في محفظتك لشراء قطع جديدة."
              }
            ].map((step, i) => (
              <Card key={i} className="border-none shadow-md bg-secondary/10 hover:bg-secondary/20 transition-colors">
                <CardContent className="p-8 text-center flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-6">
                    <step.icon className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                  <p className="text-muted-foreground">{step.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-2">وصل حديثاً</h2>
              <p className="text-muted-foreground">أحدث الصيحات المختارة خصيصاً لكِ</p>
            </div>
            <Link href="/products" className="hidden sm:flex items-center text-primary font-medium hover:underline" data-testid="link-view-all">
              عرض الكل <ArrowLeft className="mr-1 w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="w-full aspect-[3/4] rounded-2xl" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              ))
            ) : featuredProducts?.slice(0, 4).map((product) => (
              <Link key={product.id} href={`/products?id=${product.id}`} className="group block" data-testid={`card-featured-product-${product.id}`}>
                <div className="relative aspect-[3/4] rounded-2xl overflow-hidden mb-4 bg-white">
                  <img 
                    src={product.imageUrl} 
                    alt={product.nameAr} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {product.badge && (
                    <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground">
                      {product.badge}
                    </Badge>
                  )}
                  {product.hasTryOn && (
                    <div className="absolute bottom-3 left-3 bg-background/90 backdrop-blur-sm text-xs font-bold px-2 py-1 rounded-md flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-primary" /> قياس ذكي
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{product.brand}</p>
                  <h3 className="font-bold text-foreground mb-1 group-hover:text-primary transition-colors">{product.nameAr}</h3>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{product.price} ر.س</span>
                    {product.originalPrice && (
                      <span className="text-sm text-muted-foreground line-through">{product.originalPrice} ر.س</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
          
          <div className="mt-10 text-center sm:hidden">
            <Button variant="outline" className="rounded-full w-full" onClick={() => setLocation("/products")}>
              عرض الكل
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden bg-primary text-primary-foreground">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <Ruler className="w-16 h-16 mx-auto mb-6 opacity-80" />
            <h2 className="text-4xl md:text-5xl font-black mb-6">مستعدة لاكتشاف مقاسك المثالي؟</h2>
            <p className="text-primary-foreground/80 text-xl mb-10">
              انضمي إلى آلاف النساء اللواتي يثقن بـ StyleLoop لاختيار مقاساتهن بدقة والتسوق بثقة.
            </p>
            <Button size="lg" variant="secondary" className="rounded-full text-primary font-bold text-lg h-14 px-10 hover:bg-white" onClick={() => setLocation("/register")} data-testid="button-cta-register">
              ابدأي الآن مجاناً
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}