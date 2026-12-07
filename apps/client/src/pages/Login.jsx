import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import AuthLayout from '@/components/auth/AuthLayout'
import FormField from '@/components/auth/FormField'
import PasswordInput from '@/components/auth/PasswordInput'
import Alert from '@/components/common/Alert'
import TextInput from '@/components/auth/TextInput'
import { useAuth } from '@/hooks/useAuth'
import { getErrorMessage, getFieldErrors } from '@/apis/axiosClient'
import { validateLogin } from '@/utils/authValidation'
import { fieldA11yProps } from '@/utils/fieldA11y'

function Login() {
  const location = useLocation()
  const navigate = useNavigate()
  const { login, sessionExpired, clearSessionExpired } = useAuth()

  const [values, setValues] = useState({
    email: location.state?.email ?? '',
    password: '',
  })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const notice = location.state?.registered
    ? { type: 'success', message: 'Akun berhasil dibuat. Silakan masuk.' }
    : sessionExpired
      ? { type: 'error', message: 'Sesi kamu sudah berakhir. Silakan masuk kembali.' }
      : null

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
    setFormError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const validationErrors = validateLogin(values)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setSubmitting(true)
    setFormError('')
    try {
      await login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      })
      clearSessionExpired()
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (error) {
      setErrors(getFieldErrors(error))
      setFormError(getErrorMessage(error, 'Gagal masuk. Silakan coba lagi.'))
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Masuk"
      description="Masuk untuk mencatat dan melihat transaksi warungmu."
      footer={
        <>
          Belum punya akun?{' '}
          <Link to="/register" className="font-semibold text-primary hover:underline">
            Daftar
          </Link>
        </>
      }
    >
      {(formError || notice) && (
        <Alert
          type={formError ? 'error' : notice.type}
          message={formError || notice.message}
          className="mb-5 text-sm"
        />
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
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

        <FormField id="password" label="Password" error={errors.password}>
          <PasswordInput
            {...fieldA11yProps('password', errors.password)}
            name="password"
            autoComplete="current-password"
            placeholder="Masukkan password"
            value={values.password}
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
          {submitting ? 'Memproses...' : 'Masuk'}
        </button>
      </form>
    </AuthLayout>
  )
}

export default Login
