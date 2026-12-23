import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import InputAdornment from '@mui/material/InputAdornment'
import IconButton from '@mui/material/IconButton'
import EmailIcon from '@mui/icons-material/Email'
import LockIcon from '@mui/icons-material/Lock'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import Zoom from '@mui/material/Zoom'
import { useForm } from 'react-hook-form'
import FieldErrorAlert from '~/components/Form/FieldErrorAlert'
import {
  useSearchParams
} from 'react-router-dom'
import { appToast as toast } from '~/utils/toast'
import {
  loginUserApi
} from '~/redux/user/userSlice'
import { EMAIL_RULE, PASSWORD_RULE } from '~/utils/validators'
import Alert from '@mui/material/Alert'
import Divider from '@mui/material/Divider'
import GoogleIcon from '@mui/icons-material/Google'
import { useDispatch } from 'react-redux'
import { useLanguage } from '~/i18n'
const LoginForm = () => {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const { register, handleSubmit, formState: { errors } } = useForm()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  let [sreachParams] = useSearchParams()
  const registeredEmail = sreachParams.get('registeredEmail')
  const verifiedEmail = sreachParams.get('verifiedEmail')
  const onSubmit = (data) => {
    const { email, password } = data
    toast.promise(
      dispatch(loginUserApi({ email, password })),
      {
        pending: tr('Đang đăng nhập...', 'Logging in...')
      }
    ).then((res) => {
      if (!res.error) {

        navigate('/')
        toast.success(tr(`Chào mừng ${email} đến với QLLO`, `Welcome ${email} to QLLO`))
      }

    })
  }
  const [showPassword, setShowPassword] = React.useState(false)
  const handleClickShowPassword = () => {
    setShowPassword(prev => !prev)
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Zoom in={true} style={{ transitionDelay: '300ms' }}>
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
            <Box sx={{ pb: 2.5 }}>
              <Typography variant='h4' component='h1' sx={{ fontWeight: 700 }}>
                {tr('Đăng nhập', 'Sign in')}
              </Typography>
              <Typography variant='body2' sx={{ mt: 1, color: 'text.secondary' }}>
                {tr('Nhập thông tin để truy cập tài khoản của bạn.', 'Enter your details to access your account.')}
              </Typography>
              {registeredEmail && <Alert
                severity="info"
                variant="outlined"
                sx={{
                  mt: 2,
                  mb: 0.5,
                  borderRadius: '14px',
                  bgcolor: 'obsidian.soft',
                  color: 'text.primary',
                  borderColor: 'obsidian.borderStrong',
                  '& .MuiAlert-icon': {
                    color: 'text.primary'
                  },
                  '& .MuiAlert-message': {
                    fontWeight: 500
                  }
                }}
              >
                {lang === 'en' ? (
                  <>
                    After registration, a verification email has been sent to{' '}
                    <strong>{registeredEmail}</strong>. Please check your inbox.
                  </>
                ) : (
                  <>
                    Sau khi đăng ký thành công, hệ thống sẽ gửi email xác thực tài khoản{' '}
                    <strong>{registeredEmail}</strong>. Vui lòng kiểm tra hộp thư của bạn.
                  </>
                )}
              </Alert>}
              {verifiedEmail && <Alert
                severity="success"
                variant="outlined"
                sx={{
                  mt: 2,
                  mb: 0.5,
                  borderRadius: '14px',
                  bgcolor: 'obsidian.soft',
                  color: 'text.primary',
                  borderColor: 'obsidian.borderStrong',
                  '& .MuiAlert-icon': {
                    color: 'success.main'
                  },
                  '& .MuiAlert-message': {
                    fontWeight: 500
                  }
                }}
              >
                {lang === 'en' ? (
                  <>
                    Account <strong>{verifiedEmail}</strong> has been verified successfully. Sign in to get started!
                  </>
                ) : (
                  <>
                    Xác thực tài khoản <strong>{verifiedEmail}</strong> thành công. Hãy đăng nhập
                    để trải nghiệm ngay nhé!
                  </>
                )}
              </Alert>}

            </Box>

            <Box>
              <TextField
                id='email'
                variant='outlined'
                fullWidth
                margin='normal'
                label={tr('Email', 'Email')}
                type='email'
                required
                autoComplete='email'
                helperText={errors.confirmPassword?.message}
                {...register('email', {
                  required: tr('Bạn chưa nhập dữ liệu!', 'This field is required!'),
                  pattern: {
                    value: EMAIL_RULE,
                    message: tr('Email không hợp lệ (ví dụ: manhquynhdev@gmail.com)', 'Invalid email (e.g. manhquynhdev@gmail.com)')
                  }
                })}
                InputLabelProps={{
                  shrink: true,
                  sx: {
                    color: 'text.secondary',
                    '&.Mui-focused': {
                      color: 'text.primary'
                    }
                  }
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position='start'>
                      <EmailIcon sx={{ color: 'text.secondary' }} />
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
              <FieldErrorAlert errors={errors} fieldName='email' />
              <TextField
                id='password'
                variant='outlined'
                fullWidth
                label={tr('Mật khẩu', 'Password')}
                type={showPassword ? 'text' : 'password'}
                helperText={errors.confirmPassword?.message}
                {...register('password', {
                  required: tr('Bạn chưa nhập dữ liệu!', 'This field is required!'),
                  pattern: {
                    value: PASSWORD_RULE,
                    message: tr('Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt, 1 chữ cái in hoa và có ít nhất 8 ký tự', 'Password must contain at least 8 characters, 1 uppercase letter, and 1 special character')
                  }
                })}
                InputLabelProps={{
                  shrink: true,
                  sx: {
                    color: 'text.secondary',
                    '&.Mui-focused': {
                      color: 'text.primary'
                    }
                  }
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position='start'>
                      <LockIcon sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position='end'>
                      <IconButton onClick={handleClickShowPassword}>
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
                sx={{
                  mt: 2,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                    bgcolor: 'obsidian.soft'
                  }
                }}
              />

              <FieldErrorAlert errors={errors} fieldName='password' />

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1.25 }}>
                <Typography
                  component={Link}
                  to='/forgotPassword'
                  sx={{
                    color: 'text.secondary',
                    fontSize: '0.8125rem',
                    fontWeight: 500,
                    textDecoration: 'none',
                    '&:hover': {
                      color: 'text.primary',
                      textDecoration: 'underline'
                    }
                  }}
                >
                  {tr('Quên mật khẩu?', 'Forgot password?')}
                </Typography>
              </Box>

              <Button
                className='interceptor-loading'
                fullWidth
                variant='contained'
                color='primary'
                size='large'
                sx={{ mt: 3, py: 1.25, borderRadius: '999px', fontWeight: 600 }}
                type='submit'
              >
                {tr('Đăng nhập', 'Sign in')}
              </Button>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, my: 2.5 }}>
                <Divider sx={{ flex: 1, borderColor: 'divider' }} />
                <Typography sx={{ color: 'text.secondary', fontSize: 12 }}>{tr('Hoặc', 'Or')}</Typography>
                <Divider sx={{ flex: 1, borderColor: 'divider' }} />
              </Box>
              <Button
                type="button"
                fullWidth
                variant="outlined"
                startIcon={<GoogleIcon />}
                sx={{
                  py: 1.15,
                  borderRadius: '999px',
                  color: 'text.primary',
                  borderColor: 'obsidian.borderStrong',
                  fontWeight: 500,
                  textTransform: 'none',
                  '&:hover': {
                    borderColor: 'text.primary',
                    bgcolor: 'action.hover'
                  }
                }}
              >
                {tr('Đăng nhập với Google', 'Sign in with Google')}
              </Button>
            </Box>

            <Box sx={{ pt: 3, textAlign: 'center' }}>
              <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                {tr('Chưa có tài khoản?', 'Don\'t have an account?')}{' '}
                <Typography
                  component={Link}
                  to='/register'
                  variant='body2'
                  sx={{
                    textDecoration: 'none',
                    color: 'text.primary',
                    fontWeight: 600,
                    '&:hover': { textDecoration: 'underline' }
                  }}
                >
                  {tr('Đăng ký ngay', 'Sign up now')}
                </Typography>
              </Typography>
            </Box>
          </Paper>
        </Box>
      </Zoom>
    </form>
  )
}

export default LoginForm
