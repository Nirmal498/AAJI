import { lazy } from 'react'

import { adminNavLeaves } from '@project/Routes/adminNavConfig'
import { companyPicNavLeaves } from '@project/Routes/companyPicNavConfig'
import { financeNavLeaves } from '@project/Routes/financeNavConfig'
import { lspNavLeaves } from '@project/Routes/lspNavConfig'
import { AppRole } from '@project/Types/Features/auth'
import type { RouteConfig } from '@project/Types/Features/routes'

import { AppPaths } from './paths'

// ─── Lazy page imports ────────────────────────────────────────────────────────
// Each page is a separate JS chunk — only loaded when the route is visited.

const ProfilePage = lazy(() => import('@project/Pages/Profile/ProfilePage'))

const SimpleAgentRegistrationPage = lazy(
  () => import('@project/Pages/Agent/RegistrationPage/RegistrationPage')
)
const AdminPlaceholderPage = lazy(
  () => import('@project/Pages/Admin/AdminPlaceholderPage')
)
const DashboardPage = lazy(
  () => import('@project/Pages/Admin/Dashboard/DashboardPage')
)
const AgentApprovalsListPage = lazy(
  () => import('@project/Pages/Admin/AgentApprovals/AgentApprovalsListPage')
)
const AgentApprovalDetailPage = lazy(
  () => import('@project/Pages/Admin/AgentApprovals/AgentApprovalDetailPage')
)
const EligibilityListPage = lazy(
  () => import('@project/Pages/Admin/Eligibility/EligibilityListPage')
)
const EligibilityDetailPage = lazy(
  () => import('@project/Pages/Admin/Eligibility/EligibilityDetailPage')
)
const ReportsCatalogPage = lazy(
  () => import('@project/Pages/Admin/Reports/ReportsCatalogPage')
)
const ReportViewPage = lazy(
  () => import('@project/Pages/Admin/Reports/ReportViewPage')
)
const CompaniesListPage = lazy(
  () => import('@project/Pages/Admin/MasterData/Companies/CompaniesListPage')
)
const CompanyDetailPage = lazy(
  () => import('@project/Pages/Admin/MasterData/Companies/CompanyDetailPage')
)
const CompanyFormPage = lazy(
  () => import('@project/Pages/Admin/MasterData/Companies/CompanyFormPage')
)
const AssessorsListPage = lazy(
  () => import('@project/Pages/Admin/MasterData/Assessors/AssessorsListPage')
)
const AssessorDetailPage = lazy(
  () => import('@project/Pages/Admin/MasterData/Assessors/AssessorDetailPage')
)
const AssessorFormPage = lazy(
  () => import('@project/Pages/Admin/MasterData/Assessors/AssessorFormPage')
)
const AssessmentCentersListPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/AssessmentCenters/AssessmentCentersListPage')
)
const AssessmentCenterDetailPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/AssessmentCenters/AssessmentCenterDetailPage')
)
const AssessmentCenterFormPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/AssessmentCenters/AssessmentCenterFormPage')
)
const CompetencyLevelsListPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/CompetencyLevels/CompetencyLevelsListPage')
)
const CompetencyLevelDetailPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/CompetencyLevels/CompetencyLevelDetailPage')
)
const CompetencyLevelFormPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/CompetencyLevels/CompetencyLevelFormPage')
)
const CertificationSchemesListPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/CertificationSchemes/CertificationSchemesListPage')
)
const CertificationSchemeDetailPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/CertificationSchemes/CertificationSchemeDetailPage')
)
const CertificationSchemeFormPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/CertificationSchemes/CertificationSchemeFormPage')
)
const UsersListPage = lazy(
  () => import('@project/Pages/Admin/UserManagement/UsersListPage')
)
const UserDetailPage = lazy(
  () => import('@project/Pages/Admin/UserManagement/UserDetailPage')
)
const UserFormPage = lazy(
  () => import('@project/Pages/Admin/UserManagement/UserFormPage')
)
const RbacMatrixPage = lazy(
  () => import('@project/Pages/Admin/RoleBasedAccessControl/RbacMatrixPage')
)
const AuditLogsPage = lazy(
  () => import('@project/Pages/Admin/AuditLogs/AuditLogsPage')
)
const ActivityLogsPage = lazy(
  () => import('@project/Pages/Admin/ActivityLogs/ActivityLogsPage')
)
const SystemConfigurationPage = lazy(
  () =>
    import('@project/Pages/Admin/SystemConfiguration/SystemConfigurationPage')
)
const RolesListPage = lazy(
  () => import('@project/Pages/Admin/MasterData/Roles/RolesListPage')
)
const PermissionsListPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/Permissions/PermissionsListPage')
)
const PermissionDetailPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/Permissions/PermissionDetailPage')
)
const PermissionFormPage = lazy(
  () => import('@project/Pages/Admin/MasterData/Permissions/PermissionFormPage')
)
const LookupValuesListPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/LookupValues/LookupValuesListPage')
)
const LookupValueDetailPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/LookupValues/LookupValueDetailPage')
)
const LookupValueFormPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/LookupValues/LookupValueFormPage')
)
const NotificationTemplatesListPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/NotificationTemplates/NotificationTemplatesListPage')
)
const NotificationTemplateDetailPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/NotificationTemplates/NotificationTemplateDetailPage')
)
const NotificationTemplateFormPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/NotificationTemplates/NotificationTemplateFormPage')
)
const EmailTemplatesListPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/EmailTemplates/EmailTemplatesListPage')
)
const EmailTemplateDetailPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/EmailTemplates/EmailTemplateDetailPage')
)
const EmailTemplateFormPage = lazy(
  () =>
    import('@project/Pages/Admin/MasterData/EmailTemplates/EmailTemplateFormPage')
)

// LSP Admin pages
const LspDashboardPage = lazy(() => import('@project/Pages/Lsp/Dashboard'))
const LspSchedulesListPage = lazy(
  () => import('@project/Pages/Lsp/Schedules/SchedulesListPage')
)
const LspScheduleCalendarPage = lazy(
  () => import('@project/Pages/Lsp/Schedules/ScheduleCalendarPage')
)
const LspScheduleFormPage = lazy(
  () => import('@project/Pages/Lsp/Schedules/ScheduleFormPage')
)
const LspScheduleDetailPage = lazy(
  () => import('@project/Pages/Lsp/Schedules/ScheduleDetailPage')
)
const LspEnrollmentsListPage = lazy(
  () => import('@project/Pages/Lsp/Enrollments')
)
const LspAplVerificationsListPage = lazy(
  () => import('@project/Pages/Lsp/AplVerifications/AplVerificationsListPage')
)
const LspAplVerificationDetailPage = lazy(
  () => import('@project/Pages/Lsp/AplVerifications/AplVerificationDetailPage')
)
const LspCandidatesListPage = lazy(
  () => import('@project/Pages/Lsp/Candidates/CandidatesListPage')
)
const LspCandidateDetailPage = lazy(
  () => import('@project/Pages/Lsp/Candidates/CandidateDetailPage')
)
const LspReportsCatalogPage = lazy(
  () => import('@project/Pages/Lsp/Reports/LspReportsCatalogPage')
)
const LspReportViewPage = lazy(
  () => import('@project/Pages/Lsp/Reports/LspReportViewPage')
)
const LspNotificationsPage = lazy(
  () => import('@project/Pages/Lsp/Notifications/LspNotificationsPage')
)
const LspCertificatesListPage = lazy(
  () => import('@project/Pages/Lsp/Certificates/CertificatesListPage')
)
const LspPlaceholderPage = lazy(
  () => import('@project/Pages/Lsp/LspPlaceholderPage')
)

// Company PIC pages
const CompanyPicDashboardPage = lazy(
  () => import('@project/Pages/CompanyPic/Dashboard')
)
const CompanyPicAgentApprovalsListPage = lazy(() =>
  import('@project/Pages/CompanyPic/AgentApprovals').then((m) => ({
    default: m.CompanyPicAgentApprovalsListPage,
  }))
)
const CompanyPicAgentApprovalDetailPage = lazy(() =>
  import('@project/Pages/CompanyPic/AgentApprovals').then((m) => ({
    default: m.CompanyPicAgentApprovalDetailPage,
  }))
)
const CompanyPicSchemeAssignmentPage = lazy(() =>
  import('@project/Pages/CompanyPic/SchemeAssignment').then((m) => ({
    default: m.CompanyPicSchemeAssignmentPage,
  }))
)
const CompanyPicSchemeAssignmentDetailPage = lazy(() =>
  import('@project/Pages/CompanyPic/SchemeAssignment').then((m) => ({
    default: m.CompanyPicSchemeAssignmentDetailPage,
  }))
)
const CompanyPicDepositManagementPage = lazy(
  () => import('@project/Pages/CompanyPic/DepositManagement')
)
const CompanyPicCandidateEnrollmentPage = lazy(
  () => import('@project/Pages/CompanyPic/CandidateEnrollment')
)
const CompanyPicNotificationsPage = lazy(
  () =>
    import('@project/Pages/CompanyPic/Notifications/CompanyPicNotificationsPage')
)
const CompanyPicReportsPage = lazy(
  () => import('@project/Pages/CompanyPic/Reports/CompanyPicReportsPage')
)
const CompanyPicReportViewPage = lazy(
  () => import('@project/Pages/CompanyPic/Reports/CompanyPicReportViewPage')
)

// Finance pages (Module 5)
const FinanceDashboardPage = lazy(
  () => import('@project/Pages/Finance/Dashboard/FinanceDashboardPage')
)
const FinanceDepositVerificationPage = lazy(
  () =>
    import('@project/Pages/Finance/DepositVerification/FinanceDepositVerificationPage')
)
const FinanceDepositDetailPage = lazy(
  () =>
    import('@project/Pages/Finance/DepositVerification/FinanceDepositDetailPage')
)
const FinanceFeeDeductionsPage = lazy(
  () => import('@project/Pages/Finance/FeeDeductions/FinanceFeeDeductionsPage')
)
const FinanceNewDeductionPage = lazy(
  () => import('@project/Pages/Finance/FeeDeductions/FinanceNewDeductionPage')
)
const FinanceDeductionDetailPage = lazy(
  () =>
    import('@project/Pages/Finance/FeeDeductions/FinanceDeductionDetailPage')
)
const FinanceInvoicesPage = lazy(
  () => import('@project/Pages/Finance/Invoices/FinanceInvoicesPage')
)
const FinanceInvoiceDetailPage = lazy(
  () => import('@project/Pages/Finance/Invoices/FinanceInvoiceDetailPage')
)
const FinanceInvoiceEditPage = lazy(
  () => import('@project/Pages/Finance/Invoices/FinanceInvoiceEditPage')
)

const CompanyPicEnrolPage = lazy(() =>
  import('@project/Pages/CompanyPic/CandidateEnrollment').then((m) => ({
    default: m.CompanyPicEnrolPage,
  }))
)
const CompanyPicEnrollmentDetailPage = lazy(() =>
  import('@project/Pages/CompanyPic/CandidateEnrollment').then((m) => ({
    default: m.CompanyPicEnrollmentDetailPage,
  }))
)
const CompanyPicEnrollmentTransferPage = lazy(() =>
  import('@project/Pages/CompanyPic/CandidateEnrollment').then((m) => ({
    default: m.CompanyPicEnrollmentTransferPage,
  }))
)
const CompanyPicInvoiceDetailPage = lazy(() =>
  import('@project/Pages/CompanyPic/DepositManagement').then((m) => ({
    default: m.CompanyPicInvoiceDetailPage,
  }))
)
const CompanyPicTopUpDetailPage = lazy(() =>
  import('@project/Pages/CompanyPic/DepositManagement').then((m) => ({
    default: m.CompanyPicTopUpDetailPage,
  }))
)
const CompanyPicTopUpFormPage = lazy(() =>
  import('@project/Pages/CompanyPic/DepositManagement').then((m) => ({
    default: m.CompanyPicTopUpFormPage,
  }))
)
const NotFoundPage = lazy(() => import('@project/Pages/Errors/NotFoundPage'))
const UnauthorizedPage = lazy(
  () => import('@project/Pages/Errors/UnauthorizedPage')
)

// ─── Route config ─────────────────────────────────────────────────────────────
//
// To add a new page:
//   1. Create the page component in src/Pages/
//   2. Add a lazy import above
//   3. Add one entry to the correct array below with the correct roles + layout
//   That's it — guards, layouts, and nav menus all derive from this config.
//
// roles: undefined  → all authenticated users
// roles: []         → public (no auth required)
// roles: [...]      → only listed roles

// ─── AAJI Admin routes ────────────────────────────────────────────────────────
// Navigation (with groups) comes from Routes/adminNavConfig.ts. Items that
// are not built yet all render AdminPlaceholderPage.

const ADMIN_ROLES = [AppRole.ADMIN, AppRole.DIRECTOR]

const adminPlaceholderRoutes: RouteConfig[] = adminNavLeaves
  .filter((leaf) => !leaf.implemented)
  .map((leaf) => ({
    path: leaf.path,
    component: AdminPlaceholderPage,
    layout: 'admin',
    showInNav: false,
    roles: ADMIN_ROLES,
  }))

const adminRoutes: RouteConfig[] = [
  {
    path: AppPaths.ADMIN_DASHBOARD,
    component: DashboardPage,
    layout: 'admin',
    label: 'Dashboard',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_AGENT_APPROVALS,
    component: AgentApprovalsListPage,
    layout: 'admin',
    label: 'Agent Approvals',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_AGENT_APPROVAL_DETAIL,
    component: AgentApprovalDetailPage,
    layout: 'admin',
    label: 'Agent Approval',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_ELIGIBILITY,
    component: EligibilityListPage,
    layout: 'admin',
    label: 'Eligibility',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_ELIGIBILITY_DETAIL,
    component: EligibilityDetailPage,
    layout: 'admin',
    label: 'Eligibility Case',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_REPORTS,
    component: ReportsCatalogPage,
    layout: 'admin',
    label: 'Reports',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_REPORT_VIEW,
    component: ReportViewPage,
    layout: 'admin',
    label: 'Report',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_COMPANIES,
    component: CompaniesListPage,
    layout: 'admin',
    label: 'Companies',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_COMPANY_NEW,
    component: CompanyFormPage,
    layout: 'admin',
    label: 'Add Company',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_COMPANY_DETAIL,
    component: CompanyDetailPage,
    layout: 'admin',
    label: 'Company',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_COMPANY_EDIT,
    component: CompanyFormPage,
    layout: 'admin',
    label: 'Edit Company',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_ASSESSORS,
    component: AssessorsListPage,
    layout: 'admin',
    label: 'Assessors',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_ASSESSOR_NEW,
    component: AssessorFormPage,
    layout: 'admin',
    label: 'Add Assessor',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_ASSESSOR_DETAIL,
    component: AssessorDetailPage,
    layout: 'admin',
    label: 'Assessor',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_ASSESSOR_EDIT,
    component: AssessorFormPage,
    layout: 'admin',
    label: 'Edit Assessor',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_ASSESSMENT_CENTERS,
    component: AssessmentCentersListPage,
    layout: 'admin',
    label: 'Assessment Centers',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_ASSESSMENT_CENTER_NEW,
    component: AssessmentCenterFormPage,
    layout: 'admin',
    label: 'Add Assessment Center',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_ASSESSMENT_CENTER_DETAIL,
    component: AssessmentCenterDetailPage,
    layout: 'admin',
    label: 'Assessment Center',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_ASSESSMENT_CENTER_EDIT,
    component: AssessmentCenterFormPage,
    layout: 'admin',
    label: 'Edit Assessment Center',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_COMPETENCY_LEVELS,
    component: CompetencyLevelsListPage,
    layout: 'admin',
    label: 'Competency Levels',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_COMPETENCY_LEVEL_NEW,
    component: CompetencyLevelFormPage,
    layout: 'admin',
    label: 'Add Competency Level',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_COMPETENCY_LEVEL_DETAIL,
    component: CompetencyLevelDetailPage,
    layout: 'admin',
    label: 'Competency Level',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_COMPETENCY_LEVEL_EDIT,
    component: CompetencyLevelFormPage,
    layout: 'admin',
    label: 'Edit Competency Level',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_CERTIFICATION_SCHEMES,
    component: CertificationSchemesListPage,
    layout: 'admin',
    label: 'Certification Schemes',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_CERTIFICATION_SCHEME_NEW,
    component: CertificationSchemeFormPage,
    layout: 'admin',
    label: 'Add Certification Scheme',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_CERTIFICATION_SCHEME_DETAIL,
    component: CertificationSchemeDetailPage,
    layout: 'admin',
    label: 'Certification Scheme',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_CERTIFICATION_SCHEME_EDIT,
    component: CertificationSchemeFormPage,
    layout: 'admin',
    label: 'Edit Certification Scheme',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_ROLES,
    component: RolesListPage,
    layout: 'admin',
    label: 'Roles',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_PERMISSIONS,
    component: PermissionsListPage,
    layout: 'admin',
    label: 'Permissions',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_PERMISSION_NEW,
    component: PermissionFormPage,
    layout: 'admin',
    label: 'Add Permission',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_PERMISSION_DETAIL,
    component: PermissionDetailPage,
    layout: 'admin',
    label: 'Permission',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_PERMISSION_EDIT,
    component: PermissionFormPage,
    layout: 'admin',
    label: 'Edit Permission',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_LOOKUP_VALUES,
    component: LookupValuesListPage,
    layout: 'admin',
    label: 'Lookup Values',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_LOOKUP_VALUE_NEW,
    component: LookupValueFormPage,
    layout: 'admin',
    label: 'Add Lookup Value',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_LOOKUP_VALUE_DETAIL,
    component: LookupValueDetailPage,
    layout: 'admin',
    label: 'Lookup Value',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_LOOKUP_VALUE_EDIT,
    component: LookupValueFormPage,
    layout: 'admin',
    label: 'Edit Lookup Value',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_NOTIFICATION_TEMPLATES,
    component: NotificationTemplatesListPage,
    layout: 'admin',
    label: 'Notification Templates',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_NOTIFICATION_TEMPLATE_NEW,
    component: NotificationTemplateFormPage,
    layout: 'admin',
    label: 'Add Notification Template',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_NOTIFICATION_TEMPLATE_DETAIL,
    component: NotificationTemplateDetailPage,
    layout: 'admin',
    label: 'Notification Template',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_NOTIFICATION_TEMPLATE_EDIT,
    component: NotificationTemplateFormPage,
    layout: 'admin',
    label: 'Edit Notification Template',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_EMAIL_TEMPLATES,
    component: EmailTemplatesListPage,
    layout: 'admin',
    label: 'Email Templates',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_EMAIL_TEMPLATE_NEW,
    component: EmailTemplateFormPage,
    layout: 'admin',
    label: 'Add Email Template',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_EMAIL_TEMPLATE_DETAIL,
    component: EmailTemplateDetailPage,
    layout: 'admin',
    label: 'Email Template',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_MASTER_EMAIL_TEMPLATE_EDIT,
    component: EmailTemplateFormPage,
    layout: 'admin',
    label: 'Edit Email Template',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_SYSTEM_USERS,
    component: UsersListPage,
    layout: 'admin',
    label: 'User Management',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_SYSTEM_USER_NEW,
    component: UserFormPage,
    layout: 'admin',
    label: 'Add User',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_SYSTEM_USER_DETAIL,
    component: UserDetailPage,
    layout: 'admin',
    label: 'User',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_SYSTEM_USER_EDIT,
    component: UserFormPage,
    layout: 'admin',
    label: 'Edit User',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_SYSTEM_RBAC,
    component: RbacMatrixPage,
    layout: 'admin',
    label: 'Role-Based Access Control',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_SYSTEM_AUDIT_LOGS,
    component: AuditLogsPage,
    layout: 'admin',
    label: 'Audit Logs',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_SYSTEM_ACTIVITY_LOGS,
    component: ActivityLogsPage,
    layout: 'admin',
    label: 'Activity Logs',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_SYSTEM_CONFIGURATION,
    component: SystemConfigurationPage,
    layout: 'admin',
    label: 'System Configuration',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  ...adminPlaceholderRoutes,
]

// ─── Company PIC routes ─────────────────────────────────────────────────────

const COMPANY_PIC_ROLES = [AppRole.COMPANY_PIC]

const companyPicPlaceholderRoutes: RouteConfig[] = companyPicNavLeaves
  .filter((leaf) => !leaf.implemented)
  .map((leaf) => ({
    path: leaf.path,
    component: AdminPlaceholderPage,
    layout: 'companyPic',
    showInNav: false,
    roles: COMPANY_PIC_ROLES,
  }))

const companyPicRoutes: RouteConfig[] = [
  {
    path: AppPaths.COMPANY_PIC_DASHBOARD,
    component: CompanyPicDashboardPage,
    layout: 'companyPic',
    label: 'Dashboard',
    showInNav: false,
    roles: COMPANY_PIC_ROLES,
  },
  {
    path: AppPaths.COMPANY_PIC_AGENT_APPROVALS,
    component: CompanyPicAgentApprovalsListPage,
    layout: 'companyPic',
    label: 'Agent Approval',
    showInNav: false,
    roles: COMPANY_PIC_ROLES,
  },
  {
    path: AppPaths.COMPANY_PIC_AGENT_APPROVAL_DETAIL,
    component: CompanyPicAgentApprovalDetailPage,
    layout: 'companyPic',
    label: 'Agent Approval Details',
    showInNav: false,
    roles: COMPANY_PIC_ROLES,
  },
  {
    path: AppPaths.COMPANY_PIC_SCHEME_ASSIGNMENT,
    component: CompanyPicSchemeAssignmentPage,
    layout: 'companyPic',
    label: 'Scheme & Form Assignment',
    showInNav: false,
    roles: COMPANY_PIC_ROLES,
  },
  {
    path: AppPaths.COMPANY_PIC_SCHEME_ASSIGNMENT_DETAIL,
    component: CompanyPicSchemeAssignmentDetailPage,
    layout: 'companyPic',
    label: 'Scheme & Form Assignment Details',
    showInNav: false,
    roles: COMPANY_PIC_ROLES,
  },
  {
    path: AppPaths.COMPANY_PIC_DEPOSIT_MANAGEMENT,
    component: CompanyPicDepositManagementPage,
    layout: 'companyPic',
    label: 'Deposit Management',
    showInNav: false,
    roles: COMPANY_PIC_ROLES,
  },
  {
    path: AppPaths.COMPANY_PIC_CANDIDATE_ENROLLMENT,
    component: CompanyPicCandidateEnrollmentPage,
    layout: 'companyPic',
    label: 'Candidate Enrollment',
    showInNav: false,
    roles: COMPANY_PIC_ROLES,
  },
  {
    path: AppPaths.COMPANY_PIC_DEPOSIT_NEW,
    component: CompanyPicTopUpFormPage,
    layout: 'companyPic',
    label: 'New Top-Up',
    showInNav: false,
    roles: COMPANY_PIC_ROLES,
  },
  {
    path: AppPaths.COMPANY_PIC_DEPOSIT_DETAIL,
    component: CompanyPicTopUpDetailPage,
    layout: 'companyPic',
    label: 'Top-Up Details',
    showInNav: false,
    roles: COMPANY_PIC_ROLES,
  },
  {
    path: AppPaths.COMPANY_PIC_DEPOSIT_RESUBMIT,
    component: CompanyPicTopUpFormPage,
    layout: 'companyPic',
    label: 'Resubmit Top-Up',
    showInNav: false,
    roles: COMPANY_PIC_ROLES,
  },
  {
    path: AppPaths.COMPANY_PIC_INVOICE_DETAIL,
    component: CompanyPicInvoiceDetailPage,
    layout: 'companyPic',
    label: 'Invoice',
    showInNav: false,
    roles: COMPANY_PIC_ROLES,
  },
  {
    path: AppPaths.COMPANY_PIC_CANDIDATE_ENROLLMENT_NEW,
    component: CompanyPicEnrolPage,
    layout: 'companyPic',
    label: 'Enroll Candidates',
    showInNav: false,
    roles: COMPANY_PIC_ROLES,
  },
  {
    path: AppPaths.COMPANY_PIC_CANDIDATE_ENROLLMENT_DETAIL,
    component: CompanyPicEnrollmentDetailPage,
    layout: 'companyPic',
    label: 'Enrollment Details',
    showInNav: false,
    roles: COMPANY_PIC_ROLES,
  },
  {
    path: AppPaths.COMPANY_PIC_CANDIDATE_ENROLLMENT_TRANSFER,
    component: CompanyPicEnrollmentTransferPage,
    layout: 'companyPic',
    label: 'Transfer Enrollment',
    showInNav: false,
    roles: COMPANY_PIC_ROLES,
  },
  {
    path: AppPaths.COMPANY_PIC_NOTIFICATIONS,
    component: CompanyPicNotificationsPage,
    layout: 'companyPic',
    label: 'Notifications',
    showInNav: false,
    roles: COMPANY_PIC_ROLES,
  },
  {
    path: AppPaths.COMPANY_PIC_REPORTS,
    component: CompanyPicReportsPage,
    layout: 'companyPic',
    label: 'Reports',
    showInNav: false,
    roles: COMPANY_PIC_ROLES,
  },
  {
    path: AppPaths.COMPANY_PIC_REPORT_VIEW,
    component: CompanyPicReportViewPage,
    layout: 'companyPic',
    label: 'Report',
    showInNav: false,
    roles: COMPANY_PIC_ROLES,
  },
  ...companyPicPlaceholderRoutes,
]

// ─── Finance routes (Module 5) ───────────────────────────────────────────────

const FINANCE_ROLES = [AppRole.FINANCE]

const financePlaceholderRoutes: RouteConfig[] = financeNavLeaves
  .filter((leaf) => !leaf.implemented)
  .map((leaf) => ({
    path: leaf.path,
    component: AdminPlaceholderPage,
    layout: 'finance',
    showInNav: false,
    roles: FINANCE_ROLES,
  }))

const financeRoutes: RouteConfig[] = [
  {
    path: AppPaths.FINANCE_DASHBOARD,
    component: FinanceDashboardPage,
    layout: 'finance',
    label: 'Dashboard',
    showInNav: false,
    roles: FINANCE_ROLES,
  },
  {
    path: AppPaths.FINANCE_DEPOSIT_VERIFICATION,
    component: FinanceDepositVerificationPage,
    layout: 'finance',
    label: 'Deposit Verification',
    showInNav: false,
    roles: FINANCE_ROLES,
  },
  {
    path: AppPaths.FINANCE_DEPOSIT_DETAIL,
    component: FinanceDepositDetailPage,
    layout: 'finance',
    label: 'Deposit Detail',
    showInNav: false,
    roles: FINANCE_ROLES,
  },
  {
    path: AppPaths.FINANCE_DEDUCTIONS,
    component: FinanceFeeDeductionsPage,
    layout: 'finance',
    label: 'Fee Deductions',
    showInNav: false,
    roles: FINANCE_ROLES,
  },
  {
    path: AppPaths.FINANCE_DEDUCTION_NEW,
    component: FinanceNewDeductionPage,
    layout: 'finance',
    label: 'New Fee Deduction',
    showInNav: false,
    roles: FINANCE_ROLES,
  },
  {
    path: AppPaths.FINANCE_DEDUCTION_DETAIL,
    component: FinanceDeductionDetailPage,
    layout: 'finance',
    label: 'Fee Deduction Detail',
    showInNav: false,
    roles: FINANCE_ROLES,
  },
  {
    path: AppPaths.FINANCE_INVOICES,
    component: FinanceInvoicesPage,
    layout: 'finance',
    label: 'Invoices',
    showInNav: false,
    roles: FINANCE_ROLES,
  },
  {
    path: AppPaths.FINANCE_INVOICE_DETAIL,
    component: FinanceInvoiceDetailPage,
    layout: 'finance',
    label: 'Invoice Detail',
    showInNav: false,
    roles: FINANCE_ROLES,
  },
  {
    path: AppPaths.FINANCE_INVOICE_EDIT,
    component: FinanceInvoiceEditPage,
    layout: 'finance',
    label: 'Edit Invoice',
    showInNav: false,
    roles: FINANCE_ROLES,
  },
  ...financePlaceholderRoutes,
]

// ─── LSP Admin routes ───────────────────────────────────────────────────────

const LSP_ROLES = [AppRole.LSP_ADMIN]

const lspPlaceholderRoutes: RouteConfig[] = lspNavLeaves
  .filter((leaf) => !leaf.implemented)
  .map((leaf) => ({
    path: leaf.path,
    component: LspPlaceholderPage,
    layout: 'lsp',
    showInNav: false,
    roles: LSP_ROLES,
  }))

const lspRoutes: RouteConfig[] = [
  {
    path: AppPaths.LSP_DASHBOARD,
    component: LspDashboardPage,
    layout: 'lsp',
    label: 'Dashboard',
    showInNav: false,
    roles: LSP_ROLES,
  },
  // Assessment Schedules (Module 7)
  {
    path: AppPaths.LSP_SCHEDULES,
    component: LspSchedulesListPage,
    layout: 'lsp',
    label: 'Assessment Schedules',
    showInNav: false,
    roles: LSP_ROLES,
  },
  {
    path: AppPaths.LSP_SCHEDULE_CALENDAR,
    component: LspScheduleCalendarPage,
    layout: 'lsp',
    label: 'Schedule Calendar',
    showInNav: false,
    roles: LSP_ROLES,
  },
  {
    path: AppPaths.LSP_SCHEDULE_NEW,
    component: LspScheduleFormPage,
    layout: 'lsp',
    label: 'New Schedule',
    showInNav: false,
    roles: LSP_ROLES,
  },
  {
    path: AppPaths.LSP_SCHEDULE_DETAIL,
    component: LspScheduleDetailPage,
    layout: 'lsp',
    label: 'Schedule Detail',
    showInNav: false,
    roles: LSP_ROLES,
  },
  {
    path: AppPaths.LSP_SCHEDULE_EDIT,
    component: LspScheduleFormPage,
    layout: 'lsp',
    label: 'Edit Schedule',
    showInNav: false,
    roles: LSP_ROLES,
  },
  // Enrollments (Modules 8 and 9)
  {
    path: AppPaths.LSP_ENROLLMENTS,
    component: LspEnrollmentsListPage,
    layout: 'lsp',
    label: 'Enrollments',
    showInNav: false,
    roles: LSP_ROLES,
  },
  // APL Verification (Module 11)
  {
    path: AppPaths.LSP_APL_VERIFICATIONS,
    component: LspAplVerificationsListPage,
    layout: 'lsp',
    label: 'APL Verification',
    showInNav: false,
    roles: LSP_ROLES,
  },
  {
    path: AppPaths.LSP_APL_VERIFICATION_DETAIL,
    component: LspAplVerificationDetailPage,
    layout: 'lsp',
    label: 'APL Verification Detail',
    showInNav: false,
    roles: LSP_ROLES,
  },
  // Candidate Tracking (Module 17)
  {
    path: AppPaths.LSP_CANDIDATES,
    component: LspCandidatesListPage,
    layout: 'lsp',
    label: 'Candidate Tracking',
    showInNav: false,
    roles: LSP_ROLES,
  },
  {
    path: AppPaths.LSP_CANDIDATE_DETAIL,
    component: LspCandidateDetailPage,
    layout: 'lsp',
    label: 'Candidate Timeline',
    showInNav: false,
    roles: LSP_ROLES,
  },
  // Reports (Module 17)
  {
    path: AppPaths.LSP_REPORTS,
    component: LspReportsCatalogPage,
    layout: 'lsp',
    label: 'Reports',
    showInNav: false,
    roles: LSP_ROLES,
  },
  {
    path: AppPaths.LSP_REPORT_VIEW,
    component: LspReportViewPage,
    layout: 'lsp',
    label: 'Report',
    showInNav: false,
    roles: LSP_ROLES,
  },
  // Certificates (Module 16)
  {
    path: AppPaths.LSP_CERTIFICATES,
    component: LspCertificatesListPage,
    layout: 'lsp',
    label: 'Certificates',
    showInNav: false,
    roles: LSP_ROLES,
  },
  // Notifications (Module 9)
  {
    path: AppPaths.LSP_NOTIFICATIONS,
    component: LspNotificationsPage,
    layout: 'lsp',
    label: 'Notifications',
    showInNav: false,
    roles: LSP_ROLES,
  },
  ...lspPlaceholderRoutes,
]

// ─── Protected Routes — require authentication ────────────────────────────────

export const protectedRoutes: RouteConfig[] = [
  // ── Shared — all authenticated roles ──────────────────────────────────────

  {
    path: AppPaths.PROFILE,
    component: ProfilePage,
    layout: 'main',
    label: 'Profile',
    showInNav: false,
    // roles omitted → every authenticated user can access this route
  },

  // ── AAJI Admin + Director only ──────────────────────────────────────────────
  ...adminRoutes,

  // ── Company PIC only ────────────────────────────────────────────────────────
  ...companyPicRoutes,

  // ── AAJI Finance only ──────────────────────────────────────────────────────
  ...financeRoutes,

  // ── LSP Admin only ──────────────────────────────────────────────────────────
  ...lspRoutes,
]

// ─── Public Routes — no authentication required ─────────────────────────────

export const publicRoutes: RouteConfig[] = [
  // ── Agent Registration — open to everyone (no login required) ─────────────
  {
    path: AppPaths.AGENT_REGISTRATION,
    component: SimpleAgentRegistrationPage,
    layout: 'main',
    label: 'Agent Registration',
    icon: 'file-text',
    showInNav: true,
    roles: [], // public — no auth required
  },
]

export const errorRoutes: RouteConfig[] = [
  {
    path: AppPaths.UNAUTHORIZED,
    component: UnauthorizedPage,
    layout: 'none',
  },
  {
    path: AppPaths.NOT_FOUND,
    component: NotFoundPage,
    layout: 'none',
  },
]
