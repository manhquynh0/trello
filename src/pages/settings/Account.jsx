/* eslint-disable no-console */
import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Avatar from '@mui/material/Avatar'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CircularProgress from '@mui/material/CircularProgress'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import EmailIcon from '@mui/icons-material/Email'
import PersonIcon from '@mui/icons-material/Person'
import BadgeIcon from '@mui/icons-material/Badge'
import InputAdornment from '@mui/material/InputAdornment'
import { useForm } from 'react-hook-form'
import { styled } from '@mui/material/styles'
import { useSelector } from 'react-redux'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { toast } from 'react-toastify'
import { FILED_REQUIRED_MESSAGE } from '~/utils/validators'
import FieldErrorAlert from '~/components/Form/FieldErrorAlert'
import { updateUserApi } from '~/redux/user/userSlice'
import { useDispatch } from 'react-redux'
import { singleFileValidator } from '~/utils/validators'
const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1
})

const Account = () => {
  const currentUser = useSelector(selectCurrentUser)
  const initialGeneralForm = {
    displayName: currentUser?.displayName
  }
  const dispatch = useDispatch()
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: initialGeneralForm
  })

  const [isLoading, setIsLoading] = useState(false)
  const uploadFileAvatar = async (e) => {
    const file = e.target?.files[0]
    const error = singleFileValidator(file)
    if (error) {
      toast.error(error)
      e.target.value = '' // reset input để chọn lại cùng file vẫn trigger onChange
      return
    }

    setIsLoading(true)
    const reqData = new FormData()
    reqData.append('avatar', file)

    try {
      const res = await toast.promise(dispatch(updateUserApi(reqData)), {
        pending: 'Đang cập nhật...'
      })
      if (!res.error) toast.success('Cập nhật thành công')
    } catch (error) {
      console.error('Error updating profile:', error)
      toast.error('Cập nhật avatar thất bại')
    } finally {
      setIsLoading(false)
      e.target.value = ''
    }
  }
  const onSubmit = async (data) => {
    setIsLoading(true)
    const { displayName } = data
    console.log(displayName)

    try {
      if (displayName === currentUser?.displayName) {
        toast.error('Tên hiển thị mới không được trùng với tên cũ')
        return
      }

      await toast.promise(dispatch(updateUserApi({ displayName })), {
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
            borderRadius: '20px',
            maxWidth: 600,
            mx: 'auto',
            p: 4,
            backgroundColor: (theme) => theme.palette.obsidian.card,
            border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
            boxShadow: (theme) => theme.palette.obsidian.shadowCard
          }}
        >
          {/* Profile Section */}
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Avatar
              src={currentUser?.avatar}
              alt={currentUser?.displayName}
              sx={{
                width: 96,
                height: 96,
                mx: 'auto',
                mb: 2,
                bgcolor: (theme) => theme.palette.obsidian.chip,
                color: 'text.primary',
                border: (theme) => `1px solid ${theme.palette.obsidian.borderStrong}`,
                fontSize: '2rem',
                fontWeight: 600
              }}
            >
              {currentUser?.displayName?.charAt(0)?.toUpperCase()}
            </Avatar>

            <Typography
              variant='h6'
              sx={{
                color: 'text.primary',
                fontWeight: 600,
                mb: 0.5
              }}
            >
              {currentUser?.displayName}
            </Typography>

            <Typography
              variant='body2'
              sx={{
                color: 'text.secondary',
                mb: 2
              }}
            >
              {currentUser?.userName}
            </Typography>

            {/* Upload Button */}
            <Box sx={{ position: 'relative', display: 'inline-block' }}>
              <Button
                disabled={isLoading}
                component="label"
                variant="outlined"
                startIcon={<CloudUploadIcon />}
                sx={{
                  borderRadius: '999px',
                  px: 2.5
                }}
              >
                {isLoading ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CircularProgress size={18} sx={{ color: 'inherit' }} />
                    Đang cập nhật...
                  </Box>
                ) : (
                  'Cập nhật Avatar'
                )}

                <VisuallyHiddenInput
                  type="file"
                  accept="image/*"
                  onChange={uploadFileAvatar}
                />
              </Button>
            </Box>
          </Box>

          {/* Form Fields */}
          <Box sx={{ mb: 4, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Email Field */}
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
                Email
              </Typography>
              <TextField
                disabled
                fullWidth
                name='email'
                value={currentUser?.email}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position='start' sx={{ mr: 0.5, color: 'text.secondary' }}>
                      <EmailIcon fontSize='small' />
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
                  }
                }}
              />
            </Box>

            {/* Username Field */}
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
                Tên đăng nhập
              </Typography>
              <TextField
                disabled
                fullWidth
                name='username'
                value={currentUser?.userName}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position='start' sx={{ mr: 0.5, color: 'text.secondary' }}>
                      <PersonIcon fontSize='small' />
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
                  }
                }}
              />
            </Box>

            {/* Display Name Field */}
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
                Tên hiển thị
              </Typography>
              <TextField
                fullWidth
                name='displayName'
                //   value={formData.displayName}
                //   onChange={handleInputChange}
                {...register('displayName', {
                  required: FILED_REQUIRED_MESSAGE
                })}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position='start' sx={{ mr: 0.5, color: 'text.secondary' }}>
                      <BadgeIcon fontSize='small' />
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
                  }
                }}
              />
              <FieldErrorAlert errors={errors} fieldName='displayName' />
            </Box>
          </Box>

          {/* Update Button */}
          <Button
            fullWidth
            type='submit'
            variant='contained'
            color='primary'
            disabled={isLoading}
            sx={{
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
              'Cập nhật thông tin'
            )}
          </Button>
        </Card>
      </Box>
    </form>
  )
}

export default Account