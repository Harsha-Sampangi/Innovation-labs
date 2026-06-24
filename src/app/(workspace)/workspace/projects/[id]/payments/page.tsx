import { getProjectDetails } from '@/lib/actions/workspace';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Receipt, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export const metadata = {
  title: 'Payments & Quotations | Innovation Labs',
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default async function PaymentsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data, error } = await getProjectDetails(id);

  if (error || !data) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center text-center">
        <p className="text-destructive">Failed to load payments: {error}</p>
      </div>
    );
  }

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const project = data.project as any;
  const quotations = data.quotations as any[];
  /* eslint-enable @typescript-eslint/no-explicit-any */
  
  // In a real app we'd fetch payments from a payments table. 
  // For now, based on the schema, quotations represent the cost.
  
  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-4 mb-2">
          <Link href={`/workspace/projects/${project.id}`} className="text-muted-foreground hover:text-primary transition-colors text-sm">
            ← Back to Project
          </Link>
        </div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">Quotations & Payments</h1>
        <p className="text-muted-foreground mt-2">Manage financials for {project.project_name}.</p>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-8">
          <h2 className="font-heading text-xl font-bold">Quotations</h2>
          
          {quotations.length === 0 ? (
            <Card className="border-dashed bg-muted/50">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Receipt className="h-8 w-8 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No quotations generated yet.</p>
              </CardContent>
            </Card>
          ) : (
            quotations.map((quote) => (
              <Card key={quote.id}>
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <CardTitle className="text-lg">Quotation #{quote.id.substring(0, 8)}</CardTitle>
                    <Badge 
                      variant={quote.status === 'approved' ? 'default' : quote.status === 'rejected' ? 'destructive' : 'secondary'}
                      className="capitalize"
                    >
                      {quote.status}
                    </Badge>
                  </div>
                  <CardDescription>
                    Generated on {new Date(quote.created_at).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {quote.breakdown && quote.breakdown.length > 0 ? (
                      <div className="rounded-md border">
                        <table className="w-full text-sm">
                          <tbody>
                            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                            {quote.breakdown.map((item: any, i: number) => (
                              <tr key={i} className="border-b last:border-0">
                                <td className="p-3 text-muted-foreground">{item.item}</td>
                                <td className="p-3 text-right font-medium">{formatCurrency(item.amount)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">No breakdown provided.</p>
                    )}
                    
                    <div className="flex justify-between items-center p-3 bg-muted rounded-md font-medium">
                      <span>Total Amount</span>
                      <span className="text-lg">{formatCurrency(quote.amount)}</span>
                    </div>

                    {quote.notes && (
                      <div className="text-sm bg-blue-50 dark:bg-blue-950/30 p-3 rounded-md text-blue-800 dark:text-blue-200">
                        <p className="font-semibold mb-1">Notes</p>
                        <p>{quote.notes}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
                {quote.status === 'sent' && (
                  <CardFooter className="flex gap-4 border-t pt-4">
                    <Button className="w-full">Accept Quotation</Button>
                    <Button variant="outline" className="w-full text-destructive hover:text-destructive">Request Revision</Button>
                  </CardFooter>
                )}
              </Card>
            ))
          )}
        </div>

        <div className="space-y-8">
          <h2 className="font-heading text-xl font-bold">Payments History</h2>
          
          <Card>
            <CardHeader>
              <CardTitle>Manual Payment Instructions</CardTitle>
              <CardDescription>
                Currently, all payments are processed manually.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border p-4 space-y-4">
                <div className="flex gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-500 shrink-0" />
                  <div className="text-sm">
                    <p className="font-medium">How to make a payment</p>
                    <p className="text-muted-foreground mt-1">
                      Please use the UPI ID or Bank Details provided by our team in the project messages. Once paid, please inform the team and upload the receipt if requested.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
