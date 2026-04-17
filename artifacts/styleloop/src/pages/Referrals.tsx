import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useGetReferrals } from "@workspace/api-client-react";
import { Copy, Users, Gift, Share2 } from "lucide-react";

const statusLabel: Record<string, string> = {
  signed_up: "سجّل/ت",
  first_purchase: "أول شراء",
  first_sale: "أول بيع",
};

export default function Referrals() {
  return <Layout><ReferralsBody /></Layout>;
}

export function ReferralsBody() {
  const { data, isLoading, isError } = useGetReferrals({ query: { queryKey: ["/api/referrals"] } });
  const { toast } = useToast();

  function copy(text: string, what: string) {
    navigator.clipboard.writeText(text);
    toast({ title: "تم النسخ", description: `${what} نُسخ للحافظة` });
  }

  if (isLoading) return <div className="container mx-auto p-8">جاري التحميل...</div>;
  if (isError || !data) return <div className="container mx-auto p-8 text-red-600">تعذّر تحميل بيانات الإحالات، حاولي لاحقاً</div>;

  return (
    <>
      <div className="container mx-auto px-0 py-0 max-w-5xl">
        <div className="mb-8">
          <h1 className="text-4xl font-black text-primary mb-2" data-testid="text-referrals-title">برنامج الإحالات</h1>
          <p className="text-muted-foreground">شاركي صديقاتك واربحي نقاط على كل إحالة</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card data-testid="card-stat-referrals">
            <CardContent className="p-6 flex items-center gap-3">
              <Users className="h-8 w-8 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">إجمالي الإحالات</p>
                <p className="text-2xl font-bold">{data.totalReferrals}</p>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="card-stat-points">
            <CardContent className="p-6 flex items-center gap-3">
              <Gift className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">نقاط مكتسبة</p>
                <p className="text-2xl font-bold">{data.totalPointsEarned}</p>
              </div>
            </CardContent>
          </Card>
          <Card data-testid="card-stat-rewards">
            <CardContent className="p-6 flex items-center gap-3">
              <Share2 className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">المكافأة لكل إحالة</p>
                <p className="text-2xl font-bold">50-80 نقطة</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6 bg-gradient-to-br from-primary/10 to-primary/5">
          <CardHeader>
            <CardTitle>كود الإحالة الخاص بك</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <code className="text-2xl font-bold bg-background px-4 py-2 rounded-md flex-1 text-center" data-testid="text-referral-code">
                {data.code}
              </code>
              <Button onClick={() => copy(data.code, "الكود")} data-testid="button-copy-code">
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <code className="text-sm bg-background px-4 py-2 rounded-md flex-1 truncate" data-testid="text-referral-link">
                {data.link}
              </code>
              <Button onClick={() => copy(data.link, "الرابط")} data-testid="button-copy-link">
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>كيف يعمل البرنامج؟</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal list-inside space-y-2 text-sm">
              <li>شاركي كود الإحالة أو الرابط مع صديقاتك</li>
              <li>عندما تسجّل صديقتك تربحين <strong>50 نقطة</strong></li>
              <li>عند أول شراء لها تحصلين على <strong>30 نقطة إضافية</strong></li>
              <li>عند أول بيع لها تحصلين على <strong>20 نقطة إضافية</strong></li>
            </ol>
          </CardContent>
        </Card>

        <h2 className="text-2xl font-bold mt-8 mb-4">سجل الإحالات</h2>
        {data.history.length === 0 ? (
          <Card><CardContent className="p-8 text-center text-muted-foreground">لم تقومي بأي إحالة بعد</CardContent></Card>
        ) : (
          <div className="space-y-2">
            {data.history.map((r) => (
              <Card key={r.id} data-testid={`card-referral-${r.id}`}>
                <CardContent className="p-4 flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <p className="font-bold">{r.referredName}</p>
                    <p className="text-xs text-muted-foreground">{new Date(r.createdAt).toLocaleDateString("ar-EG")}</p>
                  </div>
                  <Badge variant="outline">{statusLabel[r.status] || r.status}</Badge>
                  <span className="font-bold text-green-600">+{r.pointsAwarded} نقطة</span>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
