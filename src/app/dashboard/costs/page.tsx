export const dynamic = "force-dynamic";

import { createClient } from "@/lib/supabase/server";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge, categoryColors } from "@/components/ui/badge";
import { AddCostForm } from "@/components/dashboard/add-cost-form";
import { CostList } from "@/components/dashboard/cost-list";
import type { Cost } from "@/lib/types";

export default async function CostsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: costs } = await supabase
    .from("costs")
    .select("*, profiles:added_by(display_name)")
    .order("date_spent", { ascending: false });

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, display_name");

  const allCosts = (costs as Cost[]) ?? [];
  const totalSpent = allCosts.reduce((sum, c) => sum + Number(c.amount), 0);

  const categoryBreakdown: Record<string, number> = {};
  allCosts.forEach((c) => {
    categoryBreakdown[c.category] =
      (categoryBreakdown[c.category] || 0) + Number(c.amount);
  });

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-gray-900">Cost Tracker</h1>

      <Card>
        <CardHeader title="Summary" />
        <p className="text-2xl font-bold text-gray-900">
          &euro;{totalSpent.toLocaleString("en-IE", { minimumFractionDigits: 2 })}
        </p>
        <p className="text-sm text-gray-500 mb-3">Total spent to date</p>
        {Object.keys(categoryBreakdown).length > 0 && (
          <div className="flex flex-wrap gap-2">
            {Object.entries(categoryBreakdown)
              .sort((a, b) => b[1] - a[1])
              .map(([cat, amount]) => (
                <Badge key={cat} variant={categoryColors[cat]}>
                  {cat}: &euro;{amount.toFixed(2)}
                </Badge>
              ))}
          </div>
        )}
      </Card>

      <AddCostForm />

      <CostList costs={allCosts} userId={user!.id} />
    </div>
  );
}
