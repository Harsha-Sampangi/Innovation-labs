'use server';

import { adminAuth, adminDb } from '@/lib/firebase/admin';
import { requireAdminRole, requireInternalRole } from '@/lib/auth/helpers';
import { DEFAULT_MILESTONES } from '@/lib/constants';

export async function updateLeadStatus(leadId: string, status: string, notes?: string) {
  await requireInternalRole();

  try {
    const updateData: any = { status, updated_at: new Date().toISOString() };
    if (notes !== undefined) {
      updateData.notes = notes;
    }

    await adminDb.collection('leads').doc(leadId).update(updateData);
    return { success: true };
  } catch (err: any) {
    return { error: err.message };
  }
}

export async function convertLeadToProject(leadId: string, projectName: string) {
  await requireAdminRole();

  try {
    const leadDoc = await adminDb.collection('leads').doc(leadId).get();
    if (!leadDoc.exists) {
      return { error: 'Lead not found' };
    }

    const lead = { id: leadDoc.id, ...leadDoc.data() } as any;

    if (lead.converted_to_project_id) {
      return { error: 'Lead has already been converted to a project' };
    }

    let studentId: string;

    // Check if profile exists by email
    const profileQuery = await adminDb
      .collection('profiles')
      .where('email', '==', lead.email)
      .limit(1)
      .get();

    if (!profileQuery.empty) {
      studentId = profileQuery.docs[0].id;
    } else {
      const tempPassword = `IL_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      const userRecord = await adminAuth.createUser({
        email: lead.email,
        password: tempPassword,
        displayName: lead.full_name,
      });

      studentId = userRecord.uid;
      await adminAuth.setCustomUserClaims(studentId, { role: 'student' });

      await adminDb.collection('profiles').doc(studentId).set({
        id: studentId,
        role: 'student',
        name: lead.full_name,
        email: lead.email,
        phone: lead.phone || null,
        college: lead.college_name || null,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }

    // Create Project document
    const projectRef = await adminDb.collection('projects').add({
      student_id: studentId,
      project_name: projectName,
      description: lead.description || null,
      status: 'planning',
      progress: 0,
      category: lead.category || 'other',
      project_type: lead.project_type || 'full_stack',
      assigned_team: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    // Create Default Milestones
    for (const m of DEFAULT_MILESTONES) {
      await adminDb.collection('milestones').add({
        project_id: projectRef.id,
        title: m.title,
        description: '',
        status: 'pending',
        order_index: m.order,
        created_at: new Date().toISOString(),
      });
    }

    // Update Lead to Approved and link project
    await adminDb.collection('leads').doc(leadId).update({
      status: 'approved',
      converted_to_student_id: studentId,
      converted_to_project_id: projectRef.id,
      updated_at: new Date().toISOString(),
    });

    return { 
      success: true, 
      projectId: projectRef.id,
      studentId,
    };
  } catch (err: any) {
    console.error('Conversion error:', err);
    return { error: err.message || 'An unexpected error occurred during conversion' };
  }
}
