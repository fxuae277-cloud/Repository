import { useLocation } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  useGetDashboardStats, 
  useGetWallet, 
  useListMyListings, 
  useGetTransactions,
  useGetSizeMatches,
  useGetTryOnHistory
} from "@workspace/api-client-react";
import { 
  ShoppingBag, 
  Wallet, 
  Tag, 
  Ruler, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight,
  Clock,
  Sparkles,
  Star,
  Users,
  PiggyBank
} from "lucide-react";
import { InvestmentsBody } from "./Investments";
import { LoyaltyBody } from "./Loyalty";
import { ReferralsBody } from "./Referrals";

export default function Dashboard() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const defaultTab = searchParams.get("tab") || "overview";

  // Fetch data
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats({ query: { queryKey: ["/api/dashboard/stats"] } });
  const { data: wallet, isLoading: walletLoading } = useGetWallet({ query: { queryKey: ["/api/wallet"] } });
  const { data: listings, isLoading: listingsLoading } = useListMyListings({ query: { queryKey: ["/api/listings"] } });
  const { data: transactions, isLoading: transactionsLoading } = useGetTransactions({ query: { queryKey: ["/api/transactions"] } });
  const { data: matches, isLoading: matchesLoading } = useGetSizeMatches({ query: { queryKey: ["/api/size-matches"] } });

  return (
    <Layout>
      <div className="bg-primary/5 py-8 border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold mb-2">أهلاً بكِ في حسابك</h1>
          <p className="text-muted-foreground">تابعي نشاطك، مبيعاتك، والقطع المناسبة لمقاساتك.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <Tabs defaultValue={defaultTab} className="space-y-8">
          <TabsList className="bg-muted/50 w-full sm:w-auto overflow-x-auto flex-nowrap justify-start h-auto p-1 rounded-xl scrollbar-hide">
            <TabsTrigger value="overview" className="rounded-lg px-6 py-2.5 whitespace-nowrap data-[state=active]:shadow-sm">نظرة عامة</TabsTrigger>
            <TabsTrigger value="wallet" className="rounded-lg px-6 py-2.5 whitespace-nowrap data-[state=active]:shadow-sm">المحفظة</TabsTrigger>
            <TabsTrigger value="my-listings" className="rounded-lg px-6 py-2.5 whitespace-nowrap data-[state=active]:shadow-sm">معروضاتي</TabsTrigger>
            <TabsTrigger value="matches" className="rounded-lg px-6 py-2.5 whitespace-nowrap data-[state=active]:shadow-sm flex items-center gap-1">
              مختارات لكِ <Sparkles className="w-3 h-3 text-primary" />
            </TabsTrigger>
            <TabsTrigger value="investments" className="rounded-lg px-6 py-2.5 whitespace-nowrap data-[state=active]:shadow-sm flex items-center gap-1">
              <PiggyBank className="w-3.5 h-3.5" /> الاستثمار
            </TabsTrigger>
            <TabsTrigger value="loyalty" className="rounded-lg px-6 py-2.5 whitespace-nowrap data-[state=active]:shadow-sm flex items-center gap-1">
              <Star className="w-3.5 h-3.5" /> الولاء
            </TabsTrigger>
            <TabsTrigger value="referrals" className="rounded-lg px-6 py-2.5 whitespace-nowrap data-[state=active]:shadow-sm flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> الإحالات
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6 animate-in fade-in duration-500">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {statsLoading ? (
                Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)
              ) : stats ? (
                <>
                  <StatCard 
                    title="الرصيد المتاح" 
                    value={`${wallet?.totalBalance || 0} ر.س`} 
                    icon={Wallet} 
                    trend="+12%" 
                    trendUp={true} 
                  />
                  <StatCard 
                    title="إجمالي المبيعات" 
                    value={`${stats.totalSalesAmount} ر.س`} 
                    icon={TrendingUp} 
                    trend={`${stats.salesChangePercent > 0 ? '+' : ''}${stats.salesChangePercent}%`} 
                    trendUp={stats.salesChangePercent >= 0} 
                  />
                  <StatCard 
                    title="القطع المعروضة" 
                    value={stats.activeListings.toString()} 
                    icon={Tag} 
                    trend={`${stats.weeklyListingsChange > 0 ? '+' : ''}${stats.weeklyListingsChange} هذا الأسبوع`} 
                    trendUp={stats.weeklyListingsChange >= 0} 
                  />
                  <StatCard 
                    title="دقة المقاسات" 
                    value={`${stats.averageMatchPercent}%`} 
                    icon={Ruler} 
                    trend="ممتاز" 
                    trendUp={true} 
                    highlight
                  />
                </>
              ) : null}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recent Activity */}
              <Card className="lg:col-span-2 border-none shadow-md">
                <CardHeader className="border-b">
                  <CardTitle className="text-lg flex justify-between items-center">
                    <span>أحدث العمليات</span>
                    <Button variant="ghost" size="sm" onClick={() => document.querySelector('[data-value="wallet"]')?.dispatchEvent(new MouseEvent('click'))}>عرض الكل</Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  {transactionsLoading ? (
                    <div className="p-6 space-y-4">
                      {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
                    </div>
                  ) : transactions && transactions.length > 0 ? (
                    <div className="divide-y">
                      {transactions.slice(0, 4).map((tx) => (
                        <div key={tx.id} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                          <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              tx.type === 'sale' ? 'bg-green-100 text-green-600' :
                              tx.type === 'bonus' ? 'bg-yellow-100 text-yellow-600' :
                              'bg-primary/10 text-primary'
                            }`}>
                              {tx.type === 'sale' ? <ArrowUpRight className="w-5 h-5" /> :
                               tx.type === 'bonus' ? <Sparkles className="w-5 h-5" /> :
                               <ArrowDownRight className="w-5 h-5" />}
                            </div>
                            <div>
                              <p className="font-medium">{tx.description}</p>
                              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                                <Clock className="w-3 h-3" /> {new Date(tx.createdAt).toLocaleDateString('ar-SA')}
                              </p>
                            </div>
                          </div>
                          <span className={`font-bold ${tx.type === 'withdrawal' || tx.type === 'purchase' ? 'text-foreground' : 'text-green-600'}`}>
                            {tx.type === 'withdrawal' || tx.type === 'purchase' ? '-' : '+'}{tx.amount} ر.س
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-muted-foreground">لا توجد عمليات سابقة.</div>
                  )}
                </CardContent>
              </Card>

              {/* Recommended Matches */}
              <Card className="border-none shadow-md bg-gradient-to-b from-primary/5 to-background">
                <CardHeader className="border-b border-primary/10">
                  <CardTitle className="text-lg flex items-center gap-2 text-primary">
                    <Sparkles className="w-5 h-5" /> مقترحات مثالية لكِ
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                  {matchesLoading ? (
                    Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)
                  ) : matches && matches.length > 0 ? (
                    matches.slice(0, 3).map((match) => (
                      <div key={match.productId} className="flex gap-3 items-center cursor-pointer group" onClick={() => setLocation(`/products?id=${match.productId}`)}>
                        <div className="w-16 h-16 rounded-md overflow-hidden bg-muted">
                          <img src={match.imageUrl} alt={match.productName} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs text-muted-foreground">{match.brand}</p>
                          <p className="font-bold text-sm line-clamp-1 group-hover:text-primary transition-colors">{match.productName}</p>
                          <p className="font-medium mt-1">{match.price} ر.س</p>
                        </div>
                        <div className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold px-2 py-1 rounded">
                          {match.matchPercent}%
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6">
                      <p className="text-muted-foreground text-sm mb-4">أضيفي مقاساتك لنقترح لكِ أفضل القطع.</p>
                      <Button variant="outline" size="sm" onClick={() => setLocation("/register")}>إضافة المقاسات</Button>
                    </div>
                  )}
                  <Button variant="ghost" className="w-full text-primary" onClick={() => document.querySelector('[data-value="matches"]')?.dispatchEvent(new MouseEvent('click'))}>
                    عرض المزيد
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Wallet Tab */}
          <TabsContent value="wallet" className="space-y-6 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-none shadow-md bg-primary text-primary-foreground overflow-hidden relative">
                <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-x-1/2 -translate-y-1/2"></div>
                <div className="absolute bottom-0 right-0 w-32 h-32 bg-black/10 rounded-full blur-2xl translate-x-1/2 translate-y-1/2"></div>
                <CardContent className="p-8 relative z-10">
                  <p className="text-primary-foreground/80 mb-2">إجمالي الرصيد</p>
                  <h2 className="text-4xl font-black mb-6">{wallet?.totalBalance || 0} ر.س</h2>
                  <div className="flex gap-3">
                    <Button className="bg-white text-primary hover:bg-white/90 flex-1">سحب للبنك</Button>
                    <Button variant="outline" className="border-white/30 text-white hover:bg-white/10 flex-1">تعبئة رصيد</Button>
                  </div>
                </CardContent>
              </Card>

              <div className="md:col-span-2 grid grid-cols-2 gap-4">
                <Card className="border-none shadow-sm">
                  <CardContent className="p-6 flex flex-col justify-center h-full">
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-3">
                      <ArrowDownRight className="w-5 h-5" />
                    </div>
                    <p className="text-muted-foreground text-sm mb-1">رصيد قابل للسحب (كاش)</p>
                    <p className="text-2xl font-bold">{wallet?.cashBalance || 0} ر.س</p>
                  </CardContent>
                </Card>
                <Card className="border-none shadow-sm">
                  <CardContent className="p-6 flex flex-col justify-center h-full">
                    <div className="w-10 h-10 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center mb-3">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <p className="text-muted-foreground text-sm mb-1">رصيد بونص (للمشتريات)</p>
                    <p className="text-2xl font-bold">{wallet?.bonusBalance || 0} ر.س</p>
                  </CardContent>
                </Card>
              </div>
            </div>

            <h3 className="text-xl font-bold mt-8 mb-4">سجل العمليات</h3>
            <Card className="border-none shadow-md">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-right">
                  <thead className="bg-muted/50 text-muted-foreground border-b">
                    <tr>
                      <th className="px-6 py-4 font-medium">التاريخ</th>
                      <th className="px-6 py-4 font-medium">النوع</th>
                      <th className="px-6 py-4 font-medium">الوصف</th>
                      <th className="px-6 py-4 font-medium">المبلغ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {transactionsLoading ? (
                      <tr><td colSpan={4} className="p-4"><Skeleton className="h-10 w-full" /></td></tr>
                    ) : transactions?.map((tx) => (
                      <tr key={tx.id} className="hover:bg-muted/20">
                        <td className="px-6 py-4">{new Date(tx.createdAt).toLocaleDateString('ar-SA')}</td>
                        <td className="px-6 py-4">
                          <Badge variant={tx.type === 'sale' ? 'default' : tx.type === 'bonus' ? 'secondary' : 'outline'}>
                            {tx.type === 'sale' ? 'مبيعات' : tx.type === 'bonus' ? 'مكافأة' : tx.type === 'purchase' ? 'مشتريات' : 'سحب'}
                          </Badge>
                        </td>
                        <td className="px-6 py-4">{tx.description}</td>
                        <td className={`px-6 py-4 font-bold ${tx.type === 'withdrawal' || tx.type === 'purchase' ? 'text-foreground' : 'text-green-600'}`}>
                          {tx.type === 'withdrawal' || tx.type === 'purchase' ? '-' : '+'}{tx.amount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </TabsContent>

          {/* My Listings Tab */}
          <TabsContent value="my-listings" className="space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold">القطع المعروضة للبيع</h3>
              <Button onClick={() => setLocation("/sell")} className="gap-2">
                <Tag className="w-4 h-4" /> عرض قطعة جديدة
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {listingsLoading ? (
                Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)
              ) : listings && listings.length > 0 ? (
                listings.map((item) => (
                  <Card key={item.id} className="border-none shadow-md overflow-hidden relative group">
                    <div className="aspect-[4/5] bg-muted relative">
                      <img src={item.imageUrl} alt={item.brand} className="w-full h-full object-cover" />
                      <div className="absolute top-2 right-2 flex flex-col gap-2">
                        <Badge className={`${
                          item.status === 'active' ? 'bg-blue-500' : 
                          item.status === 'sold' ? 'bg-green-500' : 'bg-yellow-500 text-yellow-950'
                        } border-none`}>
                          {item.status === 'active' ? 'نشط' : item.status === 'sold' ? 'مباع' : 'قيد المراجعة'}
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="text-xs text-muted-foreground font-medium uppercase">{item.brand}</p>
                          <p className="font-bold">{item.suggestedPrice} ر.س</p>
                        </div>
                        <Badge variant="outline">{item.size}</Badge>
                      </div>
                      
                      {item.status === 'active' && (
                        <div className="mt-4 flex gap-2">
                          <Button variant="outline" size="sm" className="flex-1 text-xs h-8">تعديل السعر</Button>
                          <Button variant="outline" size="sm" className="text-xs h-8 text-destructive border-destructive hover:bg-destructive/10">حذف</Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="col-span-full py-16 text-center bg-muted/20 rounded-2xl border border-dashed">
                  <Tag className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-bold mb-2">لا توجد قطع معروضة</h3>
                  <p className="text-muted-foreground mb-6">ابدأي ببيع الملابس التي لا تحتاجينها واحصلي على المال أو رصيد المتجر.</p>
                  <Button onClick={() => setLocation("/sell")}>ابدأي الآن</Button>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Size Matches Tab */}
          <TabsContent value="matches" className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-xl font-bold mb-2 flex items-center gap-2 text-primary">
                  <Sparkles className="w-5 h-5" /> اختيارات الذكاء الاصطناعي لكِ
                </h3>
                <p className="text-muted-foreground max-w-xl">
                  بناءً على ملف مقاساتك، قمنا بالبحث في المتجر واستخراج القطع التي تناسب جسمك بدقة تفوق 90%. تسوقي بثقة!
                </p>
              </div>
              <Button variant="outline" onClick={() => setLocation("/register")}>
                تحديث مقاساتي
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {matchesLoading ? (
                Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-xl" />)
              ) : matches && matches.length > 0 ? (
                matches.map((match) => (
                  <Card key={match.productId} className="border-none shadow-sm hover:shadow-md transition-shadow overflow-hidden group cursor-pointer" onClick={() => setLocation(`/products?id=${match.productId}`)}>
                    <div className="aspect-[3/4] relative overflow-hidden bg-muted">
                      <img src={match.imageUrl} alt={match.productName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute top-3 left-3 bg-green-100/90 dark:bg-green-900/80 backdrop-blur-sm text-green-700 dark:text-green-300 text-xs font-bold px-3 py-1.5 rounded-md shadow-sm border border-green-200 dark:border-green-800 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        تطابق {match.matchPercent}%
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <p className="text-xs text-muted-foreground uppercase">{match.brand}</p>
                      <h3 className="font-bold line-clamp-1 mb-1 group-hover:text-primary transition-colors">{match.productName}</h3>
                      <div className="flex justify-between items-center mt-2">
                        <span className="font-bold">{match.price} ر.س</span>
                        <Badge variant="outline" className="text-xs">{match.size}</Badge>
                      </div>
                      {match.note && <p className="text-xs text-muted-foreground mt-3 bg-muted p-2 rounded">{match.note}</p>}
                    </CardContent>
                  </Card>
                ))
              ) : null}
            </div>
          </TabsContent>

          <TabsContent value="investments" className="space-y-6 animate-in fade-in duration-500">
            <InvestmentsBody />
          </TabsContent>

          <TabsContent value="loyalty" className="space-y-6 animate-in fade-in duration-500">
            <LoyaltyBody />
          </TabsContent>

          <TabsContent value="referrals" className="space-y-6 animate-in fade-in duration-500">
            <ReferralsBody />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}

function StatCard({ title, value, icon: Icon, trend, trendUp, highlight = false }: { title: string, value: string, icon: any, trend: string, trendUp: boolean, highlight?: boolean }) {
  return (
    <Card className={`border-none shadow-sm ${highlight ? 'bg-primary text-primary-foreground relative overflow-hidden' : ''}`}>
      {highlight && (
        <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
      )}
      <CardContent className="p-6 relative z-10">
        <div className="flex justify-between items-start mb-4">
          <p className={`text-sm font-medium ${highlight ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>{title}</p>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${highlight ? 'bg-white/20' : 'bg-primary/10 text-primary'}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
        <h3 className="text-3xl font-black mb-2">{value}</h3>
        <p className={`text-xs font-bold flex items-center gap-1 ${
          highlight ? 'text-primary-foreground/90' : 
          trendUp ? 'text-green-600' : 'text-destructive'
        }`}>
          {trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {trend}
        </p>
      </CardContent>
    </Card>
  );
}