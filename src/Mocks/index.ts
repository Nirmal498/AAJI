import type { AppRoleType } from '@project/Types/Features/auth'
import { AppRole } from '@project/Types/Features/auth'

export interface MockRole {
  id: string
  name: string
  key: AppRoleType
  description: string
  permissions: string[]
  memberCount: number
  isSystem: boolean
}

export interface MockUser {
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

export interface MockPermission {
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

export const MOCK_ROLES: MockRole[] = [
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

export const MOCK_USERS: MockUser[] = [
  {
    id: '101',
    username: 'priya.verma',
    email: 'priya.verma@aaji.com',
    firstName: 'Priya',
    lastName: 'Verma',
    role: AppRole.DIRECTOR,
    status: 'active',
    createdAt: '2024-01-15T08:00:00Z',
    lastLogin: '2024-12-01T09:30:00Z',
  },
  {
    id: '102',
    username: 'amit.sharma',
    email: 'amit.sharma@aaji.com',
    firstName: 'Amit',
    lastName: 'Sharma',
    role: AppRole.ADMIN,
    status: 'active',
    createdAt: '2024-02-01T08:00:00Z',
    lastLogin: '2024-12-02T10:15:00Z',
  },
  {
    id: '103',
    username: 'deepa.nair',
    email: 'deepa.nair@aaji.com',
    firstName: 'Deepa',
    lastName: 'Nair',
    role: AppRole.FINANCE,
    status: 'active',
    createdAt: '2024-02-15T08:00:00Z',
    lastLogin: '2024-12-01T14:20:00Z',
  },
  {
    id: '104',
    username: 'arjun.singh',
    email: 'arjun.singh@lsp.com',
    firstName: 'Arjun',
    lastName: 'Singh',
    role: AppRole.LSP_ADMIN,
    status: 'active',
    createdAt: '2024-03-01T08:00:00Z',
    lastLogin: '2024-12-01T11:45:00Z',
  },
  {
    id: '105',
    username: 'maya.desai',
    email: 'maya.desai@aaji.com',
    firstName: 'Maya',
    lastName: 'Desai',
    role: AppRole.ASSESSOR,
    status: 'active',
    createdAt: '2024-03-15T08:00:00Z',
    lastLogin: '2024-11-30T16:00:00Z',
  },
  {
    id: '106',
    username: 'vikram.reddy',
    email: 'vikram.reddy@company.com',
    firstName: 'Vikram',
    lastName: 'Reddy',
    role: AppRole.COMPANY_PIC,
    status: 'active',
    createdAt: '2024-04-01T08:00:00Z',
    lastLogin: '2024-12-02T08:00:00Z',
  },
  {
    id: '107',
    username: 'ravi.patel',
    email: 'ravi.patel@aaji.com',
    firstName: 'Ravi',
    lastName: 'Patel',
    role: AppRole.AGENT,
    status: 'active',
    createdAt: '2024-05-01T08:00:00Z',
    lastLogin: '2024-11-29T17:30:00Z',
  },
  {
    id: '108',
    username: 'sita.kumari',
    email: 'sita.kumari@demo.com',
    firstName: 'Sita',
    lastName: 'Kumari',
    role: AppRole.AGENT,
    status: 'inactive',
    createdAt: '2024-06-01T08:00:00Z',
  },
]

export const MOCK_PERMISSIONS: MockPermission[] = [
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

// ── Agent Registration Mock Data ──────────────────────────────────────────

export interface MockAgentRegistration {
  id: string
  sequenceNumber: number
  certificationType: 'CL' | 'JK3' | 'JK4' | 'Portfolio'
  status:
    | 'draft'
    | 'pending'
    | 'submitted'
    | 'under_review'
    | 'approved'
    | 'rejected'
    | 'resubmitted'
  rejectionReason?: string
  submittedAt?: string
  updatedAt: string
  createdAt: string
  personalInfo: {
    name: string
    code: string
    address: string
    city: string
    phone: string
    idCardNumber: string
    placeOfBirth: string
    dateOfBirth: string
    gender: 'male' | 'female'
    maritalStatus: 'single' | 'married'
    religion:
      | 'Islam'
      | 'Protestant Christianity'
      | 'Catholic Christianity'
      | 'Hinduism'
      | 'Buddhism'
      | 'Other'
    education:
      'SD' | 'SLTP' | 'SLTA' | 'D1' | 'D2' | 'D3' | 'D4' | 'S1' | 'S2' | 'S3'
  }
  employmentInfo: {
    officeCity: string
    position: 'T1' | 'T2' | 'M1' | 'M2'
    supervisorName: string
    companyJoiningDate: string
    insuranceIndustryDate: string
    productType: 'Traditional' | 'Unit Link' | 'Limited' | 'Bancassurance'
    email: string
  }
  idCardAddress: {
    rt: string
    rw: string
    district: string
    village: string
    city: string
    province: string
  }
  currentAddress: {
    sameAsIdCard: boolean
    address: string
    rt: string
    rw: string
    district: string
    village: string
    city: string
    province: string
  }
  documents: {
    idCardImage?: string | null
    selfieImage?: string | null
    signatureImage?: string | null
  }
  ocrData?: {
    extractedName: string
    extractedIdCardNumber: string
    extractedAddress: string
    extractedCity: string
    extractedProvince: string
    confidence: number
  }
  companyAssociation: {
    companyName: string
    companyCode: string
  }
}

export const MOCK_AGENT_REGISTRATIONS: MockAgentRegistration[] = [
  {
    id: 'reg-001',
    sequenceNumber: 1001,
    certificationType: 'CL',
    status: 'approved',
    submittedAt: '2024-10-15T10:30:00Z',
    updatedAt: '2024-10-20T14:00:00Z',
    createdAt: '2024-10-01T09:00:00Z',
    personalInfo: {
      name: 'Ravi Patel',
      code: 'AGT-2024-001',
      address: 'Jl. Sudirman No. 123, Central Jakarta',
      city: 'Jakarta',
      phone: '081234567890',
      idCardNumber: '3171234567890001',
      placeOfBirth: 'Jakarta',
      dateOfBirth: '1985-05-15',
      gender: 'male',
      maritalStatus: 'married',
      religion: 'Islam',
      education: 'S1',
    },
    employmentInfo: {
      officeCity: 'Jakarta',
      position: 'T1',
      supervisorName: 'Vikram Reddy',
      companyJoiningDate: '2024-01-10',
      insuranceIndustryDate: '2024-01-10',
      productType: 'Traditional',
      email: 'ravi.patel@demo.com',
    },
    idCardAddress: {
      rt: '001',
      rw: '005',
      district: 'Central Jakarta',
      village: 'Menteng',
      city: 'Jakarta',
      province: 'DKI Jakarta',
    },
    currentAddress: {
      sameAsIdCard: true,
      address: '',
      rt: '',
      rw: '',
      district: '',
      village: '',
      city: '',
      province: '',
    },
    documents: {
      idCardImage: 'https://via.placeholder.com/400x300?text=ID+Card',
      selfieImage: 'https://via.placeholder.com/300x300?text=Selfie',
      signatureImage: 'https://via.placeholder.com/400x200?text=Signature',
    },
    ocrData: {
      extractedName: 'Ravi Patel',
      extractedIdCardNumber: '3171234567890001',
      extractedAddress: 'Jl. Sudirman No. 123, Central Jakarta',
      extractedCity: 'Jakarta',
      extractedProvince: 'DKI Jakarta',
      confidence: 95,
    },
    companyAssociation: {
      companyName: 'ABC Life Insurance',
      companyCode: 'INS-001',
    },
  },
  {
    id: 'reg-002',
    sequenceNumber: 1002,
    certificationType: 'JK3',
    status: 'rejected',
    rejectionReason:
      'ID card image is blurry. Please re-upload a clearer image.',
    submittedAt: '2024-11-01T09:00:00Z',
    updatedAt: '2024-11-05T11:00:00Z',
    createdAt: '2024-10-20T08:00:00Z',
    personalInfo: {
      name: 'Sita Kumari',
      code: 'AGT-2024-002',
      address: 'Jl. Thamrin No. 456, South Jakarta',
      city: 'Jakarta',
      phone: '081234567891',
      idCardNumber: '3171234567890002',
      placeOfBirth: 'Bandung',
      dateOfBirth: '1990-08-20',
      gender: 'female',
      maritalStatus: 'single',
      religion: 'Hinduism',
      education: 'SLTA',
    },
    employmentInfo: {
      officeCity: 'Jakarta',
      position: 'T2',
      supervisorName: 'Vikram Reddy',
      companyJoiningDate: '2023-06-15',
      insuranceIndustryDate: '2023-06-15',
      productType: 'Unit Link',
      email: 'sita.kumari@demo.com',
    },
    idCardAddress: {
      rt: '002',
      rw: '010',
      district: 'South Jakarta',
      village: 'Kebayoran Baru',
      city: 'Jakarta',
      province: 'DKI Jakarta',
    },
    currentAddress: {
      sameAsIdCard: false,
      address: 'Jl. Gatot Subroto No. 789, South Jakarta',
      rt: '003',
      rw: '012',
      district: 'South Jakarta',
      village: 'Kebayoran Baru',
      city: 'Jakarta',
      province: 'DKI Jakarta',
    },
    documents: {
      idCardImage: 'https://via.placeholder.com/400x300?text=ID+Card',
      selfieImage: null,
      signatureImage: null,
    },
    companyAssociation: {
      companyName: 'XYZ Life Insurance',
      companyCode: 'INS-002',
    },
  },
  {
    id: 'reg-003',
    sequenceNumber: 1003,
    certificationType: 'Portfolio',
    status: 'under_review',
    submittedAt: '2024-11-20T14:00:00Z',
    updatedAt: '2024-11-22T09:00:00Z',
    createdAt: '2024-11-05T10:00:00Z',
    personalInfo: {
      name: 'Budi Santoso',
      code: 'AGT-2024-003',
      address: 'Jl. Gajah Mada No. 789, West Jakarta',
      city: 'Jakarta',
      phone: '081234567892',
      idCardNumber: '3171234567890003',
      placeOfBirth: 'Surabaya',
      dateOfBirth: '1988-12-10',
      gender: 'male',
      maritalStatus: 'married',
      religion: 'Protestant Christianity',
      education: 'D3',
    },
    employmentInfo: {
      officeCity: 'Jakarta',
      position: 'M1',
      supervisorName: 'Amit Sharma',
      companyJoiningDate: '2022-03-01',
      insuranceIndustryDate: '2020-01-15',
      productType: 'Limited',
      email: 'budi.santoso@demo.com',
    },
    idCardAddress: {
      rt: '005',
      rw: '015',
      district: 'West Jakarta',
      village: 'Grogol',
      city: 'Jakarta',
      province: 'DKI Jakarta',
    },
    currentAddress: {
      sameAsIdCard: true,
      address: '',
      rt: '',
      rw: '',
      district: '',
      village: '',
      city: '',
      province: '',
    },
    documents: {
      idCardImage: 'https://via.placeholder.com/400x300?text=ID+Card',
      selfieImage: 'https://via.placeholder.com/300x300?text=Selfie',
      signatureImage: 'https://via.placeholder.com/400x200?text=Signature',
    },
    ocrData: {
      extractedName: 'Budi Santoso',
      extractedIdCardNumber: '3171234567890003',
      extractedAddress: 'Jl. Gajah Mada No. 789, West Jakarta',
      extractedCity: 'Jakarta',
      extractedProvince: 'DKI Jakarta',
      confidence: 88,
    },
    companyAssociation: {
      companyName: 'DEF Life Insurance',
      companyCode: 'INS-003',
    },
  },
]

export const MOCK_CITIES = [
  'Jakarta',
  'Bandung',
  'Surabaya',
  'Medan',
  'Bekasi',
  'Depok',
  'Tangerang',
  'Semarang',
  'Yogyakarta',
  'Denpasar',
]

export const MOCK_PROVINCES = [
  'DKI Jakarta',
  'West Java',
  'East Java',
  'North Sumatra',
  'Banten',
  'Central Java',
  'DI Yogyakarta',
  'Bali',
]

export const MOCK_EDUCATION_LEVELS = [
  { code: 'SD', label: 'Primary School' },
  { code: 'SLTP', label: 'Junior Secondary School' },
  { code: 'SLTA', label: 'Senior Secondary School' },
  { code: 'D1', label: 'Diploma 1' },
  { code: 'D2', label: 'Diploma 2' },
  { code: 'D3', label: 'Diploma 3' },
  { code: 'D4', label: 'Diploma 4' },
  { code: 'S1', label: "Bachelor's Degree" },
  { code: 'S2', label: "Master's Degree" },
  { code: 'S3', label: 'Doctoral Degree' },
]

export const MOCK_POSITIONS = [
  { code: 'T1', label: 'T1 - Entry-Level Marketing Agent' },
  { code: 'T2', label: 'T2 - Career Marketing Agent' },
  { code: 'M1', label: 'M1 - Junior Marketing Manager' },
  { code: 'M2', label: 'M2 - Senior Marketing Manager' },
]

export const MOCK_PRODUCT_TYPES = [
  { code: 'Traditional', label: 'Traditional' },
  { code: 'Unit Link', label: 'Unit Link' },
  { code: 'Limited', label: 'Limited' },
  { code: 'Bancassurance', label: 'Bancassurance' },
]

export const MOCK_RELIGIONS = [
  'Islam',
  'Protestant Christianity',
  'Catholic Christianity',
  'Hinduism',
  'Buddhism',
  'Other',
]

export const MOCK_COMPANIES = [
  { name: 'ABC Life Insurance', code: 'INS-001' },
  { name: 'XYZ Life Insurance', code: 'INS-002' },
  { name: 'DEF Life Insurance', code: 'INS-003' },
  { name: 'GHI Life Insurance', code: 'INS-004' },
]

// ── Mock API Functions ──────────────────────────────────────────────────

const delay = (ms = 800): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

export const mockAgentApi = {
  submitRegistration: async (_data: Record<string, unknown>) => {
    await delay(1000)
    return {
      success: true,
      data: {
        id: `reg-${String(Date.now())}`,
        sequenceNumber: 2000 + Math.floor(Math.random() * 100),
        status: 'submitted' as const,
      },
    }
  },
  getRegistrationStatus: async (id: string) => {
    await delay(600)
    const reg = MOCK_AGENT_REGISTRATIONS.find((r) => r.id === id)
    return { success: true, data: reg }
  },
  getRegistrationHistory: async () => {
    await delay(600)
    return { success: true, data: MOCK_AGENT_REGISTRATIONS }
  },
  updateRegistration: async (_id: string, _data: Record<string, unknown>) => {
    await delay(800)
    return { success: true, data: { id: _id, ..._data } }
  },
  rejectRegistration: async (id: string, reason: string) => {
    await delay(600)
    return {
      success: true,
      data: { id, status: 'rejected', rejectionReason: reason },
    }
  },
}

export default {
  MOCK_ROLES,
  MOCK_USERS,
  MOCK_PERMISSIONS,
  MOCK_AGENT_REGISTRATIONS,
  MOCK_CITIES,
  MOCK_PROVINCES,
  MOCK_EDUCATION_LEVELS,
  MOCK_POSITIONS,
  MOCK_PRODUCT_TYPES,
  MOCK_RELIGIONS,
  MOCK_COMPANIES,
  mockAgentApi,
}
