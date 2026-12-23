import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import Stack from '@mui/material/Stack'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import LockIcon from '@mui/icons-material/Lock'
import VpnKeyIcon from '@mui/icons-material/VpnKey'
import PasswordIcon from '@mui/icons-material/Password'
import ShieldIcon from '@mui/icons-material/Shield'
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined'
import InputAdornment from '@mui/material/InputAdornment'
import { useForm } from 'react-hook-form'
import CircularProgress from '@mui/material/CircularProgress'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import FieldErrorAlert from '~/components/Form/FieldErrorAlert'
import { toast } from 'react-toastify'
import { updateUserApi } from '~/redux/user/userSlice'
import { useDispatch } from 'react-redux'
import {
  PASSWORD_RULE,
  PASSWORD_RULE_MESSAGE,
  FILED_REQUIRED_MESSAGE
} from '~/utils/validators'
const Security = () => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const [showPassword, setShowPassword] = useState(false)
  const password = watch('newPassword')
  const [isLoading, setIsLoading] = useState(false)
  const dispatch = useDispatch()
  const onSubmit = async (data) => {
    setIsLoading(true)
    const { password, newPassword } = data

    try {
      await toast.promise(dispatch(updateUserApi({ password, newPassword })), {
        pending: 'Đang cập nhật...'
      }).then(res => {
        if (!res.error) {
          toast.success('Cập nhật thành công')
        }
      })

    } catch (error) {
      console.error('Error updating profile:', error)
    } finally {
      setIsLoading(false)
    }
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Box sx={{ py: 4, px: { xs: 2, sm: 4 } }}>
        <Card
          sx={{
            maxWidth: 600,
            mx: 'auto',
            p: 4,
            backgroundColor: (theme) => theme.palette.obsidian.card,
            borderRadius: '20px',
            border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
            boxShadow: (theme) => theme.palette.obsidian.shadowCard
          }}
        >
          {/* Header */}
          <Box sx={{ mb: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.75 }}>
              <LockIcon sx={{ color: 'text.primary', fontSize: '1.6rem' }} />
              <Typography
                variant='h6'
                sx={{
                  color: 'text.primary',
                  fontWeight: 600
                }}
              >
                Bảo mật tài khoản
              </Typography>
            </Box>
            <Typography
              variant='body2'
              sx={{
                color: 'text.secondary',
                ml: 4.5
              }}
            >
              Quản lý mật khẩu và cài đặt bảo mật
            </Typography>
          </Box>

          <Divider sx={{ borderColor: (theme) => theme.palette.obsidian.border, mb: 4 }} />

          {/* Change Password Section */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
              <VpnKeyIcon sx={{ color: 'text.secondary' }} />
              <Typography
                variant='subtitle1'
                sx={{
                  color: 'text.primary',
                  fontWeight: 600
                }}
              >
                Đổi mật khẩu
              </Typography>
            </Box>

            <Stack spacing={2.5} sx={{ pl: 0 }}>
              {/* Current Password */}
              <Box>
                <Typography
                  variant='body2'
                  sx={{
                    color: 'text.secondary',
                    mb: 1,
                    fontWeight: 500,
                    fontSize: '0.875rem'
                  }}
                >
                  Mật khẩu hiện tại
                </Typography>
                <TextField
                  fullWidth

                  name='currentPassword'
                  type={showPassword ? 'text' : 'password'}
                  // value={passwords.currentPassword}
                  placeholder='Nhập mật khẩu hiện tại'
                  {...register('password', {
                    required: FILED_REQUIRED_MESSAGE,
                    pattern: {
                      value: PASSWORD_RULE,
                      message: PASSWORD_RULE_MESSAGE
                    }
                  })}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position='start' sx={{ mr: 0.5, color: 'text.secondary' }}>
                        <LockIcon fontSize='small' />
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
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      color: 'text.primary',
                      backgroundColor: (theme) => theme.palette.obsidian.soft,
                      borderRadius: '12px',
                      '& fieldset': {
                        borderColor: (theme) => theme.palette.obsidian.border
                      },
                      '&:hover fieldset': {
                        borderColor: (theme) => theme.palette.obsidian.borderStrong
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: 'text.primary',
                        borderWidth: '1px'
                      }
                    },
                    '& .MuiOutlinedInput-input': {
                      padding: '12px 14px',
                      fontSize: '0.95rem'
                    },
                    '& .MuiOutlinedInput-input::placeholder': {
                      color: 'text.disabled',
                      opacity: 1
                    }
                  }}
                />
                <FieldErrorAlert errors={errors} fieldName='password' />
              </Box>

              {/* New Password */}
              <Box>
                <Typography
                  variant='body2'
                  sx={{
                    color: 'text.secondary',
                    mb: 1,
                    fontWeight: 500,
                    fontSize: '0.875rem'
                  }}
                >
                  Mật khẩu mới
                </Typography>
                <TextField
                  fullWidth
                  type={showPassword ? 'text' : 'password'}
                  name='newPassword'
                  placeholder='Nhập mật khẩu mới'
                  {...register('newPassword', {
                    required: FILED_REQUIRED_MESSAGE,
                    pattern: {
                      value: PASSWORD_RULE,
                      message: PASSWORD_RULE_MESSAGE
                    }
                  })}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position='start' sx={{ mr: 0.5, color: 'text.secondary' }}>
                        <PasswordIcon fontSize='small' />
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
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      color: 'text.primary',
                      backgroundColor: (theme) => theme.palette.obsidian.soft,
                      borderRadius: '12px',
                      '& fieldset': {
                        borderColor: (theme) => theme.palette.obsidian.border
                      },
                      '&:hover fieldset': {
                        borderColor: (theme) => theme.palette.obsidian.borderStrong
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: 'text.primary',
                        borderWidth: '1px'
                      }
                    },
                    '& .MuiOutlinedInput-input': {
                      padding: '12px 14px',
                      fontSize: '0.95rem'
                    },
                    '& .MuiOutlinedInput-input::placeholder': {
                      color: 'text.disabled',
                      opacity: 1
                    }
                  }}
                />
                <FieldErrorAlert errors={errors} fieldName='newPassword' />
              </Box>

              {/* Confirm Password */}
              <Box>
                <Typography
                  variant='body2'
                  sx={{
                    color: 'text.secondary',
                    mb: 1,
                    fontWeight: 500,
                    fontSize: '0.875rem'
                  }}
                >
                  Xác nhận mật khẩu mới
                </Typography>
                <TextField
                  fullWidth
                  type={showPassword ? 'text' : 'password'}
                  name='confirmPassword'
                  placeholder='Xác nhận mật khẩu mới'
                  {...register('confirmNewPassword', {
                    required: FILED_REQUIRED_MESSAGE,
                    validate: value =>
                      value === password || 'Mật khẩu xác nhận không khớp',
                    pattern: {
                      value: PASSWORD_RULE,
                      message: PASSWORD_RULE_MESSAGE
                    }
                  })}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position='start' sx={{ mr: 0.5, color: 'text.secondary' }}>
                        <ShieldIcon fontSize='small' />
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
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      color: 'text.primary',
                      backgroundColor: (theme) => theme.palette.obsidian.soft,
                      borderRadius: '12px',
                      '& fieldset': {
                        borderColor: (theme) => theme.palette.obsidian.border
                      },
                      '&:hover fieldset': {
                        borderColor: (theme) => theme.palette.obsidian.borderStrong
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: 'text.primary',
                        borderWidth: '1px'
                      }
                    },
                    '& .MuiOutlinedInput-input': {
                      padding: '12px 14px',
                      fontSize: '0.95rem'
                    },
                    '& .MuiOutlinedInput-input::placeholder': {
                      color: 'text.disabled',
                      opacity: 1
                    }
                  }}
                />
                <FieldErrorAlert errors={errors} fieldName='confirmNewPassword' />
              </Box>
            </Stack>

            {/* Change Password Button */}
            <Button
              fullWidth
              disabled={isLoading}
              variant='contained'
              color='primary'
              type='submit'
              sx={{
                mt: 3,
                py: 1.35,
                fontSize: '0.95rem',
                fontWeight: 600,
                borderRadius: '999px'
              }}
            >
              {isLoading ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CircularProgress size={18} sx={{ color: 'primary.contrastText' }} />
                  Đang cập nhật...
                </Box>
              ) : (
                'Đổi mật khẩu'
              )}
            </Button>
          </Box>

          {/* Security Tips */}
          <Box sx={{ mt: 4, pt: 3, borderTop: (theme) => `1px solid ${theme.palette.obsidian.border}` }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <LightbulbOutlinedIcon fontSize='small' sx={{ color: 'text.secondary' }} />
              <Typography
                variant='subtitle2'
                sx={{
                  color: 'text.primary',
                  fontWeight: 600
                }}
              >
                Lời khuyên bảo mật
              </Typography>
            </Box>
            <Stack spacing={1.2}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: 'text.secondary' }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'text.disabled', flexShrink: 0 }} />
                <Typography variant='body2'>Sử dụng mật khẩu mạnh tối thiểu 8 ký tự.</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: 'text.secondary' }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'text.disabled', flexShrink: 0 }} />
                <Typography variant='body2'>Kết hợp chữ hoa, chữ thường, số và ký tự đặc biệt.</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: 'text.secondary' }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'text.disabled', flexShrink: 0 }} />
                <Typography variant='body2'>Tránh dùng thông tin cá nhân dễ đoán.</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: 'text.secondary' }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'text.disabled', flexShrink: 0 }} />
                <Typography variant='body2'>Thay đổi mật khẩu định kỳ mỗi 3–6 tháng.</Typography>
              </Box>
            </Stack>
          </Box>
        </Card>
      </Box>
    </form>
  )
}

export default Security