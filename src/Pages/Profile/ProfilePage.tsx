import { useState } from 'react'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

import { Alert } from '@project/Components/Common/Alert'
import { Button } from '@project/Components/Common/Button'
import { Card } from '@project/Components/Common/Card'
import { Input } from '@project/Components/Common/Input'
import { useAppTranslation } from '@project/i18n'

const profileSchema = z.object({
  fullName: z.string().min(3, 'Name must be at least 3 characters'),
  email: z.email().min(1, 'Invalid email address'),
  phone: z.string().regex(/^[0-9]{10}$/, 'Phone must be 10 digits'),
  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
  confirmPassword: z.string().optional(),
})

type ProfileFormData = z.infer<typeof profileSchema>

interface UserProfile {
  id: string
  fullName: string
  email: string
  phone: string
  role: string
  joinedDate: string
  lastLogin: string
  avatar?: string
}

const mockUserProfile: UserProfile = {
  id: 'user-123',
  fullName: 'Ravi Patel',
  email: 'ravi.patel@example.com',
  phone: '9876543210',
  role: 'ADMIN',
  joinedDate: '2024-01-15',
  lastLogin: '2024-12-02 15:30:00',
}

export default function ProfilePage() {
  const { t } = useAppTranslation()
  const [isEditing, setIsEditing] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [userProfile] = useState<UserProfile>(mockUserProfile)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: userProfile.fullName,
      email: userProfile.email,
      phone: userProfile.phone,
    },
  })

  const onSubmit = (_data: ProfileFormData) => {
    // Handle profile update
    setSaveSuccess(true)
    setTimeout(() => {
      setSaveSuccess(false)
      setIsEditing(false)
    }, 2000)
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          {t('pages.profile.title')}
        </h1>
        <p className="mt-2 text-gray-600">{t('pages.profile.subtitle')}</p>
      </div>

      {/* Success Alert */}
      {saveSuccess && (
        <Alert type="success" title={t('messages.success')} dismissible>
          {t('pages.profile.updateSuccess')}
        </Alert>
      )}

      {/* Profile Overview */}
      <Card shadow="md">
        <div className="space-y-6">
          {/* Profile Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-600 text-2xl font-bold text-white">
                {userProfile.fullName.charAt(0)}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {userProfile.fullName}
                </h2>
                <p className="text-sm text-gray-600">{userProfile.role}</p>
              </div>
            </div>
            <Button
              variant={isEditing ? 'ghost' : 'primary'}
              onClick={() => {
                setIsEditing(!isEditing)
              }}
            >
              {isEditing ? t('buttons.cancel') : t('buttons.edit')}
            </Button>
          </div>

          {/* Account Information */}
          {!isEditing ? (
            <div className="space-y-4 border-t border-gray-200 pt-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    {t('pages.profile.fields.email')}
                  </label>
                  <p className="mt-1 text-sm text-gray-900">
                    {userProfile.email}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    {t('pages.profile.fields.phone')}
                  </label>
                  <p className="mt-1 text-sm text-gray-900">
                    {userProfile.phone}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    {t('pages.profile.fields.joinedDate')}
                  </label>
                  <p className="mt-1 text-sm text-gray-900">
                    {userProfile.joinedDate}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    {t('pages.profile.fields.lastLogin')}
                  </label>
                  <p className="mt-1 text-sm text-gray-900">
                    {userProfile.lastLogin}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <form
              // eslint-disable-next-line @typescript-eslint/no-misused-promises
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-4 border-t border-gray-200 pt-6"
            >
              <Input
                label={t('pages.profile.fields.fullName')}
                {...register('fullName')}
                error={errors.fullName?.message}
                fullWidth
              />
              <Input
                label={t('pages.profile.fields.email')}
                type="email"
                {...register('email')}
                error={errors.email?.message}
                fullWidth
              />
              <Input
                label={t('pages.profile.fields.phone')}
                type="tel"
                {...register('phone')}
                error={errors.phone?.message}
                fullWidth
              />
              <Button variant="success" type="submit" fullWidth>
                {t('buttons.save')}
              </Button>
            </form>
          )}
        </div>
      </Card>

      {/* Change Password Section */}
      <Card header={t('pages.profile.changePassword')} shadow="md">
        <form
          // eslint-disable-next-line @typescript-eslint/no-misused-promises
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
        >
          <Input
            label={t('pages.profile.fields.currentPassword')}
            type="password"
            placeholder="Enter your current password"
            {...register('currentPassword')}
            fullWidth
          />
          <Input
            label={t('pages.profile.fields.newPassword')}
            type="password"
            placeholder="Enter a new password"
            {...register('newPassword')}
            fullWidth
          />
          <Input
            label={t('pages.profile.fields.confirmPassword')}
            type="password"
            placeholder="Confirm your new password"
            {...register('confirmPassword')}
            fullWidth
          />
          <Button variant="primary" type="submit" fullWidth>
            {t('buttons.updatePassword')}
          </Button>
        </form>
      </Card>

      {/* Account Actions */}
      <Card header={t('pages.profile.accountActions')} shadow="md">
        <div className="space-y-3">
          <Button variant="ghost" fullWidth>
            {t('buttons.downloadData')}
          </Button>
          <Button variant="danger" fullWidth>
            {t('buttons.deleteAccount')}
          </Button>
        </div>
      </Card>
    </div>
  )
}
