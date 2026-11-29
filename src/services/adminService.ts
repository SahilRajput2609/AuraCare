import { COUNSELLORS } from './auraStore';
import type { AdminConfig, StudentAccessRule } from '../types/auracare';

export interface AdminStatusResponse {
  configuredViaEnv: boolean;
  initialized: boolean;
  requiresEmailMatch: boolean;
}

export interface AdminAuthResponse {
  token: string;
  adminEmail: string;
  configuredViaEnv?: boolean;
}

export type PublicAdminConfig = Omit<AdminConfig, 'studentAccess'>;

export interface StudentAccessCheckResult {
  id: string;
  status: 'active' | 'suspended';
  grantedPlan: StudentAccessRule['grantedPlan'];
  features: StudentAccessRule['features'];
  updatedAt: string;
}

export function getDefaultAdminConfig(): AdminConfig {
  return {
    features: {
      ventingEnabled: true,
      peerSupportEnabled: true,
      counsellorsEnabled: true,
      communityEnabled: true,
      videoCallEnabled: true,
      subscriptionsEnabled: true,
      allowNewSignups: true,
    },
    counsellors: [...COUNSELLORS],
    studentAccess: [],
    helplines: [
      {
        id: 'tele-manas',
        name: 'Tele-MANAS Helpline',
        number: '14416',
        subtitle: '24/7 Free & Confidential',
      },
      {
        id: 'kiran',
        name: 'KIRAN Mental Health Helpline',
        number: '1800-599-0019',
        subtitle: 'Toll-Free',
      },
    ],
    removedPostIds: [],
    broadcasts: [],
    updatedAt: new Date().toISOString(),
  };
}

export const AdminService = {
  async getStatus(): Promise<AdminStatusResponse> {
    const res = await fetch('/api/admin/status');
    if (!res.ok) {
      throw new Error('Unable to reach Admin service.');
    }
    return (await res.json()) as AdminStatusResponse;
  },

  async setup(email: string, password: string): Promise<AdminAuthResponse> {
    const res = await fetch('/api/admin/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json()) as AdminAuthResponse & { error?: string };
    if (!res.ok) {
      throw new Error(data.error || 'Could not complete Admin setup.');
    }
    return data;
  },

  async login(email: string, password: string): Promise<AdminAuthResponse> {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json()) as AdminAuthResponse & { error?: string };
    if (!res.ok) {
      throw new Error(data.error || 'Admin sign-in failed.');
    }
    return data;
  },

  async changeCredentials(
    token: string,
    email: string,
    password: string
  ): Promise<AdminAuthResponse> {
    const res = await fetch('/api/admin/change-credentials', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json()) as AdminAuthResponse & { error?: string };
    if (!res.ok) {
      throw new Error(data.error || 'Could not update credentials.');
    }
    return data;
  },

  async fetchPublicConfig(): Promise<PublicAdminConfig> {
    try {
      const res = await fetch('/api/admin/public-config');
      if (!res.ok) return getDefaultAdminConfig();
      const data = (await res.json()) as PublicAdminConfig;
      return {
        ...getDefaultAdminConfig(),
        ...data,
      };
    } catch {
      return getDefaultAdminConfig();
    }
  },

  async checkStudentAccess(
    identifiers: (string | undefined)[]
  ): Promise<StudentAccessCheckResult | null> {
    const clean = identifiers.filter((v): v is string => Boolean(v && v.trim()));
    if (clean.length === 0) return null;
    try {
      const res = await fetch('/api/student/access-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifiers: clean }),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { rule: StudentAccessCheckResult | null };
      return data.rule ?? null;
    } catch {
      return null;
    }
  },

  async fetchFullConfig(
    token: string
  ): Promise<{ adminEmail: string; config: AdminConfig }> {
    const res = await fetch('/api/admin/config', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = (await res.json()) as {
      adminEmail?: string;
      config?: AdminConfig;
      error?: string;
    };
    if (!res.ok || !data.config) {
      throw new Error(data.error || 'Admin session expired. Please sign in again.');
    }
    return {
      adminEmail: data.adminEmail || 'admin@auracare.app',
      config: data.config,
    };
  },

  async saveConfig(token: string, config: AdminConfig): Promise<AdminConfig> {
    const res = await fetch('/api/admin/config', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ config }),
    });
    const data = (await res.json()) as {
      saved?: boolean;
      config?: AdminConfig;
      error?: string;
    };
    if (!res.ok || !data.config) {
      throw new Error(data.error || 'Unable to save admin changes.');
    }
    return data.config;
  },
};
