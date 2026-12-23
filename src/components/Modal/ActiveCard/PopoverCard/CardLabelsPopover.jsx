import Box from '@mui/material/Box'
import Popover from '@mui/material/Popover'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import CloseIcon from '@mui/icons-material/Close'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import SearchIcon from '@mui/icons-material/Search'
import Button from '@mui/material/Button'
import CheckIcon from '@mui/icons-material/Check'
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined'
import ToggleFocusInput from '~/components/Form/ToggleFocusInput'
import CircularProgress from '@mui/material/CircularProgress'
import { createSearchParams } from 'react-router-dom'
import { useDebounceFn } from '~/customHooks/useDebounceFn'
import { useState, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { updateCardInCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'
import { updateCurrentActiveCard } from '~/redux/activeCard/activeCardSlice'
import { createdLabelApi, activeLabelApi, fetchLabelsApi } from '~/apis'
import { appToast as toast } from '~/utils/toast'
import { useLanguage } from '~/i18n'
const presetColors = ['#EF4444', '#F97316', '#EAB308', '#22C55E', '#3B82F6', '#A855F7', '#EC4899', '#6B7280']

function CardLabelsPopover({ card, anchorEl, isOpen, onClose }) {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const dispatch = useDispatch()
  const [selectedColor, setSelectedColor] = useState(presetColors[0])
  const [labelName, setLabelName] = useState('')
  const [listLabels, setListLabels] = useState(card?.labels || [])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setListLabels(card?.labels || [])
  }, [card?.labels])

  const handleInputSearchChange = (searchValue) => {
    if (!searchValue) {
      setListLabels(card?.labels || [])
      return
    }

    const searchPath = `?${createSearchParams({ 'q[name]': searchValue })}`

    setLoading(true)
    fetchLabelsApi(card._id, searchPath)
      .then((res) => {
        setListLabels(res?.labels || [])
      })
      .finally(() => {
        setLoading(false)
      })
  }

  const debouncedHandleInputSearchChange = useDebounceFn(handleInputSearchChange)

  const onHandleAddLabel = async () => {
    if (!labelName.trim()) {
      toast.error(tr('Nhãn không được để trống!', 'Label name cannot be empty!'))
      return
    }
    const newLabel = {
      name: labelName,
      color: selectedColor
    }
    toast.promise(
      createdLabelApi(card._id, newLabel), {
        pending: tr('Đang xử lý...', 'Processing...')
      }
    ).then((data) => {
      dispatch(updateCardInCurrentActiveBoard(data))
      dispatch(updateCurrentActiveCard(data))
      toast.success(tr('Thêm nhãn thành công!', 'Label added successfully!'))
    }).catch(() => {
      toast.error(tr('Thêm nhãn thất bại!', 'Failed to add label!'))
    })
  }
  const onActiveLabel = (label) => {
    toast.promise(
      activeLabelApi(card._id, label._id, {
        isActive: !label.isActive
      }), {
        pending: tr('Đang xử lý...', 'Processing...')
      }
    ).then((data) => {
      dispatch(updateCardInCurrentActiveBoard(data))
      dispatch(updateCurrentActiveCard(data))
      toast.success(tr('Nhãn đã được kích hoạt!', 'Label updated!'))
    }).catch(() => {
      toast.error(tr('Kích hoạt nhãn thất bại!', 'Failed to update label!'))
    })
  }
  const onUpdateLabelName = (labelId, newTitle) => {
    toast.promise(
      activeLabelApi(card._id, labelId, {
        name: newTitle
      }), {
        pending: tr('Đang xử lý...', 'Processing...')
      }
    ).then((data) => {
      dispatch(updateCardInCurrentActiveBoard(data))
      dispatch(updateCurrentActiveCard(data))
      toast.success(tr('Cập nhật nhãn thành công!', 'Label updated successfully!'))
    }).catch(() => {
      toast.error(tr('Cập nhật nhãn thất bại!', 'Failed to update label!'))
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
          width: '360px',
          maxWidth: 'calc(100vw - 24px)',
          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
          boxShadow: (theme) => theme.palette.obsidian.shadowModal
        }
      }}
    >
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography sx={{ fontWeight: 600, fontSize: '18px', display: 'flex', alignItems: 'center', gap: 1, color: 'text.primary' }}>
            <LocalOfferOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} /> {tr('Nhãn', 'Labels')}
          </Typography>
          <IconButton size="small" onClick={onClose} sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
        <Typography sx={{ color: 'text.secondary', fontSize: '13.5px', mb: 2 }}>
          {tr('Sử dụng nhãn để phân loại và ưu tiên công việc của bạn.', 'Use labels to categorize and prioritize your tasks.')}
        </Typography>

        <TextField
          fullWidth
          placeholder={tr('Tìm nhãn...', 'Search labels...')}
          variant="outlined"
          size="small"
          onChange={(e) => debouncedHandleInputSearchChange(e.target.value)}
          sx={{
            mb: 2,
            '& .MuiOutlinedInput-root': {
              backgroundColor: 'obsidian.soft',
              color: 'text.primary',
              borderRadius: '12px'
            },
            '& .MuiInputBase-input::placeholder': { color: 'text.disabled', opacity: 1 }
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: 'text.secondary' }} fontSize="small" />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                {loading ? <CircularProgress sx={{ color: 'text.secondary' }} size={20} /> : null}
              </InputAdornment>
            )
          }}
        />

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 3 }}>
          {listLabels?.map((label) => (
            <Box key={label._id} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{
                flex: 1,
                backgroundColor: 'obsidian.soft',
                border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                display: 'flex',
                alignItems: 'center',
                padding: '6px 12px',
                borderRadius: '12px'
              }}>
                <Box sx={{ width: '28px', height: '14px', borderRadius: '999px', backgroundColor: label.color, mr: 2 }} />
                <ToggleFocusInput sx={{ fontSize: '14px', flex: 1 }} value={label.name} onChangedValue={(newName) => onUpdateLabelName(label._id, newName)} />

                <Button
                  onClick={() => onActiveLabel(label)}
                  sx={{
                    minWidth: 'fit-content',
                    px: 1.5,
                    py: 0.5,
                    borderRadius: '999px',
                    fontSize: '12px',
                    fontWeight: 600,
                    backgroundColor: label.isActive ? 'error.main' : 'primary.main',
                    color: label.isActive ? 'error.contrastText' : 'primary.contrastText',
                    '&:hover': {
                      backgroundColor: label.isActive ? 'error.main' : 'primary.main',
                      opacity: 0.88
                    }
                  }}
                >
                  {label.isActive ? tr('Gỡ', 'Remove') : tr('Sử dụng', 'Apply')}
                </Button>
                {/* <IconButton size="small" onClick={onDeleteLabel} sx={{ color:  '#9CA3AF', p: '2px' }}><DeleteOutlineIcon fontSize="small" /></IconButton> */}

              </Box>
            </Box>
          ))}
        </Box>

        <Typography sx={{ fontSize: '14px', fontWeight: 600, mb: 1, color: 'text.primary' }}>{tr('Tạo nhãn mới', 'Create a new label')}</Typography>
        <TextField
          fullWidth
          value={labelName}
          onChange={(e) => setLabelName(e.target.value)}
          placeholder={tr('Nhãn mới', 'New label')}
          variant="outlined"
          size="small"
          sx={{
            mb: 2,
            '& .MuiOutlinedInput-root': {
              backgroundColor: 'obsidian.soft',
              color: 'text.primary',
              borderRadius: '12px'
            },
            '& .MuiInputBase-input::placeholder': { color: 'text.disabled', opacity: 1 }
          }}
        />

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 2 }}>
          {presetColors.map((color) => (
            <Box
              key={color}
              onClick={() => setSelectedColor(color)}
              sx={{
                width: '30px',
                height: '30px',
                borderRadius: '999px',
                backgroundColor: color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                outline: (theme) => selectedColor === color ? `2px solid ${theme.palette.text.primary}` : '2px solid transparent',
                outlineOffset: '2px',
                transition: 'transform 0.15s ease',
                '&:hover': {
                  transform: 'scale(1.1)'
                }
              }}
            >
              {selectedColor === color && (
                <CheckIcon
                  sx={{
                    color: 'white',
                    fontSize: '18px'
                  }}
                />
              )}
            </Box>
          ))}
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="contained" onClick={onHandleAddLabel} sx={{ px: 3, fontWeight: 600 }}>
            {tr('Thêm', 'Add')}
          </Button>
        </Box>
      </Box>
    </Popover>
  )
}

export default CardLabelsPopover
