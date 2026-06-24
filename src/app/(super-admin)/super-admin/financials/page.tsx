import { requireAdminRole } from '@/lib/auth/helpers';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign } from 'lucide-react';

export const metadata = {
  title: 'Financials | Innovation Labs',
};

export default async function SuperAdminFinancialsPage() {
  await requireAdminRole();

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2 mb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Financials</h2>
          <p className="text-muted-foreground">Monitor platform revenue, payouts, and billing performance.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$0.00</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Financial Records</CardTitle>
          <CardDescription>Detailed financial data and reporting tools will appear here.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center p-12 text-center border-t">
          <div className="rounded-full bg-primary/10 p-4 mb-4">
            <DollarSign className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Financials Under Construction</h3>
          <p className="text-muted-foreground max-w-sm">
            We are integrating payment gateways and reporting systems to display global financial data.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
