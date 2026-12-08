import { useMemo, useState } from 'react'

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
import { useAppTranslation } from '@project/i18n'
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

// Official province names are the same in both languages
const PROVINCES = [
  { value: 'DKI Jakarta', label: 'DKI Jakarta' },
  { value: 'West Java', label: 'Jawa Barat' },
  { value: 'East Java', label: 'Jawa Timur' },
  { value: 'North Sumatra', label: 'Sumatera Utara' },
  { value: 'Banten', label: 'Banten' },
  { value: 'Central Java', label: 'Jawa Tengah' },
  { value: 'DI Yogyakarta', label: 'DI Yogyakarta' },
  { value: 'Bali', label: 'Bali' },
]

// ── Zod Schema ────────────────────────────────────────────────────────────
// Schema is created dynamically in the component to access i18n translations

type RegistrationFormValues = z.infer<
  ReturnType<typeof createRegistrationSchema>
>

// Create schema with i18n messages
const createRegistrationSchema = (t: (key: string) => string) => {
  return z.object({
    // Certification & Company
    certificationType: z
      .string()
      .min(1, t('agentRegistration.validation.certificationType')),
    companyPIC: z.string().min(1, t('agentRegistration.validation.companyPIC')),

    // Personal Information
    name: z.string().min(1, t('agentRegistration.validation.name')),
    code: z.string().min(1, t('agentRegistration.validation.code')),
    address: z.string().min(1, t('agentRegistration.validation.address')),
    city: z.string().min(1, t('agentRegistration.validation.city')),
    phone: z
      .string()
      .min(1, t('agentRegistration.validation.phone'))
      .regex(/^\d+$/, t('agentRegistration.validation.phoneDigits')),
    idCardNumber: z
      .string()
      .min(1, t('agentRegistration.validation.idCardNumber')),
    placeOfBirth: z
      .string()
      .min(1, t('agentRegistration.validation.placeOfBirth')),
    dateOfBirth: z
      .string()
      .min(1, t('agentRegistration.validation.dateOfBirth')),
    gender: z.string().min(1, t('agentRegistration.validation.gender')),
    maritalStatus: z
      .string()
      .min(1, t('agentRegistration.validation.maritalStatus')),
    religion: z.string().min(1, t('agentRegistration.validation.religion')),
    education: z.string().min(1, t('agentRegistration.validation.education')),

    // Employment Information
    officeCity: z.string().min(1, t('agentRegistration.validation.officeCity')),
    position: z.string().min(1, t('agentRegistration.validation.position')),
    supervisorName: z
      .string()
      .min(1, t('agentRegistration.validation.supervisorName')),
    companyJoiningDate: z
      .string()
      .min(1, t('agentRegistration.validation.companyJoiningDate')),
    insuranceIndustryDate: z
      .string()
      .min(1, t('agentRegistration.validation.insuranceIndustryDate')),
    productType: z
      .string()
      .min(1, t('agentRegistration.validation.productType')),
    // eslint-disable-next-line @typescript-eslint/no-deprecated
    email: z.string().email(t('agentRegistration.validation.email')),

    // ID Card Address
    idCardRt: z.string().min(1, t('agentRegistration.validation.idCardRt')),
    idCardRw: z.string().min(1, t('agentRegistration.validation.idCardRw')),
    idCardDistrict: z
      .string()
      .min(1, t('agentRegistration.validation.idCardDistrict')),
    idCardVillage: z
      .string()
      .min(1, t('agentRegistration.validation.idCardVillage')),
    idCardCity: z.string().min(1, t('agentRegistration.validation.idCardCity')),
    idCardProvince: z
      .string()
      .min(1, t('agentRegistration.validation.idCardProvince')),

    // Current Address
    currentAddress: z
      .string()
      .min(1, t('agentRegistration.validation.currentAddress')),
    currentRt: z.string().min(1, t('agentRegistration.validation.currentRt')),
    currentRw: z.string().min(1, t('agentRegistration.validation.currentRw')),
    currentDistrict: z
      .string()
      .min(1, t('agentRegistration.validation.currentDistrict')),
    currentVillage: z
      .string()
      .min(1, t('agentRegistration.validation.currentVillage')),
    currentCity: z
      .string()
      .min(1, t('agentRegistration.validation.currentCity')),
    currentProvince: z
      .string()
      .min(1, t('agentRegistration.validation.currentProvince')),

    // Documents & Declaration
    declaration: z
      .boolean()
      .refine((val) => val, t('agentRegistration.validation.declaration')),
    signature: z.string().min(1, t('agentRegistration.validation.signature')),
  })
}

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

// ── RegistrationPage ────────────────────────────────────────────────────

export const RegistrationPage: React.FC = () => {
  const navigate = useNavigate()
  const { t } = useAppTranslation()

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

  // Build dropdown options with translated labels
  const certificationTypes = useMemo(
    () => [
      {
        value: 'CL',
        label: t('agentRegistration.options.certificationTypes.0.label'),
      },
      {
        value: 'JK3',
        label: t('agentRegistration.options.certificationTypes.1.label'),
      },
      {
        value: 'JK4',
        label: t('agentRegistration.options.certificationTypes.2.label'),
      },
      {
        value: 'Portfolio',
        label: t('agentRegistration.options.certificationTypes.3.label'),
      },
    ],
    [t]
  )

  const educationLevels = useMemo(
    () => [
      {
        value: 'SD',
        label: t('agentRegistration.options.educationLevels.0.label'),
      },
      {
        value: 'SLTP',
        label: t('agentRegistration.options.educationLevels.1.label'),
      },
      {
        value: 'SLTA',
        label: t('agentRegistration.options.educationLevels.2.label'),
      },
      {
        value: 'D1',
        label: t('agentRegistration.options.educationLevels.3.label'),
      },
      {
        value: 'D2',
        label: t('agentRegistration.options.educationLevels.4.label'),
      },
      {
        value: 'D3',
        label: t('agentRegistration.options.educationLevels.5.label'),
      },
      {
        value: 'D4',
        label: t('agentRegistration.options.educationLevels.6.label'),
      },
      {
        value: 'S1',
        label: t('agentRegistration.options.educationLevels.7.label'),
      },
      {
        value: 'S2',
        label: t('agentRegistration.options.educationLevels.8.label'),
      },
      {
        value: 'S3',
        label: t('agentRegistration.options.educationLevels.9.label'),
      },
    ],
    [t]
  )

  const positions = useMemo(
    () => [
      { value: 'T1', label: t('agentRegistration.options.positions.0.label') },
      { value: 'T2', label: t('agentRegistration.options.positions.1.label') },
      { value: 'M1', label: t('agentRegistration.options.positions.2.label') },
      { value: 'M2', label: t('agentRegistration.options.positions.3.label') },
    ],
    [t]
  )

  const productTypes = useMemo(
    () => [
      {
        value: 'Traditional',
        label: t('agentRegistration.options.productTypes.0.label'),
      },
      {
        value: 'Unit Link',
        label: t('agentRegistration.options.productTypes.1.label'),
      },
      {
        value: 'Limited',
        label: t('agentRegistration.options.productTypes.2.label'),
      },
      {
        value: 'Bancassurance',
        label: t('agentRegistration.options.productTypes.3.label'),
      },
    ],
    [t]
  )

  const religions = useMemo(
    () => [
      {
        value: 'Islam',
        label: t('agentRegistration.options.religions.0.label'),
      },
      {
        value: 'Protestant Christianity',
        label: t('agentRegistration.options.religions.1.label'),
      },
      {
        value: 'Catholic Christianity',
        label: t('agentRegistration.options.religions.2.label'),
      },
      {
        value: 'Hinduism',
        label: t('agentRegistration.options.religions.3.label'),
      },
      {
        value: 'Buddhism',
        label: t('agentRegistration.options.religions.4.label'),
      },
      {
        value: 'Other',
        label: t('agentRegistration.options.religions.5.label'),
      },
    ],
    [t]
  )

  const genderOptions = useMemo(
    () => [
      { value: 'male', label: t('agentRegistration.options.gender.male') },
      { value: 'female', label: t('agentRegistration.options.gender.female') },
    ],
    [t]
  )

  const maritalStatusOptions = useMemo(
    () => [
      {
        value: 'single',
        label: t('agentRegistration.options.maritalStatus.single'),
      },
      {
        value: 'married',
        label: t('agentRegistration.options.maritalStatus.married'),
      },
    ],
    [t]
  )

  // Create schema with translated messages
  const schema = useMemo(() => createRegistrationSchema(t), [t])

  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(schema),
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

      showSuccessToast(t('agentRegistration.messages.ocrSuccess'))

      setTimeout(() => {
        setOcrProgress(0)
      }, 1000)
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('OCR extraction failed:', error)
      showErrorToast(t('agentRegistration.messages.ocrFailed'))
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
        showSuccessToast(t('agentRegistration.messages.selfieVerifySuccess'))
      } else {
        showErrorToast(
          t('agentRegistration.messages.selfieIssuesDetected', {
            issues: result.issues
              .map((issue) => t(`agentRegistration.selfieIssues.${issue}`))
              .join(', '),
          })
        )
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Selfie verification failed:', error)
      showErrorToast(t('agentRegistration.messages.selfieVerifyFailed'))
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
    showSuccessToast(t('agentRegistration.messages.confirmSignature'))
  }

  const onSubmit = async (values: RegistrationFormValues) => {
    // Validate all document requirements before submission
    if (!idCardImage) {
      showErrorToast(t('agentRegistration.validation.idCardUpload'))
      return
    }

    if (!Object.keys(extractedData).length) {
      showErrorToast(t('agentRegistration.validation.ocrExtraction'))
      return
    }

    if (!selfieImage) {
      showErrorToast(t('agentRegistration.validation.selfieUpload'))
      return
    }

    if (!selfieVerified) {
      showErrorToast(t('agentRegistration.validation.selfieVerify'))
      return
    }

    if (!signatureConfirmed) {
      showErrorToast(t('agentRegistration.validation.signature'))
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

      await submitRegistrationMutation(payload).unwrap()
      showSuccessToast(t('agentRegistration.messages.registrationSubmitted'))
      void navigate(AppPaths.AGENT_REGISTRATION_SUCCESS, { replace: true })
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Submit error:', error)
      showErrorToast(t('agentRegistration.messages.submitFailed'))
    }
  }

  const handleSaveDraft = async () => {
    if (!form.getValues('name')) {
      showErrorToast(t('agentRegistration.messages.fillRequiredFields'))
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

      await saveDraftMutation(payload).unwrap()
      showSuccessToast(t('agentRegistration.messages.draftSaved'))
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Save draft error:', error)
      showErrorToast(t('agentRegistration.messages.draftFailed'))
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          {t('agentRegistration.title')}
        </h1>
        <p className="text-gray-600 mt-1">{t('agentRegistration.subtitle')}</p>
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
        <Section
          title={t('agentRegistration.sections.certificationAndCompany')}
        >
          <FieldRow>
            <Select
              label={t('agentRegistration.fields.certificationType')}
              options={certificationTypes}
              placeholder={t(
                'agentRegistration.placeholders.certificationType'
              )}
              {...form.register('certificationType')}
              error={err(form.formState.errors, 'certificationType')}
              fullWidth
            />
            <Select
              label={t('agentRegistration.fields.companyPIC')}
              options={INSURANCE_COMPANIES}
              placeholder={t('agentRegistration.placeholders.companyPIC')}
              {...form.register('companyPIC')}
              error={err(form.formState.errors, 'companyPIC')}
              fullWidth
            />
          </FieldRow>
        </Section>

        {/* Section 2: Personal Information */}
        <Section title={t('agentRegistration.sections.personalInformation')}>
          <FieldRow>
            <Input
              label={t('agentRegistration.fields.name')}
              placeholder={t('agentRegistration.placeholders.name')}
              {...form.register('name')}
              error={err(form.formState.errors, 'name')}
              fullWidth
            />
            <Input
              label={t('agentRegistration.fields.code')}
              placeholder={t('agentRegistration.placeholders.code')}
              {...form.register('code')}
              error={err(form.formState.errors, 'code')}
              fullWidth
            />
          </FieldRow>
          <Input
            label={t('agentRegistration.fields.address')}
            placeholder={t('agentRegistration.placeholders.address')}
            {...form.register('address')}
            error={err(form.formState.errors, 'address')}
            fullWidth
          />
          <FieldRow>
            <Select
              label={t('agentRegistration.fields.city')}
              options={CITIES}
              placeholder={t('agentRegistration.placeholders.city')}
              {...form.register('city')}
              error={err(form.formState.errors, 'city')}
              fullWidth
            />
            <Input
              type="tel"
              label={t('agentRegistration.fields.phone')}
              placeholder={t('agentRegistration.placeholders.phone')}
              {...form.register('phone')}
              error={err(form.formState.errors, 'phone')}
              fullWidth
            />
          </FieldRow>
          <FieldRow>
            <Input
              label={t('agentRegistration.fields.idCardNumber')}
              placeholder={t('agentRegistration.placeholders.idCardNumber')}
              {...form.register('idCardNumber')}
              error={err(form.formState.errors, 'idCardNumber')}
              fullWidth
            />
            <Input
              label={t('agentRegistration.fields.placeOfBirth')}
              placeholder={t('agentRegistration.placeholders.placeOfBirth')}
              {...form.register('placeOfBirth')}
              error={err(form.formState.errors, 'placeOfBirth')}
              fullWidth
            />
          </FieldRow>
          <FieldRow>
            <Input
              type="date"
              label={t('agentRegistration.fields.dateOfBirth')}
              {...form.register('dateOfBirth')}
              error={err(form.formState.errors, 'dateOfBirth')}
              fullWidth
            />
            <Select
              label={t('agentRegistration.fields.gender')}
              options={genderOptions}
              placeholder={t('agentRegistration.placeholders.gender')}
              {...form.register('gender')}
              error={err(form.formState.errors, 'gender')}
              fullWidth
            />
          </FieldRow>
          <FieldRow>
            <Select
              label={t('agentRegistration.fields.maritalStatus')}
              options={maritalStatusOptions}
              placeholder={t('agentRegistration.placeholders.maritalStatus')}
              {...form.register('maritalStatus')}
              error={err(form.formState.errors, 'maritalStatus')}
              fullWidth
            />
            <Select
              label={t('agentRegistration.fields.religion')}
              options={religions}
              placeholder={t('agentRegistration.placeholders.religion')}
              {...form.register('religion')}
              error={err(form.formState.errors, 'religion')}
              fullWidth
            />
          </FieldRow>
          <Select
            label={t('agentRegistration.fields.education')}
            options={educationLevels}
            placeholder={t('agentRegistration.placeholders.education')}
            {...form.register('education')}
            error={err(form.formState.errors, 'education')}
            fullWidth
          />
        </Section>

        {/* Section 3: Employment Information */}
        <Section title={t('agentRegistration.sections.employmentInformation')}>
          <FieldRow>
            <Select
              label={t('agentRegistration.fields.officeCity')}
              options={CITIES}
              placeholder={t('agentRegistration.placeholders.officeCity')}
              {...form.register('officeCity')}
              error={err(form.formState.errors, 'officeCity')}
              fullWidth
            />
            <Select
              label={t('agentRegistration.fields.position')}
              options={positions}
              placeholder={t('agentRegistration.placeholders.position')}
              {...form.register('position')}
              error={err(form.formState.errors, 'position')}
              fullWidth
            />
          </FieldRow>
          <Input
            label={t('agentRegistration.fields.supervisorName')}
            placeholder={t('agentRegistration.placeholders.supervisorName')}
            {...form.register('supervisorName')}
            error={err(form.formState.errors, 'supervisorName')}
            fullWidth
          />
          <FieldRow>
            <Input
              type="date"
              label={t('agentRegistration.fields.companyJoiningDate')}
              {...form.register('companyJoiningDate')}
              error={err(form.formState.errors, 'companyJoiningDate')}
              fullWidth
            />
            <Input
              type="date"
              label={t('agentRegistration.fields.insuranceIndustryDate')}
              {...form.register('insuranceIndustryDate')}
              error={err(form.formState.errors, 'insuranceIndustryDate')}
              fullWidth
            />
          </FieldRow>
          <FieldRow>
            <Select
              label={t('agentRegistration.fields.productType')}
              options={productTypes}
              placeholder={t('agentRegistration.placeholders.productType')}
              {...form.register('productType')}
              error={err(form.formState.errors, 'productType')}
              fullWidth
            />
            <Input
              type="email"
              label={t('agentRegistration.fields.email')}
              placeholder={t('agentRegistration.placeholders.email')}
              {...form.register('email')}
              error={err(form.formState.errors, 'email')}
              fullWidth
            />
          </FieldRow>
        </Section>

        {/* Section 4: ID Card Address */}
        <Section title={t('agentRegistration.sections.idCardAddress')}>
          <FieldRow>
            <Input
              label={t('agentRegistration.fields.idCardRt')}
              placeholder={t('agentRegistration.placeholders.idCardRt')}
              {...form.register('idCardRt')}
              error={err(form.formState.errors, 'idCardRt')}
              fullWidth
            />
            <Input
              label={t('agentRegistration.fields.idCardRw')}
              placeholder={t('agentRegistration.placeholders.idCardRw')}
              {...form.register('idCardRw')}
              error={err(form.formState.errors, 'idCardRw')}
              fullWidth
            />
          </FieldRow>
          <FieldRow>
            <Input
              label={t('agentRegistration.fields.idCardDistrict')}
              placeholder={t('agentRegistration.placeholders.idCardDistrict')}
              {...form.register('idCardDistrict')}
              error={err(form.formState.errors, 'idCardDistrict')}
              fullWidth
            />
            <Input
              label={t('agentRegistration.fields.idCardVillage')}
              placeholder={t('agentRegistration.placeholders.idCardVillage')}
              {...form.register('idCardVillage')}
              error={err(form.formState.errors, 'idCardVillage')}
              fullWidth
            />
          </FieldRow>
          <FieldRow>
            <Select
              label={t('agentRegistration.fields.idCardCity')}
              options={CITIES}
              placeholder={t('agentRegistration.placeholders.idCardCity')}
              {...form.register('idCardCity')}
              error={err(form.formState.errors, 'idCardCity')}
              fullWidth
            />
            <Select
              label={t('agentRegistration.fields.idCardProvince')}
              options={PROVINCES}
              placeholder={t('agentRegistration.placeholders.idCardProvince')}
              {...form.register('idCardProvince')}
              error={err(form.formState.errors, 'idCardProvince')}
              fullWidth
            />
          </FieldRow>
        </Section>

        {/* Section 5: Current Residential Address */}
        <Section
          title={t('agentRegistration.sections.currentResidentialAddress')}
        >
          <Textarea
            label={t('agentRegistration.fields.currentAddress')}
            placeholder={t('agentRegistration.placeholders.currentAddress')}
            {...form.register('currentAddress')}
            error={err(form.formState.errors, 'currentAddress')}
            fullWidth
            rows={3}
          />
          <FieldRow>
            <Input
              label={t('agentRegistration.fields.currentRt')}
              placeholder={t('agentRegistration.placeholders.currentRt')}
              {...form.register('currentRt')}
              error={err(form.formState.errors, 'currentRt')}
              fullWidth
            />
            <Input
              label={t('agentRegistration.fields.currentRw')}
              placeholder={t('agentRegistration.placeholders.currentRw')}
              {...form.register('currentRw')}
              error={err(form.formState.errors, 'currentRw')}
              fullWidth
            />
          </FieldRow>
          <FieldRow>
            <Input
              label={t('agentRegistration.fields.currentDistrict')}
              placeholder={t('agentRegistration.placeholders.currentDistrict')}
              {...form.register('currentDistrict')}
              error={err(form.formState.errors, 'currentDistrict')}
              fullWidth
            />
            <Input
              label={t('agentRegistration.fields.currentVillage')}
              placeholder={t('agentRegistration.placeholders.currentVillage')}
              {...form.register('currentVillage')}
              error={err(form.formState.errors, 'currentVillage')}
              fullWidth
            />
          </FieldRow>
          <FieldRow>
            <Select
              label={t('agentRegistration.fields.currentCity')}
              options={CITIES}
              placeholder={t('agentRegistration.placeholders.currentCity')}
              {...form.register('currentCity')}
              error={err(form.formState.errors, 'currentCity')}
              fullWidth
            />
            <Select
              label={t('agentRegistration.fields.currentProvince')}
              options={PROVINCES}
              placeholder={t('agentRegistration.placeholders.currentProvince')}
              {...form.register('currentProvince')}
              error={err(form.formState.errors, 'currentProvince')}
              fullWidth
            />
          </FieldRow>
        </Section>

        {/* Section 6: Document Upload & OCR */}
        <Section title={t('agentRegistration.sections.documentUpload')}>
          <div className="mb-6">
            <DocumentUpload
              label={t('agentRegistration.documents.idCardLabel')}
              accept={t('agentRegistration.documents.idCardAccept')}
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
                  {isOCRProcessing
                    ? t('agentRegistration.buttons.submitting')
                    : t('agentRegistration.documents.runOCR')}
                </button>
              </div>
            )}

            {isOCRProcessing && (
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    {t('agentRegistration.documents.ocrExtraction')}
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
                  {t('agentRegistration.documents.ocrExtractedInfo')}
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
                  {t('agentRegistration.documents.ocrExtractedNote')}
                </p>
              </div>
            )}
          </div>
        </Section>

        {/* Section 7: Selfie Capture */}
        <Section
          title={t('agentRegistration.sections.selfieCaptureVerification')}
        >
          <div className="mb-6">
            <DocumentUpload
              label={t('agentRegistration.documents.selfieLabel')}
              accept={t('agentRegistration.documents.selfieAccept')}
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
                  {selfieVerifying
                    ? t('agentRegistration.documents.selfieVerifying')
                    : t('agentRegistration.buttons.verifySelfie')}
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
                  {selfieVerified
                    ? t('agentRegistration.documents.selfieVerified')
                    : t('agentRegistration.documents.selfieIssues')}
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
                        {t(`agentRegistration.selfieIssues.${issue}`)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </Section>

        {/* Section 8: Electronic Signature */}
        <Section title={t('agentRegistration.sections.electronicSignature')}>
          <div className="mb-6">
            <p className="text-sm text-gray-600 mb-4">
              {t('agentRegistration.documents.signatureLabel')}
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
                  {t('agentRegistration.messages.signatureCapture')}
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
        <Section
          title={t('agentRegistration.sections.registrationDeclaration')}
        >
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              {...form.register('declaration')}
              className="mt-1 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <label className="text-sm text-gray-700 cursor-pointer leading-relaxed">
              {t('agentRegistration.declaration')}
            </label>
          </div>
          {form.formState.errors.declaration && (
            <p className="mt-1 text-sm text-danger-600">
              {t('agentRegistration.confirmDeclaration')}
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
            {isSavingDraft
              ? t('agentRegistration.buttons.saving')
              : t('agentRegistration.buttons.saveAsDraft')}
          </Button>
          <Button
            type="submit"
            variant="primary"
            fullWidth={false}
            disabled={isSubmitting || isSavingDraft}
          >
            {isSubmitting
              ? t('agentRegistration.buttons.submitting')
              : t('agentRegistration.buttons.submitRegistration')}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default RegistrationPage
