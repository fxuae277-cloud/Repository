import { useState } from "react";
import { useLocation, Link } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, SlidersHorizontal, Sparkles, ShoppingBag } from "lucide-react";
import { useListProducts, getListProductsQueryKey, useAddToCart } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
const product1Img = "https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=400&h=500&fit=crop";
const product2Img = "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=500&fit=crop";
const product3Img = "https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=400&h=500&fit=crop";
const product4Img = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=500&fit=crop";

// Map to fallback images
const fallbackImages: Record<number, string> = {
  1: product1Img,
  2: product2Img,
  3: product3Img,
  4: product4Img,
};

export default function Products() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const listParams = {
    category: activeCategory ?? undefined,
    search: searchTerm || undefined,
  };

  const { data: products, isLoading } = useListProducts(
    listParams,
    {
      query: {
        queryKey: getListProductsQueryKey(listParams)
      }
    }
  );

  const addToCartMutation = useAddToCart();

  const categories = [
    { id: null, name: "الكل" },
    { id: "dresses", name: "فساتين" },
    { id: "abayas", name: "عبايات" },
    { id: "tops", name: "بلايز" },
    { id: "bottoms", name: "بناطيل وتنانير" },
    { id: "outerwear", name: "جاكيتات ومعاطف" },
  ];

  const handleAddToCart = (productId: number, productName: string) => {
    addToCartMutation.mutate(
      { data: { productId, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
          toast({
            title: "تمت الإضافة",
            description: `تم إضافة ${productName} إلى سلة التسوق`,
          });
        },
      }
    );
  };

  return (
    <Layout>
      <div className="bg-muted/30 border-b py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold mb-4">اكتشفي أحدث صيحات الموضة</h1>
          <p className="text-muted-foreground mb-6">تسوقي من تشكيلتنا الواسعة وجربي القطع المفضلة لديكِ افتراضياً</p>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-grow max-w-md">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input 
                type="search" 
                placeholder="ابحثي عن قطعة، ماركة، أو لون..." 
                className="pr-10 h-12 rounded-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                data-testid="input-products-search"
              />
            </div>
            <Button variant="outline" className="h-12 rounded-full px-6 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" /> التصفية
            </Button>
          </div>
          
          <div className="flex items-center gap-2 mt-6 overflow-x-auto pb-2 scrollbar-hide">
            {categories.map((category) => (
              <Button
                key={category.id || "all"}
                variant={activeCategory === category.id ? "default" : "outline"}
                className={`rounded-full whitespace-nowrap ${activeCategory === category.id ? "shadow-md" : ""}`}
                onClick={() => setActiveCategory(category.id)}
                data-testid={`button-category-${category.id || "all"}`}
              >
                {category.name}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-center mb-8">
          <p className="text-muted-foreground">
            {isLoading ? "جاري التحميل..." : `عرض ${products?.length || 0} منتجات`}
          </p>
          <select className="bg-transparent border-none text-sm font-medium focus:ring-0 cursor-pointer text-foreground" data-testid="select-sort">
            <option>وصل حديثاً</option>
            <option>السعر: من الأقل للأعلى</option>
            <option>السعر: من الأعلى للأقل</option>
            <option>الأكثر تطابقاً مع مقاسي</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {isLoading ? (
            Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="w-full aspect-[3/4] rounded-2xl" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
                <div className="flex gap-2 pt-2">
                  <Skeleton className="h-10 flex-grow rounded-md" />
                  <Skeleton className="h-10 w-10 rounded-md" />
                </div>
              </div>
            ))
          ) : products?.length === 0 ? (
            <div className="col-span-full py-20 text-center">
              <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-10 h-10 text-muted-foreground opacity-50" />
              </div>
              <h3 className="text-xl font-bold mb-2">لم نجد أي منتجات</h3>
              <p className="text-muted-foreground">حاولي تغيير كلمات البحث أو الفلتر المستخدم</p>
            </div>
          ) : (
            products?.map((product) => {
              const imageSource = fallbackImages[product.id] || product.imageUrl;
              
              return (
                <Card key={product.id} className="group border-none shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col h-full bg-card" data-testid={`card-product-${product.id}`}>
                  <div className="relative aspect-[3/4] overflow-hidden bg-muted/20">
                    <img 
                      src={imageSource} 
                      alt={product.nameAr} 
                      className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    />
                    
                    <div className="absolute top-3 right-3 flex flex-col gap-2">
                      {product.badge && (
                        <Badge className="bg-primary text-primary-foreground border-none">
                          {product.badge}
                        </Badge>
                      )}
                      {product.isNew && (
                        <Badge variant="secondary" className="bg-white text-black font-bold shadow-sm">
                          جديد
                        </Badge>
                      )}
                    </div>
                    
                    {product.matchPercent && (
                      <div className="absolute top-3 left-3 bg-green-100/90 dark:bg-green-900/80 backdrop-blur-sm text-green-700 dark:text-green-300 text-xs font-bold px-2 py-1 rounded-md shadow-sm border border-green-200 dark:border-green-800">
                        تطابق {product.matchPercent}%
                      </div>
                    )}
                  </div>
                  
                  <CardContent className="p-4 flex-grow flex flex-col">
                    <div className="mb-auto">
                      <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">{product.brand}</p>
                      <h3 className="font-bold text-foreground mb-1 line-clamp-2 leading-snug hover:text-primary transition-colors cursor-pointer" onClick={() => setLocation(`/products?id=${product.id}`)}>
                        {product.nameAr}
                      </h3>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="font-bold text-lg">{product.price} ر.س</span>
                        {product.originalPrice && (
                          <span className="text-sm text-muted-foreground line-through">{product.originalPrice} ر.س</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex gap-2 mt-4 pt-4 border-t">
                      <Button 
                        className="flex-grow gap-2 font-medium" 
                        onClick={() => handleAddToCart(product.id, product.nameAr)}
                        disabled={addToCartMutation.isPending}
                        data-testid={`button-add-cart-${product.id}`}
                      >
                        {addToCartMutation.isPending ? <span className="animate-spin mr-2">⏳</span> : <ShoppingBag className="w-4 h-4" />}
                        أضف للسلة
                      </Button>
                      
                      {product.hasTryOn && (
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="border-primary/20 text-primary hover:bg-primary/5 flex-shrink-0"
                          onClick={() => setLocation(`/tryon/${product.id}`)}
                          title="تجربة افتراضية"
                          data-testid={`button-tryon-${product.id}`}
                        >
                          <Sparkles className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </Layout>
  );
}