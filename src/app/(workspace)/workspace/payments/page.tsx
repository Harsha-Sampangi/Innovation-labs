import { getGlobalPayments } from '@/lib/actions/workspace-access';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CreditCard, FileText } from 'lucide-react';
import Link from 'next/link';

export default async function PaymentsPage() {
  const { data, error, role } = await getGlobalPayments();

  if (error || !data) {
    return <div className="p-8 text-destructive">Failed to load billing info.</div>;
  }

  // Hide billing for freelancers based on constraints
  if (role === 'freelancer') {
    return (
      <div className="p-8 text-center text-muted-foreground mt-10">
        You do not have access to billing information.
      </div>
    );
  }

  const hasItems = data.quotations.length > 0 || data.payments.length > 0;

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2 mb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Payments & Quotations</h2>
          <p className="text-muted-foreground">Manage your invoices, receipts, and billing history.</p>
        </div>
      </div>
      
      {!hasItems ? (
        <Card className="border-dashed bg-muted/30">
          <CardContent className="flex flex-col items-center justify-center py-24 text-center space-y-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <CreditCard className="h-8 w-8" />
            </div>
            <CardTitle className="text-2xl">No Billing History</CardTitle>
            <CardDescription className="max-w-md text-base">
              You don't have any quotations or payments yet.
            </CardDescription>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5" /> Quotations
            </h3>
            <div className="space-y-4">
              {data.quotations.length === 0 ? (
                <p className="text-muted-foreground text-sm">No quotations found.</p>
              ) : (
                data.quotations.map((quote: any) => (
                  <Link key={quote.id} href={`/workspace/projects/${quote.project_id}/payments`} className="block">
                    <Card className="hover:bg-muted/50 transition-colors">
                      <CardContent className="p-4 flex justify-between items-center">
                        <div>
                          <p className="font-medium">{quote.projects?.project_name}</p>
                          <p className="text-sm text-muted-foreground">Status: <span className="capitalize">{quote.status.replace('_', ' ')}</span></p>
                        </div>
                        <div className="text-lg font-bold">${quote.amount.toLocaleString()}</div>
                      </CardContent>
                    </Card>
                  </Link>
                ))
              )}
            </div>
          </div>

          <div>
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <CreditCard className="h-5 w-5" /> Payments
            </h3>
            <div className="space-y-4">
              {data.payments.length === 0 ? (
                <p className="text-muted-foreground text-sm">No payments found.</p>
              ) : (
                data.payments.map((payment: any) => (
                  <Link key={payment.id} href={`/workspace/projects/${payment.project_id}/payments`} className="block">
                    <Card className="hover:bg-muted/50 transition-colors">
                      <CardContent className="p-4 flex justify-between items-center">
                        <div>
                          <p className="font-medium">{payment.projects?.project_name}</p>
                          <p className="text-sm text-muted-foreground">Status: <span className="capitalize">{payment.status}</span></p>
                        </div>
                        <div className="text-lg font-bold text-emerald-600">${payment.amount.toLocaleString()}</div>
                      </CardContent>
                    </Card>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
