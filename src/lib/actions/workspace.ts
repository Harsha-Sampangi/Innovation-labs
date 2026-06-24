'use server';

import { getWorkspaceProjectsForCurrentUser, getWorkspaceProjectById } from './workspace-access';

export async function getStudentProjects() {
  const result = await getWorkspaceProjectsForCurrentUser();
  return { error: result.error, data: result.data };
}

export async function getProjectDetails(projectId: string) {
  const result = await getWorkspaceProjectById(projectId);
  return { error: result.error, data: result.data, role: result.role };
}
