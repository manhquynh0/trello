import Box from '@mui/material/Box'
import Popover from '@mui/material/Popover'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'

import Button from '@mui/material/Button'
import VisuallyHiddenInput from '~/components/Form/VisuallyHiddenInput'

import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined'
import LinkIcon from '@mui/icons-material/Link'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined'
import { upLoadFile } from '~/utils/validators'
import Avatar from '@mui/material/Avatar'
import TextField from '@mui/material/TextField'
import Tab from '@mui/material/Tab'
import TabContext from '@mui/lab/TabContext'
import TabList from '@mui/lab/TabList'
import TabPanel from '@mui/lab/TabPanel'
import { useState } from 'react'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import { useDispatch } from 'react-redux'
import { updateCurrentActiveCard } from '~/redux/activeCard/activeCardSlice'
import { updateCardDetaislApi } from '~/apis'
import { appToast as toast } from '~/utils/toast'
import moment from 'moment'
import 'moment/locale/vi'
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'
import DescriptionIcon from '@mui/icons-material/Description'
import TableChartIcon from '@mui/icons-material/TableChart'
import SlideshowIcon from '@mui/icons-material/Slideshow'
import ArchiveIcon from '@mui/icons-material/Archive'
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile'
import { updateCardInCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'
import { deleteAttachmentApi } from '~/apis'
import { confirm } from '~/utils/ConfirmDialog'
import { useForm } from 'react-hook-form'
import { URL_REGEX } from '~/utils/validators'
import { createdAttachmentApi } from '~/apis'
import { useLanguage } from '~/i18n'
const getFileIcon = (filetype, url) => {
  if (filetype === 'link') {
    return <a href={url} target="_blank" rel="noopener noreferrer"><LinkIcon sx={{ color: 'text.primary', fontSize: 28 }} /></a>
  }
  if (filetype === 'application/pdf') {
    return <a href={url} target="_blank" rel="noopener noreferrer"><PictureAsPdfIcon sx={{ color: 'error.main', fontSize: 28 }} /></a>
  }

  if (
    filetype === 'application/msword' ||
    filetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    return <a href={url} target="_blank" rel="noopener noreferrer"><DescriptionIcon sx={{ color: 'text.primary', fontSize: 28 }} /></a>
  }

  if (
    filetype === 'application/vnd.ms-excel' ||
    filetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ) {
    return <a href={url} target="_blank" rel="noopener noreferrer"><TableChartIcon sx={{ color: 'success.main', fontSize: 28 }} /></a>
  }

  if (
    filetype === 'application/vnd.ms-powerpoint' ||
    filetype === 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ) {
    return <a href={url} target="_blank" rel="noopener noreferrer"><SlideshowIcon sx={{ color: 'warning.main', fontSize: 28 }} /></a>
  }

  if (filetype === 'application/zip') {
    return <a href={url} target="_blank" rel="noopener noreferrer"><ArchiveIcon sx={{ color: 'warning.main', fontSize: 28 }} /></a>
  }

  return <a href={url} target="_blank" rel="noopener noreferrer"><InsertDriveFileIcon sx={{ color: 'text.secondary', fontSize: 28 }} /></a>
}

function CardAttachmentPopover({ card, anchorEl, isOpen, onClose }) {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const { register, handleSubmit, formState: { errors }, reset } = useForm()
  const [value, setValue] = useState('1')
  const handleChange = (event, newValue) => {
    setValue(newValue)
  }

  const dispatch = useDispatch()
  const callAPI = async (data) => {
    const updatedCard = await updateCardDetaislApi(card._id, data)
    dispatch(updateCurrentActiveCard(updatedCard))
    dispatch(updateCardInCurrentActiveBoard(updatedCard))
    return updatedCard
  }

  const onUploadFile = (event) => {
    const error = upLoadFile(event.target.files[0])
    if (error) {
      toast.error(error)
      return
    }
    const data = new FormData()
    data.append('attachments', event.target.files[0])
    toast.promise(callAPI(data), {
      pending: tr('Đang tải lên...', 'Uploading...')
    }).then(() => {
      toast.success(tr('Tải lên thành công!', 'Uploaded successfully!'))
    }).catch(() => {
      toast.error(tr('Tải lên thất bại!', 'Upload failed!'))
    })
  }
  const onDowloadFile = () => {
    console.log('Download file')
  }
  const handleDeleteAttachment = async (attachmentId) => {
    const result = await confirm(
      tr('Bạn có chắc muốn xóa tệp đính kèm này?', 'Are you sure you want to delete this attachment?'),
      tr('Xóa', 'Delete')
    )
    if (result.isConfirmed) {
      toast.promise(deleteAttachmentApi(card._id, attachmentId), {
        pending: tr('Đang xóa...', 'Deleting...')
      }).then((updatedCard) => {
        toast.success(tr('Xóa tệp đính kèm thành công!', 'Attachment deleted successfully!'))
        dispatch(updateCurrentActiveCard(updatedCard))
        dispatch(updateCardInCurrentActiveBoard(updatedCard))
      }).catch(() => {
        toast.error(tr('Xóa tệp đính kèm thất bại!', 'Failed to delete attachment!'))
      })
    }
  }
  const onSubmit = (data) => {
    const { link, name } = data
    toast.promise(
      createdAttachmentApi(card._id, {
        attachments: [{
          filetype: 'link',
          url: link,
          name: name
        }
        ]
      }),
      {
        pending: tr('Đang thêm liên kết...', 'Adding link...')
      }
    ).then((data) => {
      reset()
      toast.success(tr('Thêm liên kết thành công!', 'Link added successfully!'))
      dispatch(updateCurrentActiveCard(data))
      dispatch(updateCardInCurrentActiveBoard(data))
    }).catch(() => {
      toast.error(tr('Thêm liên kết thất bại!', 'Failed to add link!'))
    })
  }

  return (
    <Popover
      open={isOpen}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      sx={{
        '& .MuiPaper-root': {
          backgroundColor: 'obsidian.card',
          color: 'text.primary',
          borderRadius: '18px',
          width: '420px',
          maxWidth: 'calc(100vw - 24px)',
          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
          boxShadow: (theme) => theme.palette.obsidian.shadowModal
        }
      }}
    >
      <TabContext value={value}>
        <Box sx={{ p: 2 }}>
          <Box sx={{ borderBottom: 1, borderColor: 'obsidian.border' }}>
            <TabList
              onChange={handleChange}
              aria-label={tr('Tab tệp đính kèm', 'Attachment tabs')}
              sx={{
                '& .MuiTabs-indicator': { backgroundColor: 'primary.main' },
                '& .MuiTab-root': {
                  textTransform: 'none',
                  fontWeight: 500,
                  color: 'text.secondary',
                  '&.Mui-selected': { color: 'text.primary', fontWeight: 600 }
                }
              }}
            >
              <Tab label={tr('Tải lên', 'Upload')} value="1" icon={<FileUploadOutlinedIcon />} iconPosition="start" />
              <Tab label={tr('Liên kết', 'Link')} value="2" icon={<LinkIcon />} iconPosition="start" />

            </TabList>
          </Box>
          <TabPanel value="1" sx={{ px: 0 }}>
            <Box sx={{
              border: (theme) => `1px dashed ${theme.palette.obsidian.borderStrong}`,
              borderRadius: '14px',
              p: 4,
              textAlign: 'center',
              mb: 1,
              backgroundColor: 'obsidian.soft'
            }}>
              <CloudUploadIcon sx={{ color: 'text.secondary', fontSize: '40px', mb: 1 }} />
              <Typography sx={{ fontSize: '14px', color: 'text.primary', mb: 1.5 }}>{tr('Kéo và thả tệp vào đây', 'Drag and drop files here')}<br />{tr('hoặc', 'or')}</Typography>

              <Button component='label' variant="contained" sx={{ mb: 2, px: 3 }}>
                {tr('Chọn tệp', 'Choose file')}
                <VisuallyHiddenInput type="file" onChange={onUploadFile} />
              </Button>
              <Typography sx={{ fontSize: '12px', color: 'text.secondary' }}>
                {tr('Hỗ trợ PDF, tài liệu, hình ảnh và nhiều định dạng khác (tối đa 10MB mỗi tệp)', 'Supports PDF, documents, images, and more (max 10MB per file)')}
              </Typography>
            </Box>
          </TabPanel>
          <TabPanel value="2" sx={{ px: 0 }}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, alignItems: 'center', justifyContent: 'center' }}>
                <TextField
                  fullWidth
                  size="small"
                  label={tr('Thêm liên kết', 'Add link')}
                  placeholder={tr('Ví dụ: https://qllo.com', 'e.g. https://qllo.com')}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      backgroundColor: 'obsidian.soft'
                    },
                    '& .MuiInputBase-input': {
                      fontSize: '14px',
                      fontWeight: 500,
                      color: 'text.primary'
                    },
                    '& .MuiInputLabel-root': {
                      color: 'text.secondary'
                    },
                    '& .MuiInputLabel-root.Mui-focused': {
                      color: 'text.primary'
                    }
                  }}
                  {...register('link', {
                    required: tr('Bạn chưa nhập dữ liệu!', 'This field is required!'),
                    pattern: {
                      value: URL_REGEX,
                      message: tr('Vui lòng nhập URL hợp lệ', 'Please enter a valid URL')
                    }
                  })}
                  error={!!errors.link}
                  helperText={errors.link?.message}
                />
                <TextField
                  fullWidth
                  size="small"
                  label={tr('Tên thay thế', 'Display name')}
                  placeholder={tr('Ví dụ: Tài liệu dự án', 'e.g. Project document')}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      backgroundColor: 'obsidian.soft'
                    },
                    '& .MuiInputBase-input': {
                      fontSize: '14px',
                      fontWeight: 500,
                      color: 'text.primary'
                    },
                    '& .MuiInputLabel-root': {
                      color: 'text.secondary'
                    },
                    '& .MuiInputLabel-root.Mui-focused': {
                      color: 'text.primary'
                    }
                  }}
                  {...register('name', {
                    required: tr('Bạn chưa nhập dữ liệu!', 'This field is required!')
                  })}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
                <Button className='interceptor-loading' variant='contained' type='submit' sx={{ width: 'fit-content', px: 3 }}>{tr('Thêm vào thẻ', 'Add to card')}</Button>
              </Box>
            </form>
          </TabPanel>
          <Typography sx={{ color: 'text.secondary', fontSize: '13px', mb: 2 }}>
            {tr('Thêm tệp, link hoặc ảnh vào thẻ của bạn.', 'Add files, links, or images to your card.')}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
            <Typography sx={{ fontSize: '14px', fontWeight: 600, color: 'text.primary' }}>{tr('Tệp đính kèm', 'Attachments')}</Typography>
          </Box>
          {!card?.attachments?.length && <Typography sx={{ color: 'text.secondary', fontSize: '13.5px' }}>{tr('Không có tệp đính kèm', 'No attachments')}</Typography>}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
            {card?.attachments?.map((attachment) => (
              <Box key={attachment.publicId} sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 2,
                backgroundColor: 'obsidian.soft',
                border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                p: 1.5,
                borderRadius: '14px'
              }}>
                <Box sx={{ width: '48px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {attachment?.filetype.startsWith('image/') ?
                    <a href={attachment.url} target="_blank" rel="noopener noreferrer"><img src={attachment.url} alt="thumb" style={{ width: '100%', height: '100%', borderRadius: '8px', objectFit: 'cover' }} /> </a> : getFileIcon(attachment?.filetype, attachment?.url)}
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontSize: '14px', fontWeight: 600, color: 'text.primary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{attachment?.name}</Typography>
                  <Typography sx={{ fontSize: '12px', color: 'text.secondary', mb: 0.5 }}>{attachment?.createdAt ? moment(attachment.createdAt).format('DD/MM/YYYY HH:mm') : ''}</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar src={attachment?.userAvatar} sx={{ width: 16, height: 16 }} />
                    <Typography sx={{ fontSize: '12px', color: 'text.secondary' }}>{attachment?.userDisplayName}</Typography>
                  </Box>
                </Box>
                {attachment.type !== 'link' && <IconButton size="small" onClick={onDowloadFile} sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}>
                  <FileDownloadOutlinedIcon
                  /></IconButton>}
                <IconButton size="small" onClick={() => handleDeleteAttachment(attachment?.publicId)} sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }}><DeleteOutlineIcon fontSize="small" /></IconButton>
              </Box>
            ))}
          </Box>
        </Box>
      </TabContext>
    </Popover>
  )
}

export default CardAttachmentPopover
