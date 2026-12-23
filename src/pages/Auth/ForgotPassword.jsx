import { useState } from 'react'
import { Link } from 'react-router-dom'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import InputAdornment from '@mui/material/InputAdornment'
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import LockResetOutlinedIcon from '@mui/icons-material/LockResetOutlined'
import MarkEmailReadOutlinedIcon from '@mui/icons-material/MarkEmailReadOutlined'
import { useForm } from 'react-hook-form'
import { EMAIL_RULE, EMAIL_RULE_MESSAGE, FILED_REQUIRED_MESSAGE } from '~/utils/validators'
import { toast } from 'react-toastify'
import { useDispatch } from 'react-redux'
import { forgotPasswordApi } from '~/apis'

function ForgotPassword() {
  const [sent, setSent] = useState(false)
  const { register, handleSubmit, formState: { errors }, getValues } = useForm()
  const dispatch = useDispatch()
  const onSubmit = (data) => {
    const { email } = data
    toast.promise(
      dispatch(forgotPasswordApi({ email })),
      {
        pending: 'Sending...'
      }
    )
  }

  return (
    <Box sx={{ minHeight: 'auto', display: 'flex', justifyContent: 'center', alignItems: 'center', p: 0 }}>
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          p: { xs: 3, sm: 4.5 },
          borderRadius: '24px',
          bgcolor: 'obsidian.card',
          color: 'text.primary',
          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
          boxShadow: (theme) => theme.palette.obsidian.shadowModal
        }}
      >
        <Typography
          component={Link}
          to="/login"
          sx={{
            color: 'text.secondary',
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.75,
            fontSize: '0.875rem',
            fontWeight: 500,
            mb: 3.5,
            '&:hover': { color: 'text.primary' }
          }}
        >
          <ArrowBackIcon fontSize="small" />
          Quay lại đăng nhập
        </Typography>
        {sent ? (
          <Box sx={{ textAlign: 'center', py: 3 }}>
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                mx: 'auto',
                mb: 2,
                bgcolor: 'obsidian.soft',
                border: (theme) => `1px solid ${theme.palette.obsidian.borderStrong}`,
                color: 'success.main'
              }}
            >
              <MarkEmailReadOutlinedIcon sx={{ fontSize: 32 }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 1.25 }}>Kiểm tra email của bạn</Typography>
            <Typography sx={{ color: 'text.secondary', lineHeight: 1.7, mb: 3 }}>
              Nếu email tồn tại, liên kết đặt lại mật khẩu sẽ được gửi đến <strong>{getValues('email')}</strong>.
            </Typography>
            <Button
              component={Link}
              to="/login"
              fullWidth
              variant="contained"
              color="primary"
              sx={{ py: 1.2, borderRadius: '999px', fontWeight: 600 }}
            >
              Quay lại đăng nhập
            </Button>
          </Box>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)}>
            <Box
              sx={{
                width: 52,
                height: 52,
                display: 'grid',
                placeItems: 'center',
                borderRadius: '14px',
                mb: 2.5,
                bgcolor: 'obsidian.soft',
                border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                color: 'text.primary'
              }}
            >
              <LockResetOutlinedIcon />
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>Quên mật khẩu?</Typography>
            <Typography sx={{ color: 'text.secondary', lineHeight: 1.7, mb: 3 }}>
              Nhập email tài khoản. Chúng tôi sẽ gửi liên kết để bạn đặt lại mật khẩu.
            </Typography>
            <Typography sx={{ fontWeight: 600, fontSize: 13, mb: 1, color: 'text.primary' }}>Email</Typography>
            <TextField
              fullWidth
              placeholder="Nhập email của bạn"
              error={!!errors.email}
              helperText={errors.email?.message}
              {...register('email', { required: FILED_REQUIRED_MESSAGE, pattern: { value: EMAIL_RULE, message: EMAIL_RULE_MESSAGE } })}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailOutlinedIcon sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                )
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px',
                  bgcolor: 'obsidian.soft'
                }
              }}
            />
            <Button
              className="interceptor-loading"
              fullWidth
              type="submit"
              variant="contained"
              color="primary"
              sx={{ mt: 3, py: 1.2, borderRadius: '999px', fontWeight: 600 }}
            >
              Gửi liên kết đặt lại
            </Button>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, my: 2.5, color: 'text.secondary', fontSize: 12 }}>
              <Box sx={{ height: 1, flex: 1, bgcolor: 'divider' }} />
              Hoặc
              <Box sx={{ height: 1, flex: 1, bgcolor: 'divider' }} />
            </Box>
            <Button
              component={Link}
              to="/login"
              fullWidth
              variant="outlined"
              sx={{ py: 1.05, borderRadius: '999px' }}
            >
              Quay lại đăng nhập
            </Button>
          </form>
        )}
      </Paper>
    </Box>
  )
}

export default ForgotPassword
