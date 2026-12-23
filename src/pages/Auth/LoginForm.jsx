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
import { toast } from 'react-toastify'
import {
  loginUserApi
} from '~/redux/user/userSlice'
import { EMAIL_RULE, EMAIL_RULE_MESSAGE, PASSWORD_RULE, PASSWORD_RULE_MESSAGE, FILED_REQUIRED_MESSAGE } from '~/utils/validators'
import Alert from '@mui/material/Alert'
import Divider from '@mui/material/Divider'
import GoogleIcon from '@mui/icons-material/Google'
import { useDispatch } from 'react-redux'
const LoginForm = () => {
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
        pending: 'Logging in...'
      }
    ).then((res) => {
      if (!res.error) {

        navigate('/')
        toast.success(`Chào mừng ${email} đến với QLLO`)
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
                Đăng nhập
              </Typography>
              <Typography variant='body2' sx={{ mt: 1, color: 'text.secondary' }}>
                Nhập thông tin để truy cập tài khoản của bạn.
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
                Sau khi đăng ký thành công, hệ thống sẽ gửi email xác thực tài khoản{' '}
                <strong>{registeredEmail}</strong>. Vui lòng kiểm tra hộp thư của bạn.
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
                Xác thực tài khoản <strong>{verifiedEmail}</strong> thành công. Hãy đăng nhập
                để trải nghiệm ngay nhé!
              </Alert>}

            </Box>

            <Box>
              <TextField
                id='email'
                variant='outlined'
                fullWidth
                margin='normal'
                label='Email'
                type='email'
                required
                autoComplete='email'
                helperText={errors.confirmPassword?.message}
                {...register('email', {
                  required: FILED_REQUIRED_MESSAGE,
                  pattern: {
                    value: EMAIL_RULE,
                    message: EMAIL_RULE_MESSAGE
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
                label='Mật khẩu'
                type={showPassword ? 'text' : 'password'}
                helperText={errors.confirmPassword?.message}
                {...register('password', {
                  required: FILED_REQUIRED_MESSAGE,
                  pattern: {
                    value: PASSWORD_RULE,
                    message: PASSWORD_RULE_MESSAGE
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
                  Quên mật khẩu?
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
                Đăng nhập
              </Button>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, my: 2.5 }}>
                <Divider sx={{ flex: 1, borderColor: 'divider' }} />
                <Typography sx={{ color: 'text.secondary', fontSize: 12 }}>Hoặc</Typography>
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
                Đăng nhập với Google
              </Button>
            </Box>

            <Box sx={{ pt: 3, textAlign: 'center' }}>
              <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                Chưa có tài khoản?{' '}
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
                  Đăng ký ngay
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
