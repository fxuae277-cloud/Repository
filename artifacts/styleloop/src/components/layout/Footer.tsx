import { Sparkles, Instagram, Twitter, Facebook } from "lucide-react";
import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-muted/50 border-t pt-16 pb-8 mt-auto">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="col-span-1 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4" data-testid="link-footer-logo">
              <Sparkles className="h-6 w-6 text-primary" />
              <span className="text-2xl font-black text-primary tracking-tight">StyleLoop</span>
            </Link>
            <p className="text-muted-foreground text-sm mb-6 max-w-xs">
              منصة الأزياء الذكية. جربي الملابس افتراضياً، احتفظي بمقاساتك، وبيعي ما لا تحتاجينه.
            </p>
            <div className="flex space-x-4 space-x-reverse">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="font-bold text-foreground mb-4">التسوق</h3>
            <ul className="space-y-2">
              <li><Link href="/products" className="text-muted-foreground hover:text-primary text-sm transition-colors">جميع الأزياء</Link></li>
              <li><Link href="/products?category=dresses" className="text-muted-foreground hover:text-primary text-sm transition-colors">فساتين</Link></li>
              <li><Link href="/products?category=abayas" className="text-muted-foreground hover:text-primary text-sm transition-colors">عبايات</Link></li>
              <li><Link href="/products?featured=true" className="text-muted-foreground hover:text-primary text-sm transition-colors">وصل حديثاً</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-bold text-foreground mb-4">الخدمات</h3>
            <ul className="space-y-2">
              <li><Link href="/register" className="text-muted-foreground hover:text-primary text-sm transition-colors">القياس الذكي</Link></li>
              <li><Link href="/sell" className="text-muted-foreground hover:text-primary text-sm transition-colors">بيع ملابسك</Link></li>
              <li><Link href="/dashboard" className="text-muted-foreground hover:text-primary text-sm transition-colors">حسابي</Link></li>
              <li><Link href="/dashboard?tab=wallet" className="text-muted-foreground hover:text-primary text-sm transition-colors">المحفظة</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-bold text-foreground mb-4">المساعدة</h3>
            <ul className="space-y-2">
              <li><a href="#" className="text-muted-foreground hover:text-primary text-sm transition-colors">الأسئلة الشائعة</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary text-sm transition-colors">سياسة الإرجاع</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary text-sm transition-colors">الشحن والتوصيل</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary text-sm transition-colors">اتصل بنا</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-border pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-muted-foreground text-sm mb-4 md:mb-0">
            &copy; {new Date().getFullYear()} StyleLoop. جميع الحقوق محفوظة.
          </p>
          <div className="flex space-x-4 space-x-reverse text-sm">
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">سياسة الخصوصية</a>
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">الشروط والأحكام</a>
          </div>
        </div>
      </div>
    </footer>
  );
}