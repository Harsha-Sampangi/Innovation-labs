'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CreditCard, Plus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { createQuotation, updateQuotationStatus, addPayment } from '@/lib/actions/billing';

export function BillingManager({ 
  projectId, 
  quotations, 
  payments 
}: { 
  projectId: string;
  quotations: any[];
  payments: any[];
}) {
  const [isQuotationOpen, setIsQuotationOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('partial');
  const [isLoading, setIsLoading] = useState(false);
  
  const router = useRouter();

  const totalQuotationAmount = quotations.reduce((sum, q) => sum + (q.amount || 0), 0);
  const totalPaidAmount = payments.filter(p => p.status === 'completed' || p.status === 'partial').reduce((sum, p) => sum + (p.amount || 0), 0);

  const handleCreateQuotation = async () => {
    if (!amount || isNaN(Number(amount))) return;
    setIsLoading(true);
    
    try {
      const result = await createQuotation(projectId, Number(amount));
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success('Quotation created successfully');
        setIsQuotationOpen(false);
        setAmount('');
        router.refresh();
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateQuotationStatus = async (quotationId: string, status: string) => {
    setIsLoading(true);
    try {
      const result = await updateQuotationStatus(quotationId, status);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success('Quotation status updated');
        router.refresh();
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddPayment = async () => {
    if (!amount || isNaN(Number(amount))) return;
    setIsLoading(true);
    
    try {
      const result = await addPayment(projectId, Number(amount), paymentStatus);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success('Payment recorded successfully');
        setIsPaymentOpen(false);
        setAmount('');
        router.refresh();
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Billing & Finance</CardTitle>
        <CardDescription>Manage quotations and track payments</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground text-sm">Total Quotation</span>
            <span className="font-medium text-lg">₹{totalQuotationAmount.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground text-sm">Total Paid</span>
            <span className="font-medium text-lg text-emerald-600">₹{totalPaidAmount.toLocaleString()}</span>
          </div>

          <div className="pt-4 border-t space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="text-sm font-semibold">Quotations</h4>
              <Dialog open={isQuotationOpen} onOpenChange={setIsQuotationOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm"><Plus className="h-4 w-4 mr-1" /> Add</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Quotation</DialogTitle>
                    <DialogDescription>Set the billing amount for this project.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Amount (₹)</Label>
                      <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 50000" />
                    </div>
                    <Button onClick={handleCreateQuotation} className="w-full" disabled={isLoading || !amount}>
                      {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Create Quotation'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {quotations.map(q => (
              <div key={q.id} className="flex items-center justify-between text-sm bg-muted/30 p-2 rounded">
                <span className="font-medium">₹{q.amount.toLocaleString()}</span>
                <div className="flex items-center gap-2">
                  <Select value={q.status} onValueChange={(val) => handleUpdateQuotationStatus(q.id, val)} disabled={isLoading}>
                    <SelectTrigger className="h-6 w-24 text-[10px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="accepted">Accepted</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="text-sm font-semibold">Payments</h4>
              <Dialog open={isPaymentOpen} onOpenChange={setIsPaymentOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm"><Plus className="h-4 w-4 mr-1" /> Add</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Record Payment</DialogTitle>
                    <DialogDescription>Log a received payment.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Amount Received (₹)</Label>
                      <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 25000" />
                    </div>
                    <div className="space-y-2">
                      <Label>Payment Status</Label>
                      <Select value={paymentStatus} onValueChange={setPaymentStatus}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="partial">Partial Payment</SelectItem>
                          <SelectItem value="completed">Completed / Full</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={handleAddPayment} className="w-full" disabled={isLoading || !amount}>
                      {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Record Payment'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {payments.map(p => (
              <div key={p.id} className="flex items-center justify-between text-sm bg-muted/30 p-2 rounded">
                <span className="font-medium text-emerald-600">₹{p.amount.toLocaleString()}</span>
                <Badge variant="outline" className="text-[10px] capitalize">{p.status}</Badge>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
