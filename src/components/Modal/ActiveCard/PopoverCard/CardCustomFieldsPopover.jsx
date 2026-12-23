import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import Box from '@mui/material/Box'
import Popover from '@mui/material/Popover'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import Checkbox from '@mui/material/Checkbox'
import Divider from '@mui/material/Divider'
import CloseIcon from '@mui/icons-material/Close'
import AutoFixHighOutlinedIcon from '@mui/icons-material/AutoFixHighOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined'
import TextFieldsIcon from '@mui/icons-material/TextFields'
import NumbersIcon from '@mui/icons-material/Numbers'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import CheckBoxOutlinedIcon from '@mui/icons-material/CheckBoxOutlined'
import LinkIcon from '@mui/icons-material/Link'
import { updateCardDetaislApi } from '~/apis'
import { updateCurrentActiveCard } from '~/redux/activeCard/activeCardSlice'
import { updateCardInCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'
import { appToast as toast } from '~/utils/toast'
import { useLanguage } from '~/i18n'

const PRIORITY_OPTIONS = [
  { value: null, color: 'text.disabled', vi: 'Bỏ chọn', en: 'None' },
  { value: 'P0', color: '#C24136', vi: 'P0 · Khẩn cấp', en: 'P0 · Critical' },
  { value: 'P1', color: '#B8791F', vi: 'P1 · Cao', en: 'P1 · High' },
  { value: 'P2', color: '#3B82F6', vi: 'P2 · Trung bình', en: 'P2 · Medium' },
  { value: 'P3', color: 'text.secondary', vi: 'P3 · Thấp', en: 'P3 · Low' }
]

const FIELD_TYPES = [
  { value: 'text', icon: <TextFieldsIcon fontSize="small" />, vi: 'Văn bản', en: 'Text' },
  { value: 'number', icon: <NumbersIcon fontSize="small" />, vi: 'Số', en: 'Number' },
  { value: 'checkbox', icon: <CheckBoxOutlinedIcon fontSize="small" />, vi: 'Hộp kiểm', en: 'Checkbox' },
  { value: 'date', icon: <CalendarMonthIcon fontSize="small" />, vi: 'Ngày', en: 'Date' },
  { value: 'url', icon: <LinkIcon fontSize="small" />, vi: 'Liên kết', en: 'URL' }
]

const getFieldIcon = (type) => {
  const found = FIELD_TYPES.find((t) => t.value === type)
  return found ? found.icon : <TextFieldsIcon fontSize="small" />
}

const generateFieldId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

function CardCustomFieldsPopover({ card, anchorEl, isOpen, onClose }) {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const dispatch = useDispatch()

  const [priority, setPriority] = useState(null)
  const [estimatedHours, setEstimatedHours] = useState('')
  const [customFields, setCustomFields] = useState([])
  const [newFieldType, setNewFieldType] = useState('text')
  const [newFieldName, setNewFieldName] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setPriority(card?.priority ?? null)
    setEstimatedHours(
      card?.estimatedHours !== null && card?.estimatedHours !== undefined
        ? String(card.estimatedHours)
        : ''
    )
    setCustomFields((card?.customFields || []).map((f) => ({ ...f })))
    setNewFieldName('')
    setNewFieldType('text')
  }, [card, isOpen])

  const handleAddField = () => {
    const trimmedName = newFieldName.trim()
    if (!trimmedName) {
      toast.error(tr('Vui lòng nhập tên trường!', 'Please enter a field name!'))
      return
    }
    const defaultValue = newFieldType === 'checkbox' ? false : ''
    setCustomFields((prev) => [
      ...prev,
      {
        _id: generateFieldId(),
        name: trimmedName,
        type: newFieldType,
        value: defaultValue
      }
    ])
    setNewFieldName('')
  }

  const handleFieldValueChange = (fieldId, nextValue) => {
    setCustomFields((prev) =>
      prev.map((field) => (field._id === fieldId ? { ...field, value: nextValue } : field))
    )
  }

  const handleDeleteField = (fieldId) => {
    setCustomFields((prev) => prev.filter((field) => field._id !== fieldId))
  }

  const handleSave = async () => {
    if (!card?._id) return

    let normalizedHours = null
    if (estimatedHours.trim() !== '') {
      const parsed = Number(estimatedHours)
      if (Number.isNaN(parsed) || parsed < 0 || parsed > 9999) {
        toast.error(tr('Số giờ ước tính phải từ 0 đến 9999!', 'Estimated hours must be between 0 and 9999!'))
        return
      }
      normalizedHours = parsed
    }

    const normalizedFields = customFields.map((field) => {
      if (field.type === 'checkbox') {
        return { ...field, value: Boolean(field.value) }
      }
      if (field.type === 'number') {
        const raw = field.value === null || field.value === undefined ? '' : String(field.value).trim()
        if (raw === '') return { ...field, value: null }
        const num = Number(raw)
        return { ...field, value: Number.isNaN(num) ? null : num }
      }
      return { ...field, value: field.value ?? '' }
    })

    setSaving(true)
    try {
      const updatedCard = await updateCardDetaislApi(card._id, {
        priority: priority ?? null,
        estimatedHours: normalizedHours,
        customFields: normalizedFields
      })
      const mergedCard = {
        ...card,
        ...updatedCard,
        labels: updatedCard.labels ?? card.labels,
        members: updatedCard.members ?? card.members,
        activities: updatedCard.activities ?? card.activities
      }
      dispatch(updateCurrentActiveCard(mergedCard))
      dispatch(updateCardInCurrentActiveBoard(mergedCard))
      toast.success(tr('Đã lưu trường tùy chỉnh!', 'Custom fields saved!'))
      onClose()
    } catch {
      toast.error(tr('Lưu trường tùy chỉnh thất bại!', 'Failed to save custom fields!'))
    } finally {
      setSaving(false)
    }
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
          width: '520px',
          maxWidth: 'calc(100vw - 24px)',
          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
          boxShadow: (theme) => theme.palette.obsidian.shadowModal,
          padding: '16px'
        }
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.75 }}>
        <Typography sx={{ fontWeight: 600, fontSize: '18px', display: 'flex', alignItems: 'center', gap: 1, color: 'text.primary' }}>
          <AutoFixHighOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
          {tr('Trường tùy chỉnh', 'Custom Fields')}
        </Typography>
        <IconButton size="small" onClick={onClose} sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>
      <Typography sx={{ color: 'text.secondary', fontSize: '13.5px', mb: 2.5 }}>
        {tr('Thiết lập độ ưu tiên, giờ ước tính và các trường dữ liệu riêng cho thẻ.', 'Set priority, estimated hours, and custom card metadata.')}
      </Typography>

      {/* Priority selector */}
      <Box sx={{ mb: 2.5 }}>
        <Typography sx={{ fontWeight: 600, fontSize: '13.5px', mb: 1, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <FlagOutlinedIcon sx={{ fontSize: '17px !important', color: 'text.secondary' }} />
          {tr('Độ ưu tiên', 'Priority')}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
          {PRIORITY_OPTIONS.map((opt) => {
            const isSelected = priority === opt.value
            return (
              <Box
                key={opt.value ?? 'none'}
                component="button"
                type="button"
                onClick={() => setPriority(opt.value)}
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.75,
                  px: 1.4,
                  py: 0.6,
                  borderRadius: '999px',
                  fontSize: '12.5px',
                  fontWeight: isSelected ? 600 : 500,
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  color: isSelected ? 'text.primary' : 'text.secondary',
                  bgcolor: isSelected ? 'obsidian.chipHover' : 'obsidian.soft',
                  border: (theme) => `1px solid ${isSelected ? theme.palette.text.primary : theme.palette.obsidian.border}`,
                  transition: 'all 0.15s ease',
                  '&:hover': {
                    bgcolor: 'obsidian.chipHover',
                    borderColor: (theme) => isSelected ? theme.palette.text.primary : theme.palette.obsidian.borderStrong,
                    color: 'text.primary'
                  }
                }}
              >
                {opt.value && (
                  <Box
                    component="span"
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: opt.color,
                      flexShrink: 0
                    }}
                  />
                )}
                <span>{tr(opt.vi, opt.en)}</span>
              </Box>
            )
          })}
        </Box>
      </Box>

      {/* Estimated Hours */}
      <Box sx={{ mb: 2.5 }}>
        <Typography sx={{ fontWeight: 600, fontSize: '13.5px', mb: 1, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <AccessTimeOutlinedIcon sx={{ fontSize: '17px !important', color: 'text.secondary' }} />
          {tr('Ước tính thời gian (Giờ)', 'Estimated Hours')}
        </Typography>
        <TextField
          type="number"
          size="small"
          fullWidth
          value={estimatedHours}
          onChange={(e) => setEstimatedHours(e.target.value)}
          placeholder={tr('VD: 2.5 (từ 0 đến 9999 giờ)', 'e.g. 2.5 (0 to 9999 hours)')}
          inputProps={{ min: 0, max: 9999, step: 'any' }}
          sx={{
            '& .MuiOutlinedInput-root': {
              backgroundColor: 'obsidian.soft',
              color: 'text.primary',
              borderRadius: '12px'
            }
          }}
        />
      </Box>

      <Divider sx={{ my: 2, borderColor: 'obsidian.border' }} />

      {/* Add new custom field */}
      <Typography sx={{ fontWeight: 600, fontSize: '13.5px', mb: 1, color: 'text.primary' }}>
        {tr('Thêm trường mới', 'Add a new field')}
      </Typography>
      <Box sx={{ display: 'flex', gap: 1, mb: 2.5 }}>
        <Select
          value={newFieldType}
          onChange={(e) => setNewFieldType(e.target.value)}
          size="small"
          sx={{
            width: '138px',
            backgroundColor: 'obsidian.soft',
            color: 'text.primary',
            borderRadius: '12px',
            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.border' },
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.borderStrong' },
            '& .MuiSvgIcon-root': { color: 'text.secondary' }
          }}
        >
          {FIELD_TYPES.map((ft) => (
            <MenuItem key={ft.value} value={ft.value}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {ft.icon}
                <span>{tr(ft.vi, ft.en)}</span>
              </Box>
            </MenuItem>
          ))}
        </Select>
        <TextField
          fullWidth
          size="small"
          value={newFieldName}
          onChange={(e) => setNewFieldName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              handleAddField()
            }
          }}
          placeholder={tr('Tên trường (VD: Khách hàng, Sprint...)', 'Field name (e.g. Client, Sprint...)')}
          sx={{
            flex: 1,
            '& .MuiOutlinedInput-root': {
              backgroundColor: 'obsidian.soft',
              color: 'text.primary',
              borderRadius: '12px'
            },
            '& .MuiInputBase-input::placeholder': { color: 'text.disabled', opacity: 1 }
          }}
        />
        <Button variant="outlined" onClick={handleAddField} sx={{ px: 2, whiteSpace: 'nowrap' }}>
          {tr('Thêm', 'Add')}
        </Button>
      </Box>

      {/* Custom fields list */}
      <Typography sx={{ fontWeight: 600, fontSize: '13.5px', mb: 1.25, color: 'text.primary' }}>
        {tr('Danh sách trường tùy chỉnh', 'Your custom fields')}
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2.5, maxHeight: '240px', overflowY: 'auto', pr: 0.25 }}>
        {customFields.length === 0 ? (
          <Box sx={{
            p: 1.5,
            borderRadius: '12px',
            border: (theme) => `1px dashed ${theme.palette.obsidian.borderStrong}`,
            color: 'text.secondary',
            fontSize: '13px',
            textAlign: 'center'
          }}>
            {tr('Chưa có trường tùy chỉnh nào', 'No custom fields yet')}
          </Box>
        ) : (
          customFields.map((field) => (
            <Box key={field._id} sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, width: '150px', flexShrink: 0, color: 'text.secondary' }}>
                {getFieldIcon(field.type)}
                <Typography
                  title={field.name}
                  sx={{
                    fontSize: '13.5px',
                    fontWeight: 500,
                    color: 'text.primary',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {field.name}
                </Typography>
              </Box>

              {field.type === 'checkbox' ? (
                <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                  <Checkbox
                    checked={Boolean(field.value)}
                    onChange={(e) => handleFieldValueChange(field._id, e.target.checked)}
                    size="small"
                    sx={{ color: 'text.secondary', '&.Mui-checked': { color: 'primary.main' }, p: 0.5 }}
                  />
                  <Typography sx={{ fontSize: '13px', color: 'text.secondary' }}>
                    {field.value ? tr('Đã chọn', 'Checked') : tr('Chưa chọn', 'Unchecked')}
                  </Typography>
                </Box>
              ) : (
                <TextField
                  size="small"
                  fullWidth
                  type={
                    field.type === 'number'
                      ? 'number'
                      : field.type === 'date'
                        ? 'date'
                        : field.type === 'url'
                          ? 'url'
                          : 'text'
                  }
                  value={field.value ?? ''}
                  onChange={(e) => handleFieldValueChange(field._id, e.target.value)}
                  placeholder={field.type === 'url' ? 'https://...' : tr('Nhập giá trị...', 'Enter value...')}
                  inputProps={field.type === 'number' ? { step: 'any' } : undefined}
                  sx={{
                    flex: 1,
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'obsidian.soft',
                      color: 'text.primary',
                      borderRadius: '12px',
                      fontSize: '13.5px'
                    },
                    '& input::-webkit-calendar-picker-indicator': field.type === 'date'
                      ? {
                        filter: (theme) => theme.palette.mode === 'dark' ? 'invert(1)' : 'none',
                        cursor: 'pointer'
                      }
                      : undefined
                  }}
                />
              )}

              <IconButton
                size="small"
                onClick={() => handleDeleteField(field._id)}
                aria-label={tr('Xóa trường', 'Delete field')}
                sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }}
              >
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </Box>
          ))
        )}
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
        <Button variant="outlined" onClick={onClose} disabled={saving}>
          {tr('Hủy', 'Cancel')}
        </Button>
        <Button variant="contained" onClick={handleSave} disabled={saving || !card?._id} sx={{ px: 3.5 }}>
          {saving ? tr('Đang lưu...', 'Saving...') : tr('Lưu', 'Save')}
        </Button>
      </Box>
    </Popover>
  )
}

export default CardCustomFieldsPopover
