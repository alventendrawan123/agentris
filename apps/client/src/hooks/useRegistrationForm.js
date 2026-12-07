import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getErrorMessage } from '@/apis/axiosClient'
import { useAuth } from '@/hooks/useAuth'
import { validateRegistration } from '@/utils/authValidation'

const INITIAL_VALUES = { nama: '', email: '', password: '', confirmPassword: '' }

export function useRegistrationForm() {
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
        setFormError(getErrorMessage(error, 'Pendaftaran gagal. Silakan coba lagi.'))
      }
      setSubmitting(false)
    }
  }

  return {
    values,
    errors,
    formError,
    submitting,
    handleChange,
    handleSubmit,
  }
}
