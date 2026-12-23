import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import InputAdornment from '@mui/material/InputAdornment'
import IconButton from '@mui/material/IconButton'
import Alert from '@mui/material/Alert'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormControl from '@mui/material/FormControl'
import Divider from '@mui/material/Divider'
import Stack from '@mui/material/Stack'
import CloseIcon from '@mui/icons-material/Close'
import DashboardIcon from '@mui/icons-material/Dashboard'
import DescriptionIcon from '@mui/icons-material/Description'
import { useForm } from 'react-hook-form'
import FieldErrorAlert from '~/components/Form/FieldErrorAlert'
import { appToast as toast } from '~/utils/toast'
import { createdNewBoardsApi } from '~/apis'
import { Controller } from 'react-hook-form'
import { useLanguage } from '~/i18n'
const CreatedBoard = ({ onClose, afterCreate }) => {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const {
    control,
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
      visibility: 'public'
    }
  })
  const onSubmit = (data) => {
    const { title, type, description } = data
    toast.promise(
      createdNewBoardsApi({ title, type, description }),
      {
        pending: tr('Đang tạo bảng...', 'Create is in progress...')
      }
    ).then(() => {
      onClose()
      afterCreate()
    })

  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Paper
        elevation={0}
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 9999,
          width: 'calc(100% - 32px)',
          maxWidth: 520,
          borderRadius: '24px',
          overflow: 'hidden',
          bgcolor: (theme) => theme.palette.obsidian.card,
          backgroundImage: 'none',
          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
          boxShadow: (theme) => theme.palette.obsidian.shadowModal
        }}
      >
        {/* HEADER */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 3,
            py: 2.5,
            bgcolor: (theme) => theme.palette.obsidian.soft,
            borderBottom: (theme) => `1px solid ${theme.palette.obsidian.border}`
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 40,
                height: 40,
                borderRadius: '12px',
                bgcolor: (theme) => theme.palette.obsidian.chip,
                border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                color: 'text.primary'
              }}
            >
              <DashboardIcon sx={{ fontSize: 20 }} />
            </Box>

            <Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  fontSize: '1.05rem',
                  color: 'text.primary'
                }}
              >
                {tr('Tạo bảng mới', 'Create New Board')}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: 'text.secondary',
                  display: 'block',
                  mt: 0.25
                }}
              >
                {tr('Thiết lập bảng và bắt đầu sắp xếp công việc', 'Set up your board and start organizing')}
              </Typography>
            </Box>
          </Box>

          <IconButton
            type="button"
            size="small"
            onClick={onClose}
            sx={{
              color: 'text.secondary',
              '&:hover': {
                backgroundColor: 'action.hover',
                color: 'text.primary'
              }
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* FORM BODY */}
        <Box sx={{ p: 3 }}>
          <Stack spacing={3}>

            {/* TITLE SECTION */}
            <Box>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  mb: 1.5,
                  fontSize: '0.8rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  color: 'text.secondary'
                }}
              >
                {tr('Thông tin chi tiết bảng', 'Board Details')}
              </Typography>

              <TextField
                id="title"
                fullWidth
                size="small"
                label={tr('Tên bảng', 'Board Title')}
                placeholder={tr('VD: Quản lý dự án', 'e.g., Project Management')}
                autoFocus
                {...register('title', {
                  required: tr('Tên bảng là bắt buộc', 'Title is required'),
                  minLength: {
                    value: 3,
                    message: tr('Độ dài tối thiểu là 3 ký tự', 'Min length is 3 characters')
                  },
                  maxLength: {
                    value: 100,
                    message: tr('Độ dài tối đa là 100 ký tự', 'Maximum length is 100 characters')
                  }
                })}
                error={Boolean(errors.title)}
                InputLabelProps={{
                  shrink: true,
                  sx: { fontSize: '0.9rem', px: 0.5 }
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start" sx={{ mr: 1 }}>
                      <DashboardIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                    </InputAdornment>
                  )
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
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
                  '& .MuiInputBase-input': {
                    py: 1.2
                  }
                }}
              />

              <FieldErrorAlert
                errors={errors}
                fieldName="title"
              />
            </Box>

            {/* DESCRIPTION SECTION */}
            <Box sx={{ mt: 1 }}>
              <TextField
                id="description"
                fullWidth
                size="small"
                label={tr('Mô tả bảng', 'Board Description')}
                placeholder={tr('Thêm mô tả chi tiết cho bảng này...', 'Add details about this board...')}
                multiline
                minRows={3}
                {...register('description', {
                  required: tr('Mô tả là bắt buộc', 'Description is required'),
                  minLength: {
                    value: 3,
                    message: tr('Độ dài tối thiểu là 3 ký tự', 'Min length is 3 characters')
                  },
                  maxLength: {
                    value: 500,
                    message: tr('Độ dài tối đa là 500 ký tự', 'Maximum length is 500 characters')
                  }
                })}
                error={Boolean(errors.description)}
                InputLabelProps={{
                  shrink: true,
                  sx: { fontSize: '0.9rem', px: 0.5 }
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment
                      position="start"
                      sx={{
                        alignSelf: 'flex-start',
                        mt: 1,
                        mr: 1,
                        color: 'text.secondary'
                      }}
                    >
                      <DescriptionIcon fontSize="small" />
                    </InputAdornment>
                  )
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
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
                  '& .MuiInputBase-input': {
                    py: 1
                  }
                }}
              />

              <FieldErrorAlert
                errors={errors}
                fieldName="description"
              />
            </Box>

            {/* DIVIDER */}
            <Divider sx={{ borderColor: (theme) => theme.palette.obsidian.border }} />

            {/* VISIBILITY SECTION */}
            <Box>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  mb: 1.5,
                  fontSize: '0.8rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  color: 'text.secondary'
                }}
              >
                {tr('Cài đặt quyền riêng tư', 'Privacy Settings')}
              </Typography>

              <Controller
                name="type"
                control={control}
                defaultValue="public"
                render={({ field }) => (
                  <FormControl fullWidth>
                    <RadioGroup
                      {...field}
                      row
                      sx={{
                        gap: 2
                      }}
                    >
                      <FormControlLabel
                        value="public"
                        control={
                          <Radio
                            size="small"
                            sx={{
                              color: 'text.secondary',
                              '&.Mui-checked': {
                                color: 'primary.main'
                              }
                            }}
                          />
                        }
                        label={tr('Công khai', 'Public')}
                        sx={{
                          p: 1.25,
                          bgcolor: (theme) => theme.palette.obsidian.soft,
                          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                          borderRadius: '14px',
                          m: 0,
                          flex: 1
                        }}
                      />

                      <FormControlLabel
                        value="private"
                        control={
                          <Radio
                            size="small"
                            sx={{
                              color: 'text.secondary',
                              '&.Mui-checked': {
                                color: 'primary.main'
                              }
                            }}
                          />
                        }
                        label={tr('Riêng tư', 'Private')}
                        sx={{
                          p: 1.25,
                          bgcolor: (theme) => theme.palette.obsidian.soft,
                          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                          borderRadius: '14px',
                          m: 0,
                          flex: 1
                        }}
                      />
                    </RadioGroup>
                  </FormControl>
                )}
              />

              {errors.visibility && (
                <Alert severity="error" sx={{ mt: 1.5 }}>
                  {errors.visibility.message}
                </Alert>
              )}
            </Box>

            {/* DIVIDER */}
            <Divider sx={{ borderColor: (theme) => theme.palette.obsidian.border }} />

            {/* ACTION BUTTONS */}
            <Box
              sx={{
                display: 'flex',
                gap: 1.5,
                justifyContent: 'flex-end',
                pt: 0.5
              }}
            >
              <Button
                type="button"
                variant="outlined"
                size="small"
                onClick={onClose}
                sx={{
                  borderRadius: '999px',
                  px: 2.5,
                  py: 0.85,
                  fontWeight: 500
                }}
              >
                {tr('Hủy', 'Cancel')}
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                size="small"
                sx={{
                  borderRadius: '999px',
                  px: 3,
                  py: 0.85,
                  fontWeight: 500
                }}
              >
                {tr('Tạo bảng', 'Create Board')}
              </Button>
            </Box>
          </Stack>
        </Box>
      </Paper>
    </form>
  )
}

export default CreatedBoard