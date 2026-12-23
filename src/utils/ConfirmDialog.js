import Swal from 'sweetalert2'
import { getCurrentLanguage, localizeMessage } from '~/i18n'

export const confirm = (title, confirmButtonText) => {
  const isDark =
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-mui-color-scheme') === 'dark'
  const lang = getCurrentLanguage()

  return Swal.fire({
    title: localizeMessage(title, lang),
    icon: 'warning',
    showCancelButton: true,
    width: '400px',
    confirmButtonText: localizeMessage(confirmButtonText, lang),
    cancelButtonText: lang === 'en' ? 'Cancel' : 'Hủy',
    background: isDark ? '#1C1C1F' : '#FFFFFF',
    color: isDark ? '#F2F2F0' : '#141413',
    confirmButtonColor: isDark ? '#F2F2F0' : '#141413',
    cancelButtonColor: isDark ? '#2E2E32' : '#E5E5E0',
    didOpen: () => {
      const confirmBtn = Swal.getConfirmButton()
      const cancelBtn = Swal.getCancelButton()
      if (confirmBtn) {
        confirmBtn.style.color = isDark ? '#0C0C0D' : '#FFFFFF'
        confirmBtn.style.borderRadius = '999px'
        confirmBtn.style.fontWeight = '600'
        confirmBtn.style.padding = '8px 20px'
      }
      if (cancelBtn) {
        cancelBtn.style.color = isDark ? '#F2F2F0' : '#141413'
        cancelBtn.style.borderRadius = '999px'
        cancelBtn.style.fontWeight = '500'
        cancelBtn.style.padding = '8px 20px'
      }
      const popup = Swal.getPopup()
      if (popup) {
        popup.style.borderRadius = '22px'
        popup.style.border = isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(20,20,19,0.08)'
      }
    },
    customClass: {
      popup: 'my-popup',
      container: 'my-swal-container'
    }
  })
}
