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
import { appToast as toast } from '~/utils/toast'
import { updateUserApi } from '~/redux/user/userSlice'
import { useDispatch } from 'react-redux'
import {
  PASSWORD_RULE
} from '~/utils/validators'
import { useLanguage } from '~/i18n'
const Security = () => {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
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
        pending: tr('Đang cập nhật...', 'Updating...')
      }).then(res => {
        if (!res.error) {
          toast.success(tr('Cập nhật thành công', 'Updated successfully'))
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
                {tr('Bảo mật tài khoản', 'Account Security')}
              </Typography>
            </Box>
            <Typography
              variant='body2'
              sx={{
                color: 'text.secondary',
                ml: 4.5
              }}
            >
              {tr('Quản lý mật khẩu và cài đặt bảo mật', 'Manage your password and security settings')}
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
                {tr('Đổi mật khẩu', 'Change Password')}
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
                  {tr('Mật khẩu hiện tại', 'Current Password')}
                </Typography>
                <TextField
                  fullWidth

                  name='currentPassword'
                  type={showPassword ? 'text' : 'password'}
                  // value={passwords.currentPassword}
                  placeholder={tr('Nhập mật khẩu hiện tại', 'Enter current password')}
                  {...register('password', {
                    required: tr('Bạn chưa nhập dữ liệu!', 'This field is required!'),
                    pattern: {
                      value: PASSWORD_RULE,
                      message: tr('Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt, 1 chữ cái in hoa và có ít nhất 8 ký tự', 'Password must contain at least 8 characters, 1 uppercase letter, and 1 special character')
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
                  {tr('Mật khẩu mới', 'New Password')}
                </Typography>
                <TextField
                  fullWidth
                  type={showPassword ? 'text' : 'password'}
                  name='newPassword'
                  placeholder={tr('Nhập mật khẩu mới', 'Enter new password')}
                  {...register('newPassword', {
                    required: tr('Bạn chưa nhập dữ liệu!', 'This field is required!'),
                    pattern: {
                      value: PASSWORD_RULE,
                      message: tr('Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt, 1 chữ cái in hoa và có ít nhất 8 ký tự', 'Password must contain at least 8 characters, 1 uppercase letter, and 1 special character')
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
                  {tr('Xác nhận mật khẩu mới', 'Confirm New Password')}
                </Typography>
                <TextField
                  fullWidth
                  type={showPassword ? 'text' : 'password'}
                  name='confirmPassword'
                  placeholder={tr('Xác nhận mật khẩu mới', 'Confirm new password')}
                  {...register('confirmNewPassword', {
                    required: tr('Bạn chưa nhập dữ liệu!', 'This field is required!'),
                    validate: value =>
                      value === password || tr('Mật khẩu xác nhận không khớp', 'Passwords do not match'),
                    pattern: {
                      value: PASSWORD_RULE,
                      message: tr('Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt, 1 chữ cái in hoa và có ít nhất 8 ký tự', 'Password must contain at least 8 characters, 1 uppercase letter, and 1 special character')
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
                  {tr('Đang cập nhật...', 'Updating...')}
                </Box>
              ) : (
                tr('Đổi mật khẩu', 'Change Password')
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
                {tr('Lời khuyên bảo mật', 'Security Tips')}
              </Typography>
            </Box>
            <Stack spacing={1.2}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: 'text.secondary' }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'text.disabled', flexShrink: 0 }} />
                <Typography variant='body2'>{tr('Sử dụng mật khẩu mạnh tối thiểu 8 ký tự.', 'Use a strong password with at least 8 characters.')}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: 'text.secondary' }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'text.disabled', flexShrink: 0 }} />
                <Typography variant='body2'>{tr('Kết hợp chữ hoa, chữ thường, số và ký tự đặc biệt.', 'Combine uppercase, lowercase, numbers, and special characters.')}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: 'text.secondary' }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'text.disabled', flexShrink: 0 }} />
                <Typography variant='body2'>{tr('Tránh dùng thông tin cá nhân dễ đoán.', 'Avoid using easily guessable personal information.')}</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, color: 'text.secondary' }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'text.disabled', flexShrink: 0 }} />
                <Typography variant='body2'>{tr('Thay đổi mật khẩu định kỳ mỗi 3–6 tháng.', 'Change your password periodically every 3–6 months.')}</Typography>
              </Box>
            </Stack>
          </Box>
        </Card>
      </Box>
    </form>
  )
}

export default Security