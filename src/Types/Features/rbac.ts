import type { AppRoleType } from './auth'
import { AppRole } from './auth'

export interface Permission {
  id: string
  name: string
  resource: string
  action:
    | 'read'
    | 'write'
    | 'delete'
    | 'approve'
    | 'reject'
    | 'assign'
    | 'schedule'
    | 'verify'
    | 'enroll'
    | 'manage'
  description: string
}

export interface Role {
  id: string
  name: string
  key: AppRoleType
  description: string
  permissions: string[]
  memberCount: number
  isSystem: boolean
}

export interface RbacUser {
  id: string
  username: string
  email: string
  firstName: string
  lastName: string
  role: AppRoleType
  status: 'active' | 'inactive' | 'suspended'
  createdAt: string
  lastLogin?: string
}

export interface RbacState {
  roles: Role[]
  users: RbacUser[]
  permissions: Permission[]
  loading: boolean
  error: string | null
}

export interface RoleFormData {
  name: string
  key: AppRoleType
  description: string
  permissions: string[]
}

export interface UserFormData {
  username: string
  email: string
  firstName: string
  lastName: string
  role: AppRoleType
  status: 'active' | 'inactive' | 'suspended'
}

export const DEFAULT_PERMISSIONS: Permission[] = [
  {
    id: 'p1',
    name: 'Read Users',
    resource: 'users',
    action: 'read',
    description: 'View user list and details',
  },
  {
    id: 'p2',
    name: 'Create Users',
    resource: 'users',
    action: 'write',
    description: 'Create new user accounts',
  },
  {
    id: 'p3',
    name: 'Delete Users',
    resource: 'users',
    action: 'delete',
    description: 'Deactivate user accounts',
  },
  {
    id: 'p4',
    name: 'Read Roles',
    resource: 'roles',
    action: 'read',
    description: 'View role list and details',
  },
  {
    id: 'p5',
    name: 'Create Roles',
    resource: 'roles',
    action: 'write',
    description: 'Create new roles with permissions',
  },
  {
    id: 'p6',
    name: 'Read Registrations',
    resource: 'registrations',
    action: 'read',
    description: 'View agent registration records',
  },
  {
    id: 'p7',
    name: 'Approve Registrations',
    resource: 'registrations',
    action: 'approve',
    description: 'Approve agent registrations',
  },
  {
    id: 'p8',
    name: 'Reject Registrations',
    resource: 'registrations',
    action: 'reject',
    description: 'Reject agent registrations',
  },
  {
    id: 'p9',
    name: 'Read Assessments',
    resource: 'assessments',
    action: 'read',
    description: 'View assessment schedules and results',
  },
  {
    id: 'p10',
    name: 'Schedule Assessments',
    resource: 'assessments',
    action: 'write',
    description: 'Create and manage assessment schedules',
  },
  {
    id: 'p11',
    name: 'Read Payments',
    resource: 'payments',
    action: 'read',
    description: 'View payment and deposit records',
  },
  {
    id: 'p12',
    name: 'Manage Payments',
    resource: 'payments',
    action: 'write',
    description: 'Process deposits and invoices',
  },
]

export const DEFAULT_ROLES: Role[] = [
  {
    id: '1',
    name: 'AAJI Director',
    key: AppRole.DIRECTOR,
    description:
      'Digital sign-off for Berita Acara Pleno / Minutes and Recommendation Letter',
    permissions: ['*'],
    memberCount: 1,
    isSystem: true,
  },
  {
    id: '2',
    name: 'AAJI Admin',
    key: AppRole.ADMIN,
    description: 'Candidate approval, eligibility and workflow oversight',
    permissions: [
      'users:read',
      'users:write',
      'users:delete',
      'roles:read',
      'roles:write',
      'registrations:read',
      'registrations:approve',
      'registrations:reject',
    ],
    memberCount: 3,
    isSystem: true,
  },
  {
    id: '3',
    name: 'AAJI Finance',
    key: AppRole.FINANCE,
    description:
      'Deposit verification, deduction, invoicing and CORTAX processing',
    permissions: [
      'registrations:read',
      'payments:read',
      'payments:write',
      'invoices:read',
      'invoices:write',
    ],
    memberCount: 2,
    isSystem: true,
  },
  {
    id: '4',
    name: 'LSP Admin',
    key: AppRole.LSP_ADMIN,
    description:
      'Schedule assessments, verify forms, manage certification workflow',
    permissions: [
      'assessments:read',
      'assessments:write',
      'assessments:schedule',
      'forms:verify',
      'candidates:enroll',
    ],
    memberCount: 2,
    isSystem: true,
  },
  {
    id: '5',
    name: 'Assessor',
    key: AppRole.ASSESSOR,
    description: 'Review evidence, conduct assessments, complete evaluations',
    permissions: [
      'assessments:read',
      'evidence:review',
      'evaluations:complete',
    ],
    memberCount: 4,
    isSystem: true,
  },
  {
    id: '6',
    name: 'Company PIC',
    key: AppRole.COMPANY_PIC,
    description: 'Enroll candidates, monitor assessment progress',
    permissions: ['candidates:enroll', 'candidates:monitor', 'deposits:manage'],
    memberCount: 5,
    isSystem: true,
  },
  {
    id: '7',
    name: 'Agent',
    key: AppRole.AGENT,
    description:
      'Complete assigned forms, upload evidence, participate in assessments, download certificates',
    permissions: [
      'registrations:create',
      'registrations:read',
      'evidence:upload',
      'assessments:participate',
      'certificates:download',
    ],
    memberCount: 25,
    isSystem: true,
  },
]
