import { ToastContainer } from 'react-toastify'
import { useColorScheme, useTheme } from '@mui/material/styles'
import GlobalStyles from '@mui/material/GlobalStyles'

function ThemedToastContainer() {
  const { mode, systemMode } = useColorScheme()
  const theme = useTheme()
  const resolvedMode = mode === 'system' ? systemMode : mode
  const isDark = resolvedMode === 'dark'

  return (
    <>
      <GlobalStyles
        styles={{
          '.Toastify__toast-container': {
            width: 'min(360px, calc(100vw - 24px))',
            zIndex: 100000
          },
          '.Toastify__toast': {
            backgroundColor: `${theme.palette.obsidian.card} !important`,
            color: `${theme.palette.text.primary} !important`,
            border: `1px solid ${theme.palette.obsidian.border} !important`,
            borderRadius: '16px !important',
            boxShadow: `${theme.palette.obsidian.shadowModal} !important`,
            fontFamily: `${theme.typography.fontFamily} !important`,
            fontSize: '0.84375rem',
            fontWeight: 500,
            padding: '12px 14px',
            minHeight: '52px',
            marginBottom: '10px'
          },
          '.Toastify__toast-body': {
            padding: 0,
            margin: 0,
            lineHeight: 1.45
          },
          '.Toastify__close-button': {
            color: `${theme.palette.text.secondary} !important`,
            opacity: 0.75,
            alignSelf: 'center'
          },
          '.Toastify__close-button:hover': {
            color: `${theme.palette.text.primary} !important`,
            opacity: 1
          },
          '.Toastify__progress-bar': {
            height: '2px !important'
          },
          '.Toastify__progress-bar--success': {
            backgroundColor: `${theme.palette.success.main} !important`
          },
          '.Toastify__progress-bar--error': {
            backgroundColor: `${theme.palette.error.main} !important`
          },
          '.Toastify__progress-bar--warning': {
            backgroundColor: `${theme.palette.warning.main} !important`
          },
          '.Toastify__progress-bar--info, .Toastify__progress-bar--default': {
            backgroundColor: `${theme.palette.primary.main} !important`
          },
          '.Toastify__toast--success .Toastify__toast-icon svg': {
            fill: `${theme.palette.success.main} !important`
          },
          '.Toastify__toast--error .Toastify__toast-icon svg': {
            fill: `${theme.palette.error.main} !important`
          },
          '.Toastify__toast--warning .Toastify__toast-icon svg': {
            fill: `${theme.palette.warning.main} !important`
          },
          '.Toastify__toast--info .Toastify__toast-icon svg': {
            fill: `${theme.palette.text.primary} !important`
          }
        }}
      />
      <ToastContainer
        position="bottom-right"
        autoClose={3200}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={isDark ? 'dark' : 'light'}
      />
    </>
  )
}

export default ThemedToastContainer
