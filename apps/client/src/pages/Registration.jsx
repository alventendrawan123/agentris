import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import AuthLayout from '@/components/auth/AuthLayout'
import FormField from '@/components/auth/FormField'
import PasswordInput from '@/components/auth/PasswordInput'
import Alert from '@/components/common/Alert'
import TextInput from '@/components/auth/TextInput'
import { useAuth } from '@/hooks/useAuth'
import { getErrorMessage, getFieldErrors } from '@/apis/axiosClient'
import { validateRegistration } from '@/utils/authValidation'
import { fieldA11yProps } from '@/utils/fieldA11y'

const INITIAL_VALUES = { nama: '', email: '', password: '', confirmPassword: '' }
const PASSWORD_HINT = 'Minimal 8 karakter.'

function Registration() {
  const navigate = useNavigate()
  const { register } = useAuth()

  const [values, setValues] = useState(INITIAL_VALUES)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const validationErrors = validateRegistration(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    const email = values.email.trim().toLowerCase()
    setSubmitting(true)
    setFormError('')
    try {
      await register({ nama: values.nama.trim(), email, password: values.password })
      navigate('/login', { replace: true, state: { registered: true, email } })
    } catch (error) {
      if (error.response?.status === 409) {
        setErrors({ email: 'Email sudah terdaftar. Gunakan email lain atau masuk.' })
      } else {
        setErrors(getFieldErrors(error))
        setFormError(getErrorMessage(error, 'Pendaftaran gagal. Silakan coba lagi.'))
      }
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Daftar akun"
      description="Buat akun untuk mulai mencatat penjualan warung."
      footer={
        <>
          Sudah punya akun?{' '}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Masuk
          </Link>
        </>
      }
    >
      {formError && <Alert type="error" message={formError} className="mb-5 text-sm" />}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <FormField id="nama" label="Nama" error={errors.nama}>
          <TextInput
            {...fieldA11yProps('nama', errors.nama)}
            name="nama"
            autoComplete="name"
            placeholder="Nama pemilik warung"
            value={values.nama}
            onChange={handleChange}
            disabled={submitting}
          />
        </FormField>

        <FormField id="email" label="Email" error={errors.email}>
          <TextInput
            {...fieldA11yProps('email', errors.email)}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="nama@email.com"
            value={values.email}
            onChange={handleChange}
            disabled={submitting}
          />
        </FormField>

        <FormField id="password" label="Password" error={errors.password} hint={PASSWORD_HINT}>
          <PasswordInput
            {...fieldA11yProps('password', errors.password, PASSWORD_HINT)}
            name="password"
            autoComplete="new-password"
            placeholder="Buat password"
            value={values.password}
            onChange={handleChange}
            disabled={submitting}
          />
        </FormField>

        <FormField id="confirmPassword" label="Ulangi password" error={errors.confirmPassword}>
          <PasswordInput
            {...fieldA11yProps('confirmPassword', errors.confirmPassword)}
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Ketik ulang password"
            value={values.confirmPassword}
            onChange={handleChange}
            disabled={submitting}
          />
        </FormField>

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-8 py-3 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? 'Memproses...' : 'Daftar'}
        </button>
      </form>
    </AuthLayout>
  )
}

export default Registration
