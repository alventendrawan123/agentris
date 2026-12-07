import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import AuthLayout from '@/components/auth/AuthLayout'
import FormField from '@/components/auth/FormField'
import PasswordInput from '@/components/auth/PasswordInput'
import TextInput from '@/components/auth/TextInput'
import Alert from '@/components/common/Alert'
import { useRegistrationForm } from '@/hooks/useRegistrationForm'
import { fieldA11yProps } from '@/utils/fieldA11y'

const PASSWORD_HINT = 'Minimal 8 karakter.'

function Registration() {
  const { values, errors, formError, submitting, handleChange, handleSubmit } =
    useRegistrationForm()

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
