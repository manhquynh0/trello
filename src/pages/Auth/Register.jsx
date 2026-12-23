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
import { toast } from 'react-toastify'
import {
  registerAPI
} from '~/apis'
import {
  EMAIL_RULE,
  EMAIL_RULE_MESSAGE,
  PASSWORD_RULE,
  PASSWORD_RULE_MESSAGE,
  FILED_REQUIRED_MESSAGE
} from '~/utils/validators'
const RegisterForm = () => {
  const [showPassword, setShowPassword] = React.useState(false)
  const navigate = useNavigate()
  const onSubmit = (data) => {
    const { email, password } = data
    toast.promise(
      registerAPI({ email, password }),
      {
        pending: 'Registation is in progress...'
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
                Đăng ký
              </Typography>

              <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                Tạo tài khoản mới để bắt đầu.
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
                label="Email"
                error={!!errors.email}
                helperText={errors.email?.message}
                {...register('email', {
                  required: FILED_REQUIRED_MESSAGE,
                  pattern: {
                    value: EMAIL_RULE,
                    message: EMAIL_RULE_MESSAGE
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
                label="Mật khẩu"
                type={showPassword ? 'text' : 'password'}
                error={!!errors.password}
                helperText={errors.password?.message}
                {...register('password', {
                  required: FILED_REQUIRED_MESSAGE,
                  pattern: {
                    value: PASSWORD_RULE,
                    message: PASSWORD_RULE_MESSAGE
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
                label="Nhập lại mật khẩu"
                type={showPassword ? 'text' : 'password'}
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword?.message}
                {...register('confirmPassword', {
                  required: FILED_REQUIRED_MESSAGE,
                  validate: value =>
                    value === password || 'Mật khẩu xác nhận không khớp'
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
                Đăng ký
              </Button>
            </Box>

            <Box
              sx={{
                pt: 3,
                textAlign: 'center'
              }}
            >
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Đã có tài khoản?{' '}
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
                  Đăng nhập ngay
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
