import Swal from 'sweetalert2'
import { ApiError } from './api-client'

function themeOptions() {
  const dark = document.documentElement.classList.contains('dark')
  return {
    background: dark ? '#101b15' : '#ffffff',
    color: dark ? '#e5eee8' : '#15221a',
  }
}

const customClass = {
  container: 'stock-alert-container',
  popup: 'stock-alert-popup',
  title: 'stock-alert-title',
  htmlContainer: 'stock-alert-content',
  confirmButton: 'stock-alert-confirm',
  cancelButton: 'stock-alert-cancel',
}

export async function showError(error: unknown, title = 'Something went wrong') {
  const message = error instanceof Error ? error.message : 'An unexpected error occurred.'
  const sessionExpired = error instanceof ApiError
    && error.status === 401
    && ['invalid_token', 'authentication_required'].includes(error.payload?.code ?? '')

  await Swal.fire({
    ...themeOptions(),
    customClass,
    buttonsStyling: false,
    icon: 'error',
    title: sessionExpired ? 'Your session has expired' : title,
    text: message,
    confirmButtonText: sessionExpired ? 'Sign in again' : 'OK',
    showClass: { popup: 'stock-alert-show' },
    hideClass: { popup: 'stock-alert-hide' },
  })

  if (sessionExpired) {
    localStorage.removeItem('stock-ledgerable.session')
    window.location.reload()
  }
}

export function showSuccess(title: string, message?: string) {
  return Swal.fire({
    ...themeOptions(),
    customClass,
    buttonsStyling: false,
    icon: 'success',
    title,
    text: message,
    showConfirmButton: false,
    timer: 1800,
    timerProgressBar: true,
    showClass: { popup: 'stock-alert-show' },
    hideClass: { popup: 'stock-alert-hide' },
  })
}

export function showWarning(title: string, message?: string) {
  return Swal.fire({
    ...themeOptions(),
    customClass,
    buttonsStyling: false,
    icon: 'warning',
    title,
    text: message,
    confirmButtonText: 'Review results',
    showClass: { popup: 'stock-alert-show' },
    hideClass: { popup: 'stock-alert-hide' },
  })
}
