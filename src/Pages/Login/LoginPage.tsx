import { useState } from 'react'

import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import type React from 'react'

import { Button } from '@project/Components/Common/Button'
import { Input } from '@project/Components/Common/Input'
import { useAppTranslation } from '@project/i18n'
import { AppPaths, getDefaultPathForRole } from '@project/Routes/paths'
import { type LoginFormValues, loginSchema } from '@project/Schemas/auth.schema'
import { useLoginMutation } from '@project/Store/Api'

const LoginPage: React.FC = () => {
  const navigate = useNavigate()
  const [login] = useLoginMutation()
  const { t } = useAppTranslation()
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: { username: '', password: '' },
  })

  const onSubmit = async (values: LoginFormValues): Promise<void> => {
    try {
      setIsLoading(true)

      const response = await login({
        username: values.username,
        password: values.password,
        expiresInMins: 60,
      }).unwrap()

      // Navigate to role-specific dashboard
      void navigate(getDefaultPathForRole(response.role), { replace: true })
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Login error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-600 to-primary-800 p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">AAJI</h1>
          <p className="text-primary-100">
            {t('pages.login.subtitle') ||
              'Insurance Certification Management Platform'}
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-lg shadow-xl p-8 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {t('pages.login.title') || 'Sign In'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {t('pages.login.description') ||
                'Enter your email and password to access the platform'}
            </p>
          </div>

          <form
            onSubmit={(e) => {
              void handleSubmit(onSubmit)(e)
            }}
            noValidate
            className="space-y-5"
          >
            {/* Email */}
            <Input
              label={t('pages.login.fields.email') || 'Email'}
              type="email"
              placeholder={
                t('pages.login.placeholders.email') ||
                'Enter your email address'
              }
              autoComplete="email"
              {...register('username')}
              error={errors.username?.message}
              fullWidth
            />

            {/* Password */}
            <Input
              label={t('pages.login.fields.password') || 'Password'}
              type="password"
              placeholder={
                t('pages.login.placeholders.password') || 'Enter your password'
              }
              autoComplete="current-password"
              {...register('password')}
              error={errors.password?.message}
              fullWidth
            />

            {/* Submit */}
            <Button
              type="submit"
              disabled={isLoading}
              variant="primary"
              fullWidth
            >
              {isLoading
                ? t('common.signingIn') || 'Signing in…'
                : t('buttons.signIn') || 'Sign In'}
            </Button>
          </form>
        </div>

        {/* Footer */}
        <div className="text-center space-y-2 mt-6">
          <p className="text-primary-100 text-xs">
            {t('pages.login.footer') || 'AAJI © 2024'}
          </p>
          <p className="text-primary-100 text-xs">
            New agent?{' '}
            <a
              href={AppPaths.AGENT_REGISTRATION}
              className="text-primary-200 hover:underline"
            >
              Register here
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
