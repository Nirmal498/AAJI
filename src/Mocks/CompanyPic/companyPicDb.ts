import type {
  CompanyPicAgentApprovalDetail,
  CompanyPicAgentApprovalListItem,
  CompanyPicApprovalHistoryItem,
  CompanyPicDashboardSummary,
  DepositDetail,
  DepositListItem,
  EnrollmentDetail,
  EnrollmentListItem,
  SchemeAssignmentDetail,
  SchemeAssignmentItem,
} from '@project/Types/Features/companyPic'

// ─── Dashboard data ──────────────────────────────────────────────────────────

const dashboardSummary: CompanyPicDashboardSummary = {
  companyName: 'PT Asuransi Nusantara Raya',
  companyCode: 'ANR-001',
  totalAgents: 45,
  metrics: {
    totalAgents: 45,
    agentsPendingApproval: 8,
    agentsApproved: 32,
    agentsRejected: 5,
    candidatesEnrolled: 28,
    pendingDepositApprovals: 2,
    totalDepositAmount: 125000000,
  },
  candidateTracking: [
    { stage: 'SUBMITTED', count: 45 },
    { stage: 'PIC_APPROVED', count: 37 },
    { stage: 'ADMIN_APPROVED', count: 32 },
    { stage: 'ELIGIBLE', count: 30 },
    { stage: 'ENROLLED', count: 28 },
    { stage: 'ASSESSED', count: 19 },
    { stage: 'CERTIFIED', count: 15 },
  ],
  assessmentProgress: {
    scheduled: 9,
    inProgress: 4,
    completed: 19,
    competent: 15,
    notYetCompetent: 4,
  },
  recentActivities: [
    {
      id: 'act-001',
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'AGENT_APPROVED',
      params: { name: 'Budi Santoso', code: 'AG-00145' },
    },
    {
      id: 'act-002',
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'DEPOSIT_APPROVED',
      params: { batch: 'DP-2024-012', amount: 50000000 },
    },
    {
      id: 'act-003',
      date: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      type: 'ENROLLMENT_CREATED',
      params: { name: 'Rini Wijaya', scheme: 'JK3' },
    },
    {
      id: 'act-004',
      date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      type: 'AGENT_REJECTED',
      params: { name: 'Ahmad Wijaya', code: 'AG-00147' },
    },
  ],
}

// ─── Agent Approvals ─────────────────────────────────────────────────────────

const agentApprovalsList: CompanyPicAgentApprovalListItem[] = [
  {
    id: 'cp-aa-001',
    sequenceNumber: 145,
    fullName: 'Budi Santoso',
    agentCode: 'AG-00145',
    nik: '3271234567890001',
    position: 'T1',
    productType: 'T',
    classification: 'NEW_AGENT',
    scheme: 'JK3',
    picApproval: { status: 'APPROVED' },
    submittedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'cp-aa-002',
    sequenceNumber: 146,
    fullName: 'Siti Nurhaliza',
    agentCode: 'AG-00146',
    nik: '3271234567890002',
    position: 'T2',
    productType: 'U',
    classification: 'NEW_AGENT',
    scheme: null,
    picApproval: { status: 'PENDING' },
    submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'cp-aa-003',
    sequenceNumber: 147,
    fullName: 'Ahmad Wijaya',
    agentCode: 'AG-00147',
    nik: '3271234567890003',
    position: 'M1',
    productType: 'L',
    classification: 'EXISTING_AGENT',
    scheme: 'JK4',
    picApproval: { status: 'REJECTED' },
    submittedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

const agentApprovalsDetails: Record<string, CompanyPicAgentApprovalDetail> = {
  'cp-aa-001': {
    id: 'cp-aa-001',
    sequenceNumber: 145,
    fullName: 'Budi Santoso',
    agentCode: 'AG-00145',
    nik: '3271234567890001',
    email: 'budi.santoso@email.com',
    phoneNumber: '+62812345678',
    position: 'T1',
    productType: 'T',
    classification: 'NEW_AGENT',
    classificationBasis:
      'First-time agent applying for insurance certification',
    formTrack: 'CL',
    scheme: 'JK3',
    uniqueCode: 'JK3-2024-00145',
    picApproval: {
      status: 'APPROVED',
      decidedBy: 'Rini Wijaya (PIC)',
      decidedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      comment: 'All documents verified and approved',
    },
    idDocument: {
      fileName: 'budi_ktp.pdf',
      uploadedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
      thumbnailUrl: null,
    },
    selfie: {
      fileName: 'budi_selfie.jpg',
      uploadedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
      thumbnailUrl: null,
    },
    signature: {
      fileName: 'budi_signature.jpg',
      uploadedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
      thumbnailUrl: null,
    },
    submittedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
  },
  'cp-aa-002': {
    id: 'cp-aa-002',
    sequenceNumber: 146,
    fullName: 'Siti Nurhaliza',
    agentCode: 'AG-00146',
    nik: '3271234567890002',
    email: 'siti.nurhaliza@email.com',
    phoneNumber: '+62812345679',
    position: 'T2',
    productType: 'U',
    classification: 'NEW_AGENT',
    classificationBasis:
      'First-time agent applying for insurance certification',
    formTrack: 'PORTFOLIO',
    scheme: null,
    uniqueCode: null,
    picApproval: {
      status: 'PENDING',
      decidedBy: null,
      decidedAt: null,
      comment: null,
    },
    idDocument: {
      fileName: 'siti_ktp.pdf',
      uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      thumbnailUrl: null,
    },
    selfie: {
      fileName: 'siti_selfie.jpg',
      uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      thumbnailUrl: null,
    },
    signature: {
      fileName: 'siti_signature.jpg',
      uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      thumbnailUrl: null,
    },
    submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
}

const agentApprovalsHistory: Record<string, CompanyPicApprovalHistoryItem[]> = {
  'cp-aa-001': [
    {
      id: 'cp-aa-001-h1',
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      action: 'PIC_APPROVED',
      performedBy: 'Rini Wijaya',
      role: 'COMPANY_PIC',
      fromStatus: 'PENDING',
      toStatus: 'APPROVED',
      comment: 'All documents verified and approved',
    },
    {
      id: 'cp-aa-001-h2',
      date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
      action: 'SUBMITTED',
      performedBy: 'Budi Santoso',
      role: 'AGENT',
      fromStatus: null,
      toStatus: 'PENDING',
      comment: null,
    },
  ],
  'cp-aa-002': [
    {
      id: 'cp-aa-002-h1',
      date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      action: 'SUBMITTED',
      performedBy: 'Siti Nurhaliza',
      role: 'AGENT',
      fromStatus: null,
      toStatus: 'PENDING',
      comment: null,
    },
  ],
}

// ─── Scheme & Form Assignment ───────────────────────────────────────────────

const schemeAssignmentList: SchemeAssignmentItem[] = [
  {
    id: 'cp-sa-001',
    agentCode: 'AG-00145',
    fullName: 'Budi Santoso',
    uniqueCode: 'JK3-2024-00145',
    scheme: 'JK3',
    competencyLevel: 'JK3',
    formTrack: 'CL',
    applicableForms: ['Form JK3-CL-001', 'Form JK3-CL-002'],
    status: 'ASSIGNED',
    assignedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'cp-sa-002',
    agentCode: 'AG-00146',
    fullName: 'Siti Nurhaliza',
    uniqueCode: null,
    scheme: null,
    competencyLevel: null,
    formTrack: null,
    applicableForms: [],
    status: 'DRAFT',
    assignedAt: null,
  },
]

const schemeAssignmentDetails: Record<string, SchemeAssignmentDetail> = {
  'cp-sa-001': {
    id: 'cp-sa-001',
    agentCode: 'AG-00145',
    fullName: 'Budi Santoso',
    nik: '3271234567890001',
    email: 'budi.santoso@email.com',
    currentScheme: 'JK3',
    currentCompetencyLevel: 'JK3',
    currentFormTrack: 'CL',
    currentUniqueCodes: ['JK3-2024-00145'],
    newScheme: 'JK3',
    newCompetencyLevel: 'JK3',
    newFormTrack: 'CL',
    newUniqueCodes: ['JK3-2024-00145'],
    applicableForms: [
      {
        formName: 'Form JK3-CL-001: Competency Assessment',
        isRequired: true,
        isApplicable: true,
      },
      {
        formName: 'Form JK3-CL-002: Written Test',
        isRequired: true,
        isApplicable: true,
      },
      {
        formName: 'Form JK3-CL-003: Interview',
        isRequired: true,
        isApplicable: true,
      },
    ],
    status: 'ASSIGNED',
    createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    submittedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  'cp-sa-002': {
    id: 'cp-sa-002',
    agentCode: 'AG-00146',
    fullName: 'Siti Nurhaliza',
    nik: '3271234567890002',
    email: 'siti.nurhaliza@email.com',
    currentScheme: null,
    currentCompetencyLevel: null,
    currentFormTrack: null,
    currentUniqueCodes: [],
    newScheme: null,
    newCompetencyLevel: null,
    newFormTrack: null,
    newUniqueCodes: [],
    applicableForms: [],
    status: 'DRAFT',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    submittedAt: null,
  },
}

// ─── Deposit Management ──────────────────────────────────────────────────────

const depositList: DepositListItem[] = [
  {
    id: 'cp-dp-001',
    batchNumber: 'DP-2024-010',
    submittedDate: new Date(
      Date.now() - 15 * 24 * 60 * 60 * 1000
    ).toISOString(),
    submittedBy: 'Rini Wijaya',
    amount: 50000000,
    currency: 'IDR',
    transactionId: 'TRX-2024-00050',
    status: 'APPROVED',
    remark: null,
  },
  {
    id: 'cp-dp-002',
    batchNumber: 'DP-2024-011',
    submittedDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    submittedBy: 'Rini Wijaya',
    amount: 40000000,
    currency: 'IDR',
    transactionId: 'TRX-2024-00051',
    status: 'APPROVED',
    remark: null,
  },
  {
    id: 'cp-dp-003',
    batchNumber: 'DP-2024-012',
    submittedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    submittedBy: 'Rini Wijaya',
    amount: 35000000,
    currency: 'IDR',
    transactionId: null,
    status: 'PENDING',
    remark: null,
  },
]

const depositDetails: Record<string, DepositDetail> = {
  'cp-dp-001': {
    id: 'cp-dp-001',
    batchNumber: 'DP-2024-010',
    amount: 50000000,
    currency: 'IDR',
    numberOfCandidates: 10,
    amountPerCandidate: 5000000,
    submittedDate: new Date(
      Date.now() - 15 * 24 * 60 * 60 * 1000
    ).toISOString(),
    submittedBy: 'Rini Wijaya',
    submittedEmail: 'rini.wijaya@ansurance.com',
    bankAccount: {
      bankName: 'BCA',
      accountNumber: '1234567890',
      accountHolder: 'PT Asuransi Nusantara Raya',
    },
    transferProofFileName: 'transfer_proof_dp2024010.pdf',
    transferProofUploadedAt: new Date(
      Date.now() - 15 * 24 * 60 * 60 * 1000
    ).toISOString(),
    transactionId: 'TRX-2024-00050',
    status: 'APPROVED',
    verifiedDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    verifiedBy: 'Finance Admin',
    remark: null,
  },
  'cp-dp-002': {
    id: 'cp-dp-002',
    batchNumber: 'DP-2024-011',
    amount: 40000000,
    currency: 'IDR',
    numberOfCandidates: 8,
    amountPerCandidate: 5000000,
    submittedDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    submittedBy: 'Rini Wijaya',
    submittedEmail: 'rini.wijaya@ansurance.com',
    bankAccount: {
      bankName: 'Mandiri',
      accountNumber: '0987654321',
      accountHolder: 'PT Asuransi Nusantara Raya',
    },
    transferProofFileName: 'transfer_proof_dp2024011.pdf',
    transferProofUploadedAt: new Date(
      Date.now() - 8 * 24 * 60 * 60 * 1000
    ).toISOString(),
    transactionId: 'TRX-2024-00051',
    status: 'APPROVED',
    verifiedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    verifiedBy: 'Finance Admin',
    remark: null,
  },
  'cp-dp-003': {
    id: 'cp-dp-003',
    batchNumber: 'DP-2024-012',
    amount: 35000000,
    currency: 'IDR',
    numberOfCandidates: 7,
    amountPerCandidate: 5000000,
    submittedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    submittedBy: 'Rini Wijaya',
    submittedEmail: 'rini.wijaya@ansurance.com',
    bankAccount: {
      bankName: 'BNI',
      accountNumber: '1122334455',
      accountHolder: 'PT Asuransi Nusantara Raya',
    },
    transferProofFileName: 'transfer_proof_dp2024012.pdf',
    transferProofUploadedAt: new Date(
      Date.now() - 3 * 24 * 60 * 60 * 1000
    ).toISOString(),
    transactionId: null,
    status: 'PENDING',
    verifiedDate: null,
    verifiedBy: null,
    remark: null,
  },
}

// ─── Candidate Enrollment ───────────────────────────────────────────────────

const enrollmentList: EnrollmentListItem[] = [
  {
    id: 'cp-en-001',
    candidateName: 'Budi Santoso',
    agentCode: 'AG-00145',
    scheme: 'JK3',
    competencyLevel: 'JK3',
    formTrack: 'CL',
    enrollmentDate: new Date(
      Date.now() - 4 * 24 * 60 * 60 * 1000
    ).toISOString(),
    status: 'ENROLLED',
    assessmentScheduledDate: new Date(
      Date.now() + 10 * 24 * 60 * 60 * 1000
    ).toISOString(),
  },
  {
    id: 'cp-en-002',
    candidateName: 'Siti Nurhaliza',
    agentCode: 'AG-00146',
    scheme: 'JK3',
    competencyLevel: 'JK3',
    formTrack: 'PORTFOLIO',
    enrollmentDate: new Date(
      Date.now() - 2 * 24 * 60 * 60 * 1000
    ).toISOString(),
    status: 'PENDING',
    assessmentScheduledDate: null,
  },
]

const enrollmentDetails: Record<string, EnrollmentDetail> = {
  'cp-en-001': {
    id: 'cp-en-001',
    candidateName: 'Budi Santoso',
    agentCode: 'AG-00145',
    nik: '3271234567890001',
    email: 'budi.santoso@email.com',
    phoneNumber: '+62812345678',
    scheme: 'JK3',
    competencyLevel: 'JK3',
    formTrack: 'CL',
    uniqueCode: 'JK3-2024-00145',
    enrollmentDate: new Date(
      Date.now() - 4 * 24 * 60 * 60 * 1000
    ).toISOString(),
    enrollmentCreatedBy: 'Rini Wijaya',
    status: 'ENROLLED',
    rejectionReason: null,
    assessmentScheduledDate: new Date(
      Date.now() + 10 * 24 * 60 * 60 * 1000
    ).toISOString(),
    assessmentCenter: 'PT Lembaga Sertifikasi Profesi Jakarta',
    assessmentAddress: 'Jl. Kebon Sirih No. 25, Jakarta Pusat',
  },
  'cp-en-002': {
    id: 'cp-en-002',
    candidateName: 'Siti Nurhaliza',
    agentCode: 'AG-00146',
    nik: '3271234567890002',
    email: 'siti.nurhaliza@email.com',
    phoneNumber: '+62812345679',
    scheme: 'JK3',
    competencyLevel: 'JK3',
    formTrack: 'PORTFOLIO',
    uniqueCode: 'JK3-2024-00146',
    enrollmentDate: new Date(
      Date.now() - 2 * 24 * 60 * 60 * 1000
    ).toISOString(),
    enrollmentCreatedBy: 'Rini Wijaya',
    status: 'PENDING',
    rejectionReason: null,
    assessmentScheduledDate: null,
    assessmentCenter: null,
    assessmentAddress: null,
  },
}

// ─── Database ────────────────────────────────────────────────────────────────

export interface CompanyPicDb {
  dashboard: CompanyPicDashboardSummary
  agentApprovals: {
    list: CompanyPicAgentApprovalListItem[]
    details: Record<string, CompanyPicAgentApprovalDetail>
    history: Record<string, CompanyPicApprovalHistoryItem[]>
  }
  schemeAssignment: {
    list: SchemeAssignmentItem[]
    details: Record<string, SchemeAssignmentDetail>
  }
  deposits: {
    list: DepositListItem[]
    details: Record<string, DepositDetail>
  }
  enrollments: {
    list: EnrollmentListItem[]
    details: Record<string, EnrollmentDetail>
  }
}

export function getCompanyPicDb(): CompanyPicDb {
  return {
    dashboard: dashboardSummary,
    agentApprovals: {
      list: agentApprovalsList,
      details: agentApprovalsDetails,
      history: agentApprovalsHistory,
    },
    schemeAssignment: {
      list: schemeAssignmentList,
      details: schemeAssignmentDetails,
    },
    deposits: {
      list: depositList,
      details: depositDetails,
    },
    enrollments: {
      list: enrollmentList,
      details: enrollmentDetails,
    },
  }
}
