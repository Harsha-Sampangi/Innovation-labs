'use server';

import { createClient } from '@/lib/supabase/server';
import { requireAdminRole } from '@/lib/auth/helpers';

export async function createQuotation(projectId: string, amount: number) {
  await requireAdminRole();
  const supabase = await createClient();

  const { error } = await supabase
    .from('quotations')
    .insert({
      project_id: projectId,
      amount,
      status: 'pending'
    } as any);

  if (error) return { error: error.message };
  return { success: true };
}

export async function updateQuotationStatus(quotationId: string, status: string) {
  await requireAdminRole();
  const supabase = await createClient();

  const { error } = await supabase
    .from('quotations')
    .update({ status })
    .eq('id', quotationId);

  if (error) return { error: error.message };
  return { success: true };
}

export async function addPayment(projectId: string, amount: number, status: string, method?: string) {
  await requireAdminRole();
  const supabase = await createClient();

  const { error } = await supabase
    .from('payments')
    .insert({
      project_id: projectId,
      amount,
      status,
      method: method || 'bank_transfer'
    } as any);

  if (error) return { error: error.message };
  return { success: true };
}
