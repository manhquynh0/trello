import Alert from '@mui/material/Alert'
import { useLanguage } from '~/i18n'

const FieldErrorAlert = ({ errors, fieldName }) => {
  const { lm } = useLanguage()
  if (!errors?.[fieldName]) return null

  return (
    <Alert severity="error" sx={{ mt: 1, backgroundColor: 'transparent' }}>
      {lm(errors[fieldName].message)}
    </Alert>
  )
}

export default FieldErrorAlert