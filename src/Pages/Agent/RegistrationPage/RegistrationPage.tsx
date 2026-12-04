import { useState } from 'react'

import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import { Button } from '@project/Components/Common/Button'
import { Input } from '@project/Components/Common/Input'
import { Select } from '@project/Components/Common/Select'
import Textarea from '@project/Components/Common/Textarea'
import { AppPaths } from '@project/Routes/paths'

// ── Dropdown Options ──────────────────────────────────────────────────────

const CERTIFICATION_TYPES = [
  { value: 'CL', label: 'CL – Competency Level' },
  { value: 'JK3', label: 'JK3' },
  { value: 'JK4', label: 'JK4' },
  { value: 'Portfolio', label: 'Portfolio' },
]

const COMPANY_PICS = [
  { value: 'Ravi Patel', label: 'Ravi Patel' },
  { value: 'Amit Sharma', label: 'Amit Sharma' },
  { value: 'Deepa Nair', label: 'Deepa Nair' },
  { value: 'Arjun Singh', label: 'Arjun Singh' },
  { value: 'Priya Verma', label: 'Priya Verma' },
  { value: 'Maya Desai', label: 'Maya Desai' },
  { value: 'Vikram Reddy', label: 'Vikram Reddy' },
  { value: 'Sita Kumari', label: 'Sita Kumari' },
]

const CITIES = [
  { value: 'Jakarta', label: 'Jakarta' },
  { value: 'Bandung', label: 'Bandung' },
  { value: 'Surabaya', label: 'Surabaya' },
  { value: 'Medan', label: 'Medan' },
  { value: 'Bekasi', label: 'Bekasi' },
  { value: 'Depok', label: 'Depok' },
  { value: 'Tangerang', label: 'Tangerang' },
  { value: 'Semarang', label: 'Semarang' },
  { value: 'Yogyakarta', label: 'Yogyakarta' },
  { value: 'Denpasar', label: 'Denpasar' },
]

const POSITIONS = [
  { value: 'T1', label: 'T1 – Entry-Level Marketing Agent' },
  { value: 'T2', label: 'T2 – Career Marketing Agent' },
  { value: 'M1', label: 'M1 – Junior Marketing Manager' },
  { value: 'M2', label: 'M2 – Senior Marketing Manager' },
]

const RELIGIONS = [
  { value: 'Islam', label: 'Islam' },
  { value: 'Protestant Christianity', label: 'Protestant Christianity' },
  { value: 'Catholic Christianity', label: 'Catholic Christianity' },
  { value: 'Hinduism', label: 'Hinduism' },
  { value: 'Buddhism', label: 'Buddhism' },
  { value: 'Other', label: 'Other' },
]

const EDUCATION_LEVELS = [
  { value: 'SD', label: 'Primary School (SD)' },
  { value: 'SLTP', label: 'Junior Secondary School (SLTP)' },
  { value: 'SLTA', label: 'Senior Secondary School (SLTA)' },
  { value: 'D1', label: 'Diploma 1 (D1)' },
  { value: 'D2', label: 'Diploma 2 (D2)' },
  { value: 'D3', label: 'Diploma 3 (D3)' },
  { value: 'D4', label: 'Diploma 4 (D4)' },
  { value: 'S1', label: "Bachelor's Degree (S1)" },
  { value: 'S2', label: "Master's Degree (S2)" },
  { value: 'S3', label: 'Doctoral Degree (S3)' },
]

const PRODUCT_TYPES = [
  { value: 'Traditional', label: 'Traditional' },
  { value: 'Unit Link', label: 'Unit Link' },
  { value: 'Limited', label: 'Limited' },
  { value: 'Bancassurance', label: 'Bancassurance' },
]

const PROVINCES = [
  { value: 'DKI Jakarta', label: 'DKI Jakarta' },
  { value: 'West Java', label: 'West Java' },
  { value: 'East Java', label: 'East Java' },
  { value: 'North Sumatra', label: 'North Sumatra' },
  { value: 'Banten', label: 'Banten' },
  { value: 'Central Java', label: 'Central Java' },
  { value: 'DI Yogyakarta', label: 'DI Yogyakarta' },
  { value: 'Bali', label: 'Bali' },
]

// ── Zod Schema ────────────────────────────────────────────────────────────

const registrationSchema = z.object({
  // Certification & Company
  certificationType: z.string().min(1, 'Certification type is required'),
  companyPIC: z.string().min(1, 'Company PIC is required'),

  // Personal Information
  name: z.string().min(1, 'Agent name is required'),
  code: z.string().min(1, 'Agent code is required'),
  address: z.string().min(1, 'Residential address is required'),
  city: z.string().min(1, 'City is required'),
  phone: z
    .string()
    .min(1, 'Phone number is required')
    .regex(/^\d+$/, 'Digits only'),
  idCardNumber: z
    .string()
    .min(1, 'ID Card number is required')
    .regex(/^\d+$/, 'Digits only'),
  placeOfBirth: z.string().min(1, 'Place of birth is required'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.string().min(1, 'Gender is required'),
  maritalStatus: z.string().min(1, 'Marital status is required'),
  religion: z.string().min(1, 'Religion is required'),
  education: z.string().min(1, 'Education level is required'),

  // Employment Information
  officeCity: z.string().min(1, 'Office city is required'),
  position: z.string().min(1, 'Position is required'),
  supervisorName: z.string().min(1, 'Supervisor name is required'),
  companyJoiningDate: z.string().min(1, 'Company joining date is required'),
  insuranceIndustryDate: z
    .string()
    .min(1, 'Insurance industry date is required'),
  productType: z.string().min(1, 'Product type is required'),
  // eslint-disable-next-line @typescript-eslint/no-deprecated
  email: z.string().email('Invalid email address'),

  // ID Card Address
  idCardRt: z.string().min(1, 'RT is required'),
  idCardRw: z.string().min(1, 'RW is required'),
  idCardDistrict: z.string().min(1, 'District is required'),
  idCardVillage: z.string().min(1, 'Village is required'),
  idCardCity: z.string().min(1, 'City is required'),
  idCardProvince: z.string().min(1, 'Province is required'),

  // Current Address
  currentAddress: z.string().min(1, 'Current address is required'),
  currentRt: z.string().min(1, 'RT is required'),
  currentRw: z.string().min(1, 'RW is required'),
  currentDistrict: z.string().min(1, 'District is required'),
  currentVillage: z.string().min(1, 'Village is required'),
  currentCity: z.string().min(1, 'City is required'),
  currentProvince: z.string().min(1, 'Province is required'),

  // Documents & Declaration
  declaration: z.boolean().refine((val) => val, 'Declaration must be checked'),
})

type RegistrationFormValues = z.infer<typeof registrationSchema>

// ── Helper ────────────────────────────────────────────────────────────────

const err = (
  errors: Record<string, { message?: string } | undefined>,
  field: string
): string | undefined => errors[field]?.message

// ── Section Component ─────────────────────────────────────────────────────

const Section = ({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) => (
  <div className="mb-8">
    <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
      <span className="w-2 h-2 rounded-full bg-primary-600" />
      {title}
    </h2>
    <div className="space-y-4">{children}</div>
  </div>
)

// ── Field Row Component ───────────────────────────────────────────────────

const FieldRow = ({ children }: { children: React.ReactNode }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>
)

// ── RegistrationPage ────────────────────────────────────────────────

export const RegistrationPage: React.FC = () => {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isOCRProcessing, setIsOCRProcessing] = useState(false)
  const [ocrProgress, setOcrProgress] = useState(0)
  const [extractedData, setExtractedData] = useState<Record<string, string>>({})
  const [idCardImage, setIdCardImage] = useState<string | null>(null)

  const [selfieImage, setSelfieImage] = useState<string | null>(null)
  const [selfieVerified, setSelfieVerified] = useState(false)
  const [selfieVerifying, setSelfieVerifying] = useState(false)

  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      certificationType: '',
      companyPIC: '',
      name: '',
      code: '',
      address: '',
      city: '',
      phone: '',
      idCardNumber: '',
      placeOfBirth: '',
      dateOfBirth: '',
      gender: '',
      maritalStatus: '',
      religion: '',
      education: '',
      officeCity: '',
      position: '',
      supervisorName: '',
      companyJoiningDate: '',
      insuranceIndustryDate: '',
      productType: '',
      email: '',
      idCardRt: '',
      idCardRw: '',
      idCardDistrict: '',
      idCardVillage: '',
      idCardCity: '',
      idCardProvince: '',
      currentAddress: '',
      currentRt: '',
      currentRw: '',
      currentDistrict: '',
      currentVillage: '',
      currentCity: '',
      currentProvince: '',
      declaration: false,
    },
  })

  // ── Handlers ──────────────────────────────────────────────────────────

  const handleIDCardUpload = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      setIdCardImage(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleOCRProcess = () => {
    setIsOCRProcessing(true)
    setOcrProgress(0)

    const interval = setInterval(() => {
      setOcrProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsOCRProcessing(false)
          setExtractedData({
            name: 'Ravi Patel',
            idCardNumber: '3171234567890001',
            address: 'Jl. Sudirman No. 123, Central Jakarta',
            city: 'Jakarta',
            province: 'DKI Jakarta',
          })
          // Populate form with extracted data (read-only review)
          form.setValue('name', 'Ravi Patel')
          form.setValue('idCardNumber', '3171234567890001')
          form.setValue('address', 'Jl. Sudirman No. 123, Central Jakarta')
          form.setValue('city', 'Jakarta')
          form.setValue('idCardCity', 'Jakarta')
          form.setValue('idCardProvince', 'DKI Jakarta')
          return 100
        }
        return prev + 10
      })
    }, 200)
  }

  const handleSelfieUpload = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      setSelfieImage(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleSelfieVerify = async () => {
    setSelfieVerifying(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setSelfieVerifying(false)
    setSelfieVerified(true)
  }

  const onSubmit = async (_values: RegistrationFormValues) => {
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setIsSubmitting(false)
    void navigate(AppPaths.AGENT_REGISTRATION_SUCCESS, { replace: true })
  }

  const handleSaveDraft = () => {
    // Save draft logic would go here
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Agent Registration Form
        </h1>
        <p className="text-gray-600 mt-1">
          Please complete all fields below to register as an insurance agent.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          form
            .handleSubmit(onSubmit)(e)
            .catch(() => null)
        }}
        className="space-y-8"
        noValidate
      >
        {/* Section 1: Certification & Company */}
        <Section title="Certification & Company">
          <FieldRow>
            <Select
              label="Certification Type"
              options={CERTIFICATION_TYPES}
              placeholder="Select certification type"
              {...form.register('certificationType')}
              error={err(form.formState.errors, 'certificationType')}
              fullWidth
            />
            <Select
              label="Company PIC"
              options={COMPANY_PICS}
              placeholder="Select Company PIC"
              {...form.register('companyPIC')}
              error={err(form.formState.errors, 'companyPIC')}
              fullWidth
            />
          </FieldRow>
        </Section>

        {/* Section 2: Personal Information */}
        <Section title="Personal Information">
          <FieldRow>
            <Input
              label="Marketing Agent Name"
              placeholder="Full name as per National ID Card (KTP)"
              {...form.register('name')}
              error={err(form.formState.errors, 'name')}
              fullWidth
            />
            <Input
              label="Marketing Agent Code"
              placeholder="Code assigned by insurance company"
              {...form.register('code')}
              error={err(form.formState.errors, 'code')}
              fullWidth
            />
          </FieldRow>
          <Input
            label="Residential Address"
            placeholder="Enter your complete residential address"
            {...form.register('address')}
            error={err(form.formState.errors, 'address')}
            fullWidth
          />
          <FieldRow>
            <Select
              label="City of Residence"
              options={CITIES}
              placeholder="Select city"
              {...form.register('city')}
              error={err(form.formState.errors, 'city')}
              fullWidth
            />
            <Input
              type="tel"
              label="Mobile / Telephone Number"
              placeholder="Digits only"
              {...form.register('phone')}
              error={err(form.formState.errors, 'phone')}
              fullWidth
            />
          </FieldRow>
          <FieldRow>
            <Input
              label="National ID Card Number"
              placeholder="Without special characters"
              {...form.register('idCardNumber')}
              error={err(form.formState.errors, 'idCardNumber')}
              fullWidth
            />
            <Input
              label="Place of Birth"
              placeholder="City of birth as per KTP"
              {...form.register('placeOfBirth')}
              error={err(form.formState.errors, 'placeOfBirth')}
              fullWidth
            />
          </FieldRow>
          <FieldRow>
            <Input
              type="date"
              label="Date of Birth"
              {...form.register('dateOfBirth')}
              error={err(form.formState.errors, 'dateOfBirth')}
              fullWidth
            />
            <Select
              label="Gender"
              options={[
                { value: 'male', label: 'Male' },
                { value: 'female', label: 'Female' },
              ]}
              placeholder="Select gender"
              {...form.register('gender')}
              error={err(form.formState.errors, 'gender')}
              fullWidth
            />
          </FieldRow>
          <FieldRow>
            <Select
              label="Marital Status"
              options={[
                { value: 'single', label: 'Single' },
                { value: 'married', label: 'Married' },
              ]}
              placeholder="Select marital status"
              {...form.register('maritalStatus')}
              error={err(form.formState.errors, 'maritalStatus')}
              fullWidth
            />
            <Select
              label="Religion"
              options={RELIGIONS}
              placeholder="Select religion"
              {...form.register('religion')}
              error={err(form.formState.errors, 'religion')}
              fullWidth
            />
          </FieldRow>
          <Select
            label="Highest Level of Education"
            options={EDUCATION_LEVELS}
            placeholder="Select education level"
            {...form.register('education')}
            error={err(form.formState.errors, 'education')}
            fullWidth
          />
        </Section>

        {/* Section 3: Employment Information */}
        <Section title="Employment & Company Information">
          <FieldRow>
            <Select
              label="Office City"
              options={CITIES}
              placeholder="Select office city"
              {...form.register('officeCity')}
              error={err(form.formState.errors, 'officeCity')}
              fullWidth
            />
            <Select
              label="Position"
              options={POSITIONS}
              placeholder="Select position"
              {...form.register('position')}
              error={err(form.formState.errors, 'position')}
              fullWidth
            />
          </FieldRow>
          <Input
            label="Direct Supervisor's Name"
            placeholder="Supervisor's full name"
            {...form.register('supervisorName')}
            error={err(form.formState.errors, 'supervisorName')}
            fullWidth
          />
          <FieldRow>
            <Input
              type="date"
              label="Company Joining Date"
              {...form.register('companyJoiningDate')}
              error={err(form.formState.errors, 'companyJoiningDate')}
              fullWidth
            />
            <Input
              type="date"
              label="Date of Entry into Insurance Industry"
              {...form.register('insuranceIndustryDate')}
              error={err(form.formState.errors, 'insuranceIndustryDate')}
              fullWidth
            />
          </FieldRow>
          <FieldRow>
            <Select
              label="Product Type"
              options={PRODUCT_TYPES}
              placeholder="Select product type"
              {...form.register('productType')}
              error={err(form.formState.errors, 'productType')}
              fullWidth
            />
            <Input
              type="email"
              label="Agent Email Address"
              placeholder="Valid email address"
              {...form.register('email')}
              error={err(form.formState.errors, 'email')}
              fullWidth
            />
          </FieldRow>
        </Section>

        {/* Section 4: ID Card Address */}
        <Section title="National ID Card Address">
          <FieldRow>
            <Input
              label="RT – ID Card Address"
              placeholder="e.g. 001"
              {...form.register('idCardRt')}
              error={err(form.formState.errors, 'idCardRt')}
              fullWidth
            />
            <Input
              label="RW – ID Card Address"
              placeholder="e.g. 005"
              {...form.register('idCardRw')}
              error={err(form.formState.errors, 'idCardRw')}
              fullWidth
            />
          </FieldRow>
          <FieldRow>
            <Input
              label="District – ID Card Address"
              placeholder="District"
              {...form.register('idCardDistrict')}
              error={err(form.formState.errors, 'idCardDistrict')}
              fullWidth
            />
            <Input
              label="Village/Sub-district – ID Card Address"
              placeholder="Village"
              {...form.register('idCardVillage')}
              error={err(form.formState.errors, 'idCardVillage')}
              fullWidth
            />
          </FieldRow>
          <FieldRow>
            <Select
              label="City/Regency – ID Card Address"
              options={CITIES}
              placeholder="Select city"
              {...form.register('idCardCity')}
              error={err(form.formState.errors, 'idCardCity')}
              fullWidth
            />
            <Select
              label="Province – ID Card Address"
              options={PROVINCES}
              placeholder="Select province"
              {...form.register('idCardProvince')}
              error={err(form.formState.errors, 'idCardProvince')}
              fullWidth
            />
          </FieldRow>
        </Section>

        {/* Section 5: Current Residential Address */}
        <Section title="Current Residential Address">
          <Textarea
            label="Current Residential Address"
            placeholder="Enter your current address"
            {...form.register('currentAddress')}
            error={err(form.formState.errors, 'currentAddress')}
            fullWidth
            rows={3}
          />
          <FieldRow>
            <Input
              label="RT – Current Address"
              placeholder="e.g. 001"
              {...form.register('currentRt')}
              error={err(form.formState.errors, 'currentRt')}
              fullWidth
            />
            <Input
              label="RW – Current Address"
              placeholder="e.g. 005"
              {...form.register('currentRw')}
              error={err(form.formState.errors, 'currentRw')}
              fullWidth
            />
          </FieldRow>
          <FieldRow>
            <Input
              label="District – Current Address"
              placeholder="District"
              {...form.register('currentDistrict')}
              error={err(form.formState.errors, 'currentDistrict')}
              fullWidth
            />
            <Input
              label="Village/Sub-district – Current Address"
              placeholder="Village"
              {...form.register('currentVillage')}
              error={err(form.formState.errors, 'currentVillage')}
              fullWidth
            />
          </FieldRow>
          <FieldRow>
            <Select
              label="City/Regency – Current Address"
              options={CITIES}
              placeholder="Select city"
              {...form.register('currentCity')}
              error={err(form.formState.errors, 'currentCity')}
              fullWidth
            />
            <Select
              label="Province – Current Address"
              options={PROVINCES}
              placeholder="Select province"
              {...form.register('currentProvince')}
              error={err(form.formState.errors, 'currentProvince')}
              fullWidth
            />
          </FieldRow>
        </Section>

        {/* Section 6: Document Upload & OCR */}
        <Section title="Document Upload & OCR Verification">
          <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                National ID Card (KTP) Upload
              </label>
              <div className="flex items-center gap-4 border-2 border-dashed border-gray-300 rounded-lg bg-white p-6 hover:border-primary-500 hover:bg-primary-50 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handleIDCardUpload(file)
                  }}
                />
                <label className="cursor-pointer flex flex-col items-center gap-2">
                  <svg
                    className="w-8 h-8 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12M3 21h18z"
                    />
                  </svg>
                  <span className="text-sm text-gray-600 font-medium">
                    {idCardImage ? 'Image uploaded' : 'Choose ID Card file'}
                  </span>
                </label>
              </div>
              {idCardImage && (
                <div className="mt-3 flex items-center gap-3">
                  <span className="text-xs text-green-600 font-medium">
                    ✓ ID Card uploaded
                  </span>
                  <button
                    onClick={() => {
                      handleOCRProcess()
                    }}
                    disabled={isOCRProcessing}
                    className="px-4 py-2 text-sm font-medium text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                  >
                    {isOCRProcessing ? 'Processing OCR…' : 'Run OCR Extraction'}
                  </button>
                </div>
              )}
            </div>

            {isOCRProcessing && (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    OCR Extraction
                  </span>
                  <span className="text-sm font-medium text-primary-600">
                    {ocrProgress}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-primary-600 transition-all duration-300"
                    style={{ width: `${String(ocrProgress)}%` }}
                  />
                </div>
              </div>
            )}

            {Object.keys(extractedData).length > 0 && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">
                  OCR Extracted Information (Review & Edit)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Extracted Name"
                    {...form.register('name')}
                    error={err(form.formState.errors, 'name')}
                    fullWidth
                    defaultValue={extractedData.name ?? ''}
                  />
                  <Input
                    label="Extracted ID Card Number"
                    {...form.register('idCardNumber')}
                    error={err(form.formState.errors, 'idCardNumber')}
                    fullWidth
                    defaultValue={extractedData.idCardNumber ?? ''}
                  />
                  <Input
                    label="Extracted Address"
                    {...form.register('address')}
                    error={err(form.formState.errors, 'address')}
                    fullWidth
                    defaultValue={extractedData.address ?? ''}
                  />
                  <FieldRow>
                    <Input
                      label="Extracted City"
                      {...form.register('city')}
                      error={err(form.formState.errors, 'city')}
                      fullWidth
                      defaultValue={extractedData.city ?? ''}
                    />
                    <Input
                      label="Extracted Province"
                      {...form.register('idCardProvince')}
                      error={err(form.formState.errors, 'idCardProvince')}
                      fullWidth
                      defaultValue={extractedData.province ?? ''}
                    />
                  </FieldRow>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Please review the OCR-extracted information above. You can
                  edit any field if needed.
                </p>
              </div>
            )}
          </div>
        </Section>

        {/* Section 7: Selfie Capture */}
        <Section title="Agent Selfie Capture">
          <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload or Capture Selfie
              </label>
              <div className="flex items-center gap-4 border-2 border-dashed border-gray-300 rounded-lg bg-white p-6 hover:border-primary-500 hover:bg-primary-50 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handleSelfieUpload(file)
                  }}
                />
                <label className="cursor-pointer flex flex-col items-center gap-2">
                  <svg
                    className="w-8 h-8 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12M3 21h18z"
                    />
                  </svg>
                  <span className="text-sm text-gray-600 font-medium">
                    {selfieImage ? 'Selfie uploaded' : 'Choose Selfie file'}
                  </span>
                </label>
              </div>
            </div>

            {selfieImage && (
              <div className="mt-4 flex flex-col items-center gap-3">
                <div className="aspect-square bg-gray-100 rounded-lg border border-gray-200 overflow-hidden relative w-48 h-48">
                  <img
                    src={selfieImage}
                    alt="Selfie"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setSelfieImage(null)
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    Retake
                  </button>
                  <button
                    onClick={() => void handleSelfieVerify()}
                    disabled={selfieVerifying || selfieVerified}
                    className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
                  >
                    {selfieVerifying
                      ? 'Verifying…'
                      : selfieVerified
                        ? 'Verified ✓'
                        : 'Verify Selfie'}
                  </button>
                </div>
                {selfieVerified && (
                  <p className="text-xs text-green-600 font-medium mt-1">
                    Selfie verification successful
                  </p>
                )}
              </div>
            )}
          </div>
        </Section>

        {/* Section 8: Electronic Signature */}
        <Section title="Electronic Signature">
          <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-3">
                Draw your electronic signature using your mouse or touchscreen.
              </p>
              <div className="border-2 border-dashed border-gray-300 rounded-lg bg-white w-full max-w-md aspect-video relative">
                <canvas
                  className="w-full h-full cursor-crosshair"
                  width={400}
                  height={200}
                />
              </div>
              <div className="flex gap-3 mt-3">
                <button className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                  Clear
                </button>
                <button
                  onClick={handleSaveDraft}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
                >
                  Confirm Signature
                </button>
              </div>
            </div>
          </div>
        </Section>

        {/* Section 9: Declaration */}
        <Section title="Registration Declaration">
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              {...form.register('declaration')}
              className="mt-1 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <label className="text-sm text-gray-700 cursor-pointer leading-relaxed">
              I hereby declare that all information provided in this
              registration form is true, accurate, and complete to the best of
              my knowledge. I understand that any false information may result
              in rejection of my application.
            </label>
          </div>
          {form.formState.errors.declaration && (
            <p className="mt-1 text-sm text-danger-600">
              Please confirm the declaration to proceed.
            </p>
          )}
        </Section>

        {/* Submit Actions */}
        <div className="pt-8 flex flex-col sm:flex-row sm:justify-end gap-3">
          <Button
            variant="ghost"
            onClick={handleSaveDraft}
            disabled={isSubmitting}
          >
            Save as Draft
          </Button>
          <Button
            type="submit"
            variant="primary"
            fullWidth={false}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting…' : 'Submit Registration'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default RegistrationPage
