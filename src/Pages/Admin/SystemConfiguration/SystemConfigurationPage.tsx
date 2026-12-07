import { useForm } from 'react-hook-form'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { SectionCard } from '@project/Components/Admin/SectionCard'
import { Button } from '@project/Components/Common/Button'
import { FormCheckbox, FormInput, FormSelect } from '@project/Components/Form'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import {
  useGetSystemConfigurationQuery,
  useUpdateSystemConfigurationMutation,
} from '@project/Store/Api/systemAdmin.api'
import type {
  ConfigurationSetting,
  ConfigurationValues,
  SystemConfiguration,
} from '@project/Types/Features/systemAdmin'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

const KEY = 'admin.configuration'
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const toValues = (config: SystemConfiguration): ConfigurationValues =>
  Object.fromEntries(
    config.groups.flatMap((group) =>
      group.settings.map((setting) => [setting.key, setting.value])
    )
  )

interface ConfigurationFormProps {
  config: SystemConfiguration
}

const ConfigurationForm: React.FC<ConfigurationFormProps> = ({ config }) => {
  const { t } = useAppTranslation()
  const [updateConfiguration, { isLoading: isSaving }] =
    useUpdateSystemConfigurationMutation()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ConfigurationValues>({
    defaultValues: toValues(config),
    mode: 'onTouched',
  })

  const onSubmit = async (values: ConfigurationValues) => {
    try {
      const saved = await updateConfiguration(values).unwrap()
      reset(toValues(saved))
      showSuccessToast(t(`${KEY}.saved`))
    } catch (error) {
      showErrorToast(getErrorMessage(t, error, `${KEY}.errors.save`))
    }
  }

  const renderSetting = (setting: ConfigurationSetting) => {
    const label = t(`${KEY}.settings.${setting.key}`)
    const error = errors[setting.key]
    const required = {
      validate: (value: unknown) =>
        String(value).trim() !== '' ||
        t(`${KEY}.validation.required`, { field: label }),
    }

    switch (setting.type) {
      case 'boolean':
        return (
          <FormCheckbox
            key={setting.key}
            label={label}
            registration={register(setting.key)}
            error={error}
          />
        )
      case 'select':
        return (
          <FormSelect
            key={setting.key}
            label={label}
            registration={register(setting.key, required)}
            error={error}
            options={(setting.options ?? []).map((option) => ({
              value: option,
              label: t(`${KEY}.options.${option}`),
            }))}
            fullWidth
          />
        )
      case 'number': {
        const min = setting.min ?? 0
        const max = setting.max ?? Number.MAX_SAFE_INTEGER
        return (
          <FormInput
            key={setting.key}
            label={`${label} *`}
            type="number"
            registration={register(setting.key, {
              valueAsNumber: true,
              validate: (value) =>
                (typeof value === 'number' &&
                  Number.isInteger(value) &&
                  value >= min &&
                  value <= max) ||
                t(`${KEY}.validation.numberRange`, { field: label, min, max }),
            })}
            error={error}
            fullWidth
          />
        )
      }
      case 'email':
        return (
          <FormInput
            key={setting.key}
            label={`${label} *`}
            type="email"
            registration={register(setting.key, {
              validate: (value) => {
                const text = String(value).trim()
                if (text === '') {
                  return t(`${KEY}.validation.required`, { field: label })
                }
                return (
                  EMAIL_PATTERN.test(text) ||
                  t(`${KEY}.validation.emailInvalid`)
                )
              },
            })}
            error={error}
            fullWidth
          />
        )
      default:
        return (
          <FormInput
            key={setting.key}
            label={`${label} *`}
            registration={register(setting.key, required)}
            error={error}
            fullWidth
          />
        )
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit(onSubmit)(event)
      }}
    >
      <div className="space-y-4">
        {config.groups.map((group) => (
          <SectionCard key={group.id} title={t(`${KEY}.groups.${group.id}`)}>
            <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
              {group.settings.map(renderSetting)}
            </div>
          </SectionCard>
        ))}
      </div>

      <div className="mt-4 flex justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          disabled={isSaving || !isDirty}
          onClick={() => {
            reset()
          }}
        >
          {t(`${KEY}.reset`)}
        </Button>
        <Button type="submit" isLoading={isSaving} disabled={!isDirty}>
          {t('admin.common.save')}
        </Button>
      </div>
    </form>
  )
}

/** Key-value settings form grouped by General, Notifications and Security. */
const SystemConfigurationPage: React.FC = () => {
  const { t } = useAppTranslation()
  const { data, isLoading, isError, error, refetch } =
    useGetSystemConfigurationQuery()

  let body: React.ReactNode
  if (isError) {
    body = (
      <div
        role="alert"
        className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
      >
        <p>{getErrorMessage(t, error, `${KEY}.errors.load`)}</p>
        <Button
          className="mt-3"
          size="sm"
          variant="danger"
          onClick={() => {
            void refetch()
          }}
        >
          {t('admin.common.retry')}
        </Button>
      </div>
    )
  } else if (isLoading || !data) {
    body = (
      <div className="space-y-4" aria-busy="true">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-lg bg-gray-100"
          />
        ))}
      </div>
    )
  } else {
    body = <ConfigurationForm config={data} />
  }

  return (
    <div>
      <PageHeader
        title={t(`${KEY}.title`)}
        description={t(`${KEY}.description`)}
      />
      {body}
    </div>
  )
}

export default SystemConfigurationPage
