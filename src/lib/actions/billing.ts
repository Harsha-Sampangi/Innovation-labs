'use server';

import { adminDb } from '@/lib/firebase/admin';
import { requireAdminRole } from '@/lib/auth/helpers';

export async function createQuotation(projectId: string, amount: number) {
  await requireAdminRole();

  try {
    await adminDb.collection('quotations').add({
      project_id: projectId,
      amount,
      status: 'pending',
      created_at: new Date().toISOString(),
    });
    return { success: true };
  } catch (err: any) {
    return { error: err.message };
  }
}

export async function updateQuotationStatus(quotationId: string, status: string) {
  await requireAdminRole();

  try {
    await adminDb.collection('quotations').doc(quotationId).update({
      status,
      updated_at: new Date().toISOString(),
    });
    return { success: true };
  } catch (err: any) {
    return { error: err.message };
  }
}

export async function addPayment(projectId: string, amount: number, status: string, method?: string) {
  await requireAdminRole();

  try {
    await adminDb.collection('payments').add({
      project_id: projectId,
      amount,
      status,
      method: method || 'bank_transfer',
      created_at: new Date().toISOString(),
    });
    return { success: true };
  } catch (err: any) {
    return { error: err.message };
  }
}
