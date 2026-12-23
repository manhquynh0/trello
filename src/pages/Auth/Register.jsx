import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import InputAdornment from '@mui/material/InputAdornment'
import IconButton from '@mui/material/IconButton'
import Zoom from '@mui/material/Zoom'
import EmailIcon from '@mui/icons-material/Email'
import LockIcon from '@mui/icons-material/Lock'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import { useForm } from 'react-hook-form'
import { appToast as toast } from '~/utils/toast'
import {
  registerAPI
} from '~/apis'
import {
  EMAIL_RULE,
  PASSWORD_RULE
} from '~/utils/validators'
import { useLanguage } from '~/i18n'
const RegisterForm = () => {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const [showPassword, setShowPassword] = React.useState(false)
  const navigate = useNavigate()
  const onSubmit = (data) => {
    const { email, password } = data
    toast.promise(
      registerAPI({ email, password }),
      {
        pending: tr('Đang đăng ký...', 'Registration is in progress...')
      }
    ).then(user => navigate(`/login?registeredEmail=${user?.email || email}`))
     .catch(() => {})
  }
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm()
  const password = watch('password')
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Zoom in>
        <Box
          sx={{
            minHeight: 'auto',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            p: 0
          }}
        >
          <Paper
            elevation={0}
            sx={{
              width: '100%',
              maxWidth: 'none',
              p: { xs: 3, sm: 4.5 },
              borderRadius: '24px',
              overflow: 'hidden',
              bgcolor: 'obsidian.card',
              color: 'text.primary',
              border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
              boxShadow: (theme) => theme.palette.obsidian.shadowModal
            }}
          >
            <Box
              sx={{
                pb: 2.5
              }}
            >
              <Typography variant="h4" sx={{ fontWeight: 700 }}>
                {tr('Đăng ký', 'Sign up')}
              </Typography>

              <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                {tr('Tạo tài khoản mới để bắt đầu.', 'Create a new account to get started.')}
              </Typography>

            </Box>

            <Box
              sx={{
                '& .MuiInputLabel-root': { color: 'text.secondary' },
                '& .MuiInputLabel-root.Mui-focused': { color: 'text.primary' },
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px',
                  bgcolor: 'obsidian.soft'
                }
              }}
            >

              <TextField
                fullWidth
                margin="normal"
                label={tr('Email', 'Email')}
                error={!!errors.email}
                helperText={errors.email?.message}
                {...register('email', {
                  required: tr('Bạn chưa nhập dữ liệu!', 'This field is required!'),
                  pattern: {
                    value: EMAIL_RULE,
                    message: tr('Email không hợp lệ (ví dụ: manhquynhdev@gmail.com)', 'Invalid email (e.g. manhquynhdev@gmail.com)')
                  }
                })}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  )
                }}
              />

              <TextField
                fullWidth
                margin="normal"
                label={tr('Mật khẩu', 'Password')}
                type={showPassword ? 'text' : 'password'}
                error={!!errors.password}
                helperText={errors.password?.message}
                {...register('password', {
                  required: tr('Bạn chưa nhập dữ liệu!', 'This field is required!'),
                  pattern: {
                    value: PASSWORD_RULE,
                    message: tr('Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt, 1 chữ cái in hoa và có ít nhất 8 ký tự', 'Password must contain at least 8 characters, 1 uppercase letter, and 1 special character')
                  }
                })}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />

              <TextField
                fullWidth
                margin="normal"
                label={tr('Nhập lại mật khẩu', 'Confirm password')}
                type={showPassword ? 'text' : 'password'}
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword?.message}
                {...register('confirmPassword', {
                  required: tr('Bạn chưa nhập dữ liệu!', 'This field is required!'),
                  validate: value =>
                    value === password || tr('Mật khẩu xác nhận không khớp', 'Confirm password does not match')
                })}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />

              <Button
                className='interceptor-loading'
                fullWidth
                type="submit"
                variant="contained"
                color="primary"
                size="large"
                sx={{ mt: 3, py: 1.25, borderRadius: '999px', fontWeight: 600 }}
              >
                {tr('Đăng ký', 'Sign up')}
              </Button>
            </Box>

            <Box
              sx={{
                pt: 3,
                textAlign: 'center'
              }}
            >
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {tr('Đã có tài khoản?', 'Already have an account?')}{' '}
                <Typography
                  component={Link}
                  to='/login'
                  variant="body2"
                  sx={{
                    textDecoration: 'none',
                    color: 'text.primary',
                    fontWeight: 600,
                    '&:hover': { textDecoration: 'underline' }
                  }}
                >
                  {tr('Đăng nhập ngay', 'Sign in now')}
                </Typography>
              </Typography>
            </Box>

          </Paper>
        </Box>
      </Zoom>
    </form>
  )
}

export default RegisterForm
