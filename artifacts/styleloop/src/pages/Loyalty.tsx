import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useGetLoyalty, convertPointsToCash, getGetLoyaltyQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Star, ArrowUpCircle, ArrowDownCircle, Gift } from "lucide-react";

export default function Loyalty() {
  return <Layout><LoyaltyBody /></Layout>;
}

export function LoyaltyBody() {
  const { data, isLoading, isError } = useGetLoyalty({ query: { queryKey: ["/api/loyalty"] } });
  const [convertOpen, setConvertOpen] = useState(false);
  const [pts, setPts] = useState("100");
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();
  const qc = useQueryClient();

  async function handleConvert() {
    const n = Number(pts);
    if (!n || n < 100 || n % 100 !== 0) {
      toast({ title: "خطأ", description: "النقاط يجب أن تكون مضاعفات 100", variant: "destructive" });
      return;
    }
    if (data && n > data.points) {
      toast({ title: "خطأ", description: "نقاط غير كافية", variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      await convertPointsToCash({ points: n });
      toast({ title: "تم التحويل", description: `حُوّلت ${n} نقطة إلى ${(n / 100 * 0.5).toFixed(2)} ر.ع` });
      setConvertOpen(false);
      qc.invalidateQueries({ queryKey: getGetLoyaltyQueryKey() });
      qc.invalidateQueries({ queryKey: ["/api/loyalty"] });
    } catch (e: unknown) {
      toast({ title: "فشل التحويل", description: e instanceof Error ? e.message : "خطأ", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  if (isLoading) return <div className="container mx-auto p-8">جاري التحميل...</div>;
  if (isError || !data) return <div className="container mx-auto p-8 text-red-600">تعذّر تحميل بيانات الولاء، حاولي لاحقاً</div>;

  return (
    <>
      <div className="container mx-auto px-0 py-0 max-w-5xl">
        <div className="mb-8">
          <h1 className="text-4xl font-black text-primary mb-2" data-testid="text-loyalty-title">نقاط الولاء</h1>
          <p className="text-muted-foreground">اربحي نقاط من كل تفاعل وحوّليها لرصيد أو خصومات</p>
        </div>

        <Card className="mb-6 bg-gradient-to-br from-primary/10 to-primary/5">
          <CardContent className="p-8 text-center">
            <div className="text-6xl mb-2">{data.level.icon}</div>
            <h2 className="text-2xl font-bold mb-1">{data.level.name}</h2>
            <p className="text-5xl font-black text-primary my-4" data-testid="text-points">{data.points} نقطة</p>
            {data.nextLevel && (
              <div className="max-w-md mx-auto mt-4">
                <div className="flex justify-between text-sm mb-2">
                  <span>{data.level.name}</span>
                  <span>{data.nextLevel.name} {data.nextLevel.icon}</span>
                </div>
                <Progress value={data.progressToNext} data-testid="progress-level" />
                <p className="text-xs text-muted-foreground mt-2">
                  {data.nextLevel.minPoints - data.points} نقطة للوصول إلى {data.nextLevel.name}
                </p>
              </div>
            )}
            <Button className="mt-6" onClick={() => setConvertOpen(true)} data-testid="button-convert">
              <Gift className="h-4 w-4 me-2" />
              حوّلي النقاط لرصيد
            </Button>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>المستويات</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.levels.map((l) => (
                <div key={l.id} className={`flex items-center justify-between p-3 rounded-md border ${l.id === data.level.id ? "border-primary bg-primary/5" : ""}`} data-testid={`row-level-${l.id}`}>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{l.icon}</span>
                    <div>
                      <p className="font-bold">{l.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {l.minPoints}{l.maxPoints ? ` - ${l.maxPoints}` : "+"} نقطة
                      </p>
                    </div>
                  </div>
                  {l.id === data.level.id && <Badge>الحالي</Badge>}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>سجل النقاط</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 max-h-96 overflow-y-auto">
              {data.history.length === 0 ? (
                <p className="text-muted-foreground text-sm">لا يوجد سجل بعد</p>
              ) : (
                data.history.map((h) => (
                  <div key={h.id} className="flex items-center justify-between p-2 border-b last:border-0" data-testid={`row-history-${h.id}`}>
                    <div className="flex items-center gap-2">
                      {h.direction === "in" ? <ArrowUpCircle className="h-4 w-4 text-green-600" /> : <ArrowDownCircle className="h-4 w-4 text-red-600" />}
                      <div>
                        <p className="text-sm">{h.actionAr}</p>
                        <p className="text-xs text-muted-foreground">{new Date(h.createdAt).toLocaleDateString("ar-EG")}</p>
                      </div>
                    </div>
                    <span className={`font-bold ${h.direction === "in" ? "text-green-600" : "text-red-600"}`}>
                      {h.direction === "in" ? "+" : ""}{h.points}
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <Dialog open={convertOpen} onOpenChange={setConvertOpen}>
          <DialogContent dir="rtl">
            <DialogHeader>
              <DialogTitle>تحويل النقاط لرصيد</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <p className="text-sm text-muted-foreground">كل 100 نقطة = 0.5 ر.ع رصيد</p>
              <Input type="number" step={100} value={pts} onChange={(e) => setPts(e.target.value)} data-testid="input-convert-points" />
              <p className="text-sm font-bold">ستحصلين على: {(Number(pts) / 100 * 0.5).toFixed(2)} ر.ع</p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setConvertOpen(false)}>إلغاء</Button>
              <Button onClick={handleConvert} disabled={busy} data-testid="button-confirm-convert">
                <Star className="h-4 w-4 me-2" />
                {busy ? "جاري..." : "تأكيد"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
