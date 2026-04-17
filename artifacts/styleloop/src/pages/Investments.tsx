import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useListPortfolios, useGetMyInvestments, investInPortfolio, getGetMyInvestmentsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { TrendingUp, Wallet, Lock, Users, Calendar } from "lucide-react";

const riskColor: Record<string, string> = {
  low: "bg-green-100 text-green-800",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-red-100 text-red-800",
};

export default function Investments() {
  return <Layout><InvestmentsBody /></Layout>;
}

export function InvestmentsBody() {
  const { data: portfolios = [], isLoading } = useListPortfolios({ query: { queryKey: ["/api/portfolios"] } });
  const { data: investments = [] } = useGetMyInvestments({ query: { queryKey: ["/api/investments"] } });
  const [selected, setSelected] = useState<typeof portfolios[number] | null>(null);
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();
  const qc = useQueryClient();

  const totalInvested = investments.reduce((s, i) => s + Number(i.amountInvested), 0);
  const totalCurrent = investments.reduce((s, i) => s + Number(i.currentValue), 0);

  async function handleInvest() {
    if (!selected) return;
    const amt = Number(amount);
    if (!amt || amt < Number(selected.minInvestment) || amt > Number(selected.maxInvestment)) {
      toast({ title: "خطأ", description: `المبلغ بين ${selected.minInvestment} و ${selected.maxInvestment} ر.ع`, variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      await investInPortfolio(selected.id, { amount: amt });
      toast({ title: "تم الاستثمار", description: `استثمرت ${amt} ر.ع في ${selected.name}` });
      setSelected(null);
      setAmount("");
      qc.invalidateQueries({ queryKey: getGetMyInvestmentsQueryKey() });
      qc.invalidateQueries({ queryKey: ["/api/investments"] });
    } catch (e: unknown) {
      toast({ title: "فشل الاستثمار", description: e instanceof Error ? e.message : "خطأ غير متوقع", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="container mx-auto px-0 py-0 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-black text-primary mb-2" data-testid="text-investments-title">محافظ الاستثمار</h1>
          <p className="text-muted-foreground">استثمري في نمو منصة StyleLoop واحصلي على عوائد ربحية</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card data-testid="card-stat-invested">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Wallet className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">إجمالي المستثمر</p>
                  <p className="text-2xl font-bold">{totalInvested.toFixed(2)} ر.ع</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="card-stat-current">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-sm text-muted-foreground">القيمة الحالية</p>
                  <p className="text-2xl font-bold">{totalCurrent.toFixed(2)} ر.ع</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="card-stat-count">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Users className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-sm text-muted-foreground">عدد الاستثمارات</p>
                  <p className="text-2xl font-bold">{investments.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <h2 className="text-2xl font-bold mb-4">المحافظ المتاحة</h2>
        {isLoading ? (
          <p>جاري التحميل...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {portfolios.map((p) => (
              <Card key={p.id} className="hover-elevate" data-testid={`card-portfolio-${p.id}`} style={{ borderTop: `4px solid ${p.color}` }}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <span className="text-3xl">{p.icon}</span>
                      <span>{p.name}</span>
                    </CardTitle>
                    <Badge className={riskColor[p.riskLevel] || ""}>{p.riskLevelAr}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">{p.targetAudience}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm">{p.description}</p>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-green-600" />
                      <span>{p.expectedReturnMin}-{p.expectedReturnMax}% {p.returnUnit === "percent_monthly" ? "شهرياً" : "سنوياً"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Wallet className="h-4 w-4 text-primary" />
                      <span>من {p.minInvestment} إلى {p.maxInvestment} ر.ع</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4 text-muted-foreground" />
                      <span>{p.lockPeriodDays > 0 ? `${p.lockPeriodDays} يوم اقفال` : "بدون اقفال"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span>{p.currentContributors}/{p.maxContributors} مشارك</span>
                    </div>
                  </div>
                  <Button className="w-full" onClick={() => { setSelected(p); setAmount(String(p.minInvestment)); }} data-testid={`button-invest-${p.id}`}>
                    استثمر الآن
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {investments.length > 0 && (
          <>
            <h2 className="text-2xl font-bold mb-4">استثماراتي</h2>
            <div className="space-y-3">
              {investments.map((inv) => (
                <Card key={inv.id} data-testid={`card-investment-${inv.id}`}>
                  <CardContent className="p-4 flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{inv.portfolioIcon}</span>
                      <div>
                        <p className="font-bold">{inv.portfolioName}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(inv.investedAt).toLocaleDateString("ar-EG")}
                        </p>
                      </div>
                    </div>
                    <div className="text-left">
                      <p className="text-sm text-muted-foreground">المستثمر / الحالي</p>
                      <p className="font-bold">{Number(inv.amountInvested).toFixed(2)} → {Number(inv.currentValue).toFixed(2)} ر.ع</p>
                    </div>
                    <Badge>{inv.status === "active" ? "نشط" : inv.status}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}

        <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
          <DialogContent dir="rtl">
            <DialogHeader>
              <DialogTitle>الاستثمار في {selected?.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <p className="text-sm text-muted-foreground">المبلغ بين {selected?.minInvestment} و {selected?.maxInvestment} ر.ع</p>
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="المبلغ بالريال العماني"
                data-testid="input-invest-amount"
              />
              <p className="text-sm">العائد المتوقع: {selected?.expectedReturnMin}-{selected?.expectedReturnMax}% {selected?.returnUnit === "percent_monthly" ? "شهرياً" : "سنوياً"}</p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelected(null)}>إلغاء</Button>
              <Button onClick={handleInvest} disabled={busy} data-testid="button-confirm-invest">
                {busy ? "جاري..." : "تأكيد الاستثمار"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
