import { UserProfile } from '../types/mar';

export const DEMO_USERS: Record<UserProfile['role'], UserProfile> = {
  planner: {
    id: 'usr-planner-01',
    name: 'Ir. Hendra Wijaya, M.T.',
    email: 'perencana@bappeda.patikab.go.id',
    role: 'planner',
    roleLabel: 'Perencana Daerah (BPBD / Bappeda Pati)',
    organization: 'Bappeda & BPBD Kabupaten Pati',
    avatarInitials: 'HW',
    permissions: {
      canEditWeights: true,
      canUpdateVerification: true,
      canExportData: true,
    },
  },
  researcher: {
    id: 'usr-researcher-02',
    name: 'Dr. Nadia Larasati, S.T., M.Sc.',
    email: 'hidrogeolog@marsmart.id',
    role: 'researcher',
    roleLabel: 'Peneliti / Hidrogeolog',
    organization: 'Pusat Riset Hidrogeologi & Penginderaan Jauh',
    avatarInitials: 'NL',
    permissions: {
      canEditWeights: true,
      canUpdateVerification: true,
      canExportData: true,
    },
  },
  guest: {
    id: 'usr-guest-03',
    name: 'Panel Juri / Pengamat',
    email: 'tamu@marsmart.id',
    role: 'guest',
    roleLabel: 'Mode Tamu / Juri Presentasi',
    organization: 'Akses Eksplorasi Demo MAR-SMART',
    avatarInitials: 'PJ',
    permissions: {
      canEditWeights: true,
      canUpdateVerification: false,
      canExportData: true,
    },
  },
};
