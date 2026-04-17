import { Link, useLocation } from "wouter";
import { Search, ShoppingBag, User, Menu, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useGetCart } from "@workspace/api-client-react";

export function Navbar() {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const { data: cart } = useGetCart({
    query: {
      queryKey: ["/api/cart"]
    }
  });

  const cartItemsCount = cart?.items?.length || 0;

  const navLinks = [
    { name: "الرئيسية", href: "/" },
    { name: "المتجر", href: "/products" },
    { name: "بيع ملابسك", href: "/sell" },
    { name: "الاستثمار", href: "/investments" },
    { name: "نقاط الولاء", href: "/loyalty" },
    { name: "الإحالات", href: "/referrals" },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2" data-testid="link-home-logo">
              <Sparkles className="h-6 w-6 text-primary" />
              <span className="text-2xl font-black text-primary tracking-tight">StyleLoop</span>
            </Link>
            
            <div className="hidden md:block ms-10">
              <div className="flex items-baseline space-x-4 space-x-reverse">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      location === link.href || (location.startsWith(link.href) && link.href !== "/")
                        ? "bg-primary/10 text-primary"
                        : "text-foreground/70 hover:bg-muted hover:text-foreground"
                    }`}
                    data-testid={`link-nav-${link.href.replace("/", "") || "home"}`}
                  >
                    {link.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          
          <div className="hidden md:flex items-center space-x-4 space-x-reverse">
            <div className="relative group">
              <Search className="h-5 w-5 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2" />
              <input 
                type="search" 
                placeholder="ابحثي عن الماركات، الفئات..." 
                className="w-64 bg-muted/50 border-none rounded-full py-2 pr-10 pl-4 text-sm focus:ring-1 focus:ring-primary focus:outline-none transition-all"
                data-testid="input-global-search"
              />
            </div>
            
            <Link href="/cart" className="relative p-2 text-foreground/70 hover:text-primary transition-colors" data-testid="link-nav-cart">
              <ShoppingBag className="h-5 w-5" />
              {cartItemsCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {cartItemsCount}
                </span>
              )}
            </Link>
            
            <Link href="/dashboard" data-testid="link-nav-dashboard">
              <Button variant="ghost" size="icon" className="rounded-full">
                <User className="h-5 w-5" />
              </Button>
            </Link>
          </div>
          
          <div className="flex md:hidden items-center space-x-2 space-x-reverse">
            <Link href="/cart" className="relative p-2 text-foreground/70 hover:text-primary transition-colors" data-testid="link-mobile-cart">
              <ShoppingBag className="h-5 w-5" />
              {cartItemsCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {cartItemsCount}
                </span>
              )}
            </Link>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden border-t bg-background">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-md text-base font-medium ${
                  location === link.href || (location.startsWith(link.href) && link.href !== "/")
                    ? "bg-primary/10 text-primary"
                    : "text-foreground/70 hover:bg-muted hover:text-foreground"
                }`}
                data-testid={`link-mobile-nav-${link.href.replace("/", "") || "home"}`}
              >
                {link.name}
              </Link>
            ))}
            <Link 
              href="/dashboard" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-foreground/70 hover:bg-muted hover:text-foreground"
              data-testid="link-mobile-nav-dashboard"
            >
              حسابي
            </Link>
            <div className="px-3 py-2">
              <div className="relative">
                <Search className="h-5 w-5 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2" />
                <input 
                  type="search" 
                  placeholder="بحث..." 
                  className="w-full bg-muted border-none rounded-md py-2 pr-10 pl-4 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
                  data-testid="input-mobile-search"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}