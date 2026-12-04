import { useState } from 'react'

import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import { Button } from '@project/Components/Common/Button'
import { DocumentUpload } from '@project/Components/Common/DocumentUpload'
import { Input } from '@project/Components/Common/Input'
import { Select } from '@project/Components/Common/Select'
import { SignaturePad } from '@project/Components/Common/SignaturePad'
import Textarea from '@project/Components/Common/Textarea'
import { AppPaths } from '@project/Routes/paths'
import {
  type AgentRegistrationRequest,
  useSaveDraftMutation,
  useSubmitRegistrationMutation,
} from '@project/Store/Api/agent.api'
import {
  extractOCRDataFromImage,
  type SelfieVerificationResult,
  verifySelfieQuality,
} from '@project/Utils/documentUtils'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'
import { type SignatureData } from '@project/Utils/signatureUtils'

// ── Dropdown Options ──────────────────────────────────────────────────────

const CERTIFICATION_TYPES = [
  { value: 'CL', label: 'CL – Competency Level' },
  { value: 'JK3', label: 'JK3' },
  { value: 'JK4', label: 'JK4' },
  { value: 'Portfolio', label: 'Portfolio' },
]

// Insurance companies list (in production, this would come from an API)
const INSURANCE_COMPANIES = [
  { value: 'PT_AXA_LIFE', label: 'PT AXA Life Indonesia' },
  { value: 'PT_ALLIANZ', label: 'PT Asuransi Allianz Utama' },
  { value: 'PT_BRI_LIFE', label: 'PT BRI Life' },
  { value: 'PT_MANDIRI_LIFE', label: 'PT Mandiri Life' },
  { value: 'PT_LIPPO_LIFE', label: 'PT Lippo Life' },
  { value: 'PT_BJAKSANA', label: 'PT Bjaksana Asuransi Jiwa' },
  { value: 'PT_SEQUIS_LIFE', label: 'PT Sequis Life' },
  { value: 'PT_PANIN_LIFE', label: 'PT Panin Life' },
  { value: 'PT_PRUDENTIAL', label: 'PT Prudential Life' },
  { value: 'PT_MANULIFE', label: 'PT Manulife Indonesia' },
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
  signature: z.string().min(1, 'Electronic signature is required'),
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
  const [isOCRProcessing, setIsOCRProcessing] = useState(false)
  const [ocrProgress, setOcrProgress] = useState(0)
  const [extractedData, setExtractedData] = useState<Record<string, string>>({})
  const [idCardImage, setIdCardImage] = useState<string | null>(null)

  const [selfieImage, setSelfieImage] = useState<string | null>(null)
  const [selfieVerified, setSelfieVerified] = useState(false)
  const [selfieVerifying, setSelfieVerifying] = useState(false)
  const [selfieVerificationResult, setSelfieVerificationResult] =
    useState<SelfieVerificationResult | null>(null)

  const [signatureConfirmed, setSignatureConfirmed] = useState(false)

  // RTK Query mutations
  const [submitRegistrationMutation, { isLoading: isSubmitting }] =
    useSubmitRegistrationMutation()
  const [saveDraftMutation, { isLoading: isSavingDraft }] =
    useSaveDraftMutation()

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
      signature: '',
    },
  })

  // ── Handlers ──────────────────────────────────────────────────────────

  const handleIDCardUpload = (_file: File, dataUrl: string) => {
    setIdCardImage(dataUrl)
  }

  const handleOCRProcess = async () => {
    if (!idCardImage) return

    setIsOCRProcessing(true)
    setOcrProgress(0)

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setOcrProgress((prev) => Math.min(prev + 15, 95))
      }, 300)

      // Extract OCR data
      const extractedOCRData = await extractOCRDataFromImage(idCardImage)

      clearInterval(progressInterval)
      setOcrProgress(100)

      // Convert to record format
      const recordData: Record<string, string> = {}
      if (extractedOCRData.name) recordData.name = extractedOCRData.name
      if (extractedOCRData.idCardNumber)
        recordData.idCardNumber = extractedOCRData.idCardNumber
      if (extractedOCRData.address)
        recordData.address = extractedOCRData.address
      if (extractedOCRData.city) recordData.city = extractedOCRData.city
      if (extractedOCRData.placeOfBirth)
        recordData.placeOfBirth = extractedOCRData.placeOfBirth
      if (extractedOCRData.dateOfBirth)
        recordData.dateOfBirth = extractedOCRData.dateOfBirth
      if (extractedOCRData.province)
        recordData.province = extractedOCRData.province

      setExtractedData(recordData)

      // Populate form with extracted data
      if (extractedOCRData.name) form.setValue('name', extractedOCRData.name)
      if (extractedOCRData.idCardNumber)
        form.setValue('idCardNumber', extractedOCRData.idCardNumber)
      if (extractedOCRData.address)
        form.setValue('address', extractedOCRData.address)
      if (extractedOCRData.city) form.setValue('city', extractedOCRData.city)
      if (extractedOCRData.placeOfBirth)
        form.setValue('placeOfBirth', extractedOCRData.placeOfBirth)
      if (extractedOCRData.dateOfBirth)
        form.setValue('dateOfBirth', extractedOCRData.dateOfBirth)
      if (extractedOCRData.province) {
        form.setValue('idCardProvince', extractedOCRData.province)
        form.setValue('idCardCity', extractedOCRData.city ?? '')
      }

      showSuccessToast('OCR extraction completed successfully')

      setTimeout(() => {
        setOcrProgress(0)
      }, 1000)
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('OCR extraction failed:', error)
      showErrorToast(
        error instanceof Error ? error.message : 'OCR extraction failed'
      )
      setOcrProgress(0)
    } finally {
      setIsOCRProcessing(false)
    }
  }

  const handleSelfieUpload = (_file: File, dataUrl: string) => {
    setSelfieImage(dataUrl)
    setSelfieVerified(false)
    setSelfieVerificationResult(null)
  }

  const handleSelfieVerify = async () => {
    if (!selfieImage) return

    setSelfieVerifying(true)
    try {
      const result = await verifySelfieQuality(selfieImage)
      setSelfieVerificationResult(result)

      if (result.verified) {
        setSelfieVerified(true)
        showSuccessToast('Selfie verification successful')
      } else {
        showErrorToast(`Selfie issues detected:\n${result.issues.join('\n')}`)
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Selfie verification failed:', error)
      showErrorToast(
        error instanceof Error ? error.message : 'Verification failed'
      )
    } finally {
      setSelfieVerifying(false)
    }
  }

  const handleSignatureChange = (data: SignatureData) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    data
  }

  const handleSignatureCapture = (dataUrl: string) => {
    form.setValue('signature', dataUrl)
    setSignatureConfirmed(true)
    showSuccessToast('Signature captured successfully')
  }

  const onSubmit = async (values: RegistrationFormValues) => {
    // Validate all document requirements before submission
    if (!idCardImage) {
      showErrorToast('Please upload your ID Card')
      return
    }

    if (!Object.keys(extractedData).length) {
      showErrorToast('Please run OCR extraction on your ID Card')
      return
    }

    if (!selfieImage) {
      showErrorToast('Please upload a selfie')
      return
    }

    if (!selfieVerified) {
      showErrorToast('Please verify your selfie')
      return
    }

    if (!signatureConfirmed) {
      showErrorToast('Please confirm your electronic signature')
      return
    }

    try {
      // Transform form values to API request payload
      const payload: AgentRegistrationRequest = {
        certificationType: values.certificationType,
        companyPIC: values.companyPIC,
        name: values.name,
        code: values.code,
        address: values.address,
        city: values.city,
        phone: values.phone,
        idCardNumber: values.idCardNumber,
        placeOfBirth: values.placeOfBirth,
        dateOfBirth: values.dateOfBirth,
        gender: values.gender,
        maritalStatus: values.maritalStatus,
        religion: values.religion,
        education: values.education,
        officeCity: values.officeCity,
        position: values.position,
        supervisorName: values.supervisorName,
        companyJoiningDate: values.companyJoiningDate,
        insuranceIndustryDate: values.insuranceIndustryDate,
        productType: values.productType,
        email: values.email,
        idCardRt: values.idCardRt,
        idCardRw: values.idCardRw,
        idCardDistrict: values.idCardDistrict,
        idCardVillage: values.idCardVillage,
        idCardCity: values.idCardCity,
        idCardProvince: values.idCardProvince,
        currentAddress: values.currentAddress,
        currentRt: values.currentRt,
        currentRw: values.currentRw,
        currentDistrict: values.currentDistrict,
        currentVillage: values.currentVillage,
        currentCity: values.currentCity,
        currentProvince: values.currentProvince,
        idCardImage,
        selfieImage,
        signature: values.signature,
        declaration: values.declaration,
      }

      const result = await submitRegistrationMutation(payload).unwrap()

      showSuccessToast(result.message)
      void navigate(AppPaths.AGENT_REGISTRATION_SUCCESS, { replace: true })
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Registration submission failed'
      showErrorToast(message)
      // eslint-disable-next-line no-console
      console.error('Submit error:', error)
      showErrorToast(
        error instanceof Error ? error.message : 'Submission failed'
      )
    }
  }

  const handleSaveDraft = async () => {
    if (!form.getValues('name')) {
      showErrorToast('Please fill in at least the agent name before saving')
      return
    }

    try {
      const values = form.getValues()
      const payload: AgentRegistrationRequest = {
        certificationType: values.certificationType,
        companyPIC: values.companyPIC,
        name: values.name,
        code: values.code,
        address: values.address,
        city: values.city,
        phone: values.phone,
        idCardNumber: values.idCardNumber,
        placeOfBirth: values.placeOfBirth,
        dateOfBirth: values.dateOfBirth,
        gender: values.gender,
        maritalStatus: values.maritalStatus,
        religion: values.religion,
        education: values.education,
        officeCity: values.officeCity,
        position: values.position,
        supervisorName: values.supervisorName,
        companyJoiningDate: values.companyJoiningDate,
        insuranceIndustryDate: values.insuranceIndustryDate,
        productType: values.productType,
        email: values.email,
        idCardRt: values.idCardRt,
        idCardRw: values.idCardRw,
        idCardDistrict: values.idCardDistrict,
        idCardVillage: values.idCardVillage,
        idCardCity: values.idCardCity,
        idCardProvince: values.idCardProvince,
        currentAddress: values.currentAddress,
        currentRt: values.currentRt,
        currentRw: values.currentRw,
        currentDistrict: values.currentDistrict,
        currentVillage: values.currentVillage,
        currentCity: values.currentCity,
        currentProvince: values.currentProvince,
        idCardImage,
        selfieImage,
        signature: values.signature,
        declaration: values.declaration,
      }

      const result = await saveDraftMutation(payload).unwrap()
      showSuccessToast(result.message)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to save draft'
      showErrorToast(message)
    }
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
              label="Insurance Company"
              options={INSURANCE_COMPANIES}
              placeholder="Select insurance company"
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
            label="Residential Address (as per ID Card)"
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
              label="Mobile Phone Number"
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
              label="RT (Neighborhood Unit) – ID Card Address"
              placeholder="e.g. 001"
              {...form.register('idCardRt')}
              error={err(form.formState.errors, 'idCardRt')}
              fullWidth
            />
            <Input
              label="RW (Community Unit) – ID Card Address"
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
              label="RT (Neighborhood Unit) – Current Address"
              placeholder="e.g. 001"
              {...form.register('currentRt')}
              error={err(form.formState.errors, 'currentRt')}
              fullWidth
            />
            <Input
              label="RW (Community Unit) – Current Address"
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
          <div className="mb-6">
            <DocumentUpload
              label="National ID Card (KTP) Upload"
              accept="image/jpeg,image/png,image/webp"
              onUpload={handleIDCardUpload}
              previewUrl={idCardImage}
              showPreview
            />

            {idCardImage && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => void handleOCRProcess()}
                  disabled={isOCRProcessing}
                  className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
                >
                  {isOCRProcessing ? 'Processing OCR…' : 'Run OCR Extraction'}
                </button>
              </div>
            )}

            {isOCRProcessing && (
              <div className="mt-4">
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
              <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">
                  ✓ OCR Extracted Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  {Object.entries(extractedData).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-gray-600 capitalize">{key}:</span>
                      <span className="text-gray-900 font-medium">{value}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-600 mt-3">
                  OCR data has been populated into the form above. Please review
                  and edit if needed.
                </p>
              </div>
            )}
          </div>
        </Section>

        {/* Section 7: Selfie Capture */}
        <Section title="Agent Selfie Capture & Verification">
          <div className="mb-6">
            <DocumentUpload
              label="Upload or Capture Selfie"
              accept="image/jpeg,image/png,image/webp"
              onUpload={handleSelfieUpload}
              previewUrl={selfieImage}
              showPreview
            />

            {selfieImage && !selfieVerified && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => void handleSelfieVerify()}
                  disabled={selfieVerifying}
                  className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
                >
                  {selfieVerifying ? 'Verifying…' : 'Verify Selfie'}
                </button>
              </div>
            )}

            {selfieVerificationResult && (
              <div
                className={`mt-4 p-4 rounded-lg border ${
                  selfieVerified
                    ? 'bg-green-50 border-green-200'
                    : 'bg-yellow-50 border-yellow-200'
                }`}
              >
                <h4
                  className={`text-sm font-semibold mb-2 ${
                    selfieVerified ? 'text-green-900' : 'text-yellow-900'
                  }`}
                >
                  {selfieVerified ? '✓ Selfie Verified' : '⚠ Selfie Issues'}
                </h4>
                {selfieVerificationResult.issues.length > 0 && (
                  <ul className="text-sm space-y-1 list-disc list-inside">
                    {selfieVerificationResult.issues.map((issue, i) => (
                      <li
                        key={i}
                        className={
                          selfieVerified ? 'text-green-700' : 'text-yellow-700'
                        }
                      >
                        {issue}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </Section>

        {/* Section 8: Electronic Signature */}
        <Section title="Electronic Signature">
          <div className="mb-6">
            <p className="text-sm text-gray-600 mb-4">
              Draw your electronic signature using your mouse or touchscreen.
            </p>
            <SignaturePad
              onSignatureChange={handleSignatureChange}
              onSignatureCapture={handleSignatureCapture}
              lineWidth={2}
              lineColor="#1f2937"
            />

            {signatureConfirmed && (
              <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200 flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-green-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="text-sm text-green-700 font-medium">
                  Signature captured successfully
                </span>
              </div>
            )}

            {form.formState.errors.signature && (
              <div className="mt-3 text-sm text-danger-600 font-medium">
                {form.formState.errors.signature.message}
              </div>
            )}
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
            type="button"
            variant="ghost"
            onClick={() => void handleSaveDraft()}
            disabled={isSubmitting || isSavingDraft}
          >
            {isSavingDraft ? 'Saving…' : 'Save as Draft'}
          </Button>
          <Button
            type="submit"
            variant="primary"
            fullWidth={false}
            disabled={isSubmitting || isSavingDraft}
          >
            {isSubmitting ? 'Submitting…' : 'Submit Registration'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default RegistrationPage
