import Box from '@mui/material/Box'
import Popover from '@mui/material/Popover'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import CloseIcon from '@mui/icons-material/Close'
import Button from '@mui/material/Button'
import WatchLaterOutlinedIcon from '@mui/icons-material/WatchLaterOutlined'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'
import OutlinedFlagIcon from '@mui/icons-material/OutlinedFlag'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import TextField from '@mui/material/TextField'
import Switch from '@mui/material/Switch'
import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { DayPicker } from 'react-day-picker'
import 'react-day-picker/style.css'
import { updateCardDetaislApi } from '~/apis'
import { updateCurrentActiveCard } from '~/redux/activeCard/activeCardSlice'
import { updateCardInCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'
import { appToast as toast } from '~/utils/toast'
import { useLanguage } from '~/i18n'

const toInputValue = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

const toDate = (value) => value ? new Date(value) : undefined

const formatDate = (value, lang, tr) => value
  ? new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
  : tr('Chưa thiết lập', 'Not set')

const mergeDateWithTime = (pickedDate, existingInputValue, fallbackHour = 17, fallbackMinute = 0) => {
  const result = new Date(pickedDate)
  const existing = existingInputValue ? new Date(existingInputValue) : null
  if (existing && !Number.isNaN(existing.getTime())) {
    result.setHours(existing.getHours(), existing.getMinutes(), 0, 0)
  } else {
    result.setHours(fallbackHour, fallbackMinute, 0, 0)
  }
  return toInputValue(result)
}

function DateField({ icon, label, value, enabled, active, onFocusField, onToggle, onChange, tr }) {
  return (
    <Box
      onClick={onFocusField}
      sx={{
        mb: 2,
        p: 1.25,
        borderRadius: '14px',
        border: (theme) => `1px solid ${active ? theme.palette.primary.main : theme.palette.obsidian.border}`,
        bgcolor: active ? 'action.hover' : 'transparent',
        cursor: 'pointer',
        transition: 'border-color 0.15s ease, background-color 0.15s ease'
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: enabled ? 1 : 0 }}>
        <Box sx={{ display: 'flex', gap: 1.5 }}>{icon}<Box><Typography sx={{ fontWeight: 600, fontSize: '14.5px', color: 'text.primary' }}>{label}</Typography><Typography sx={{ color: 'text.secondary', fontSize: '12.5px' }}>{enabled ? tr('Chọn ngày trên lịch bên dưới hoặc nhập giờ', 'Click a date below or edit time') : tr('Chưa thiết lập', 'Not set')}</Typography></Box></Box>
        <Switch
          checked={enabled}
          onClick={(e) => e.stopPropagation()}
          onChange={onToggle}
          size="small"
          inputProps={{ 'aria-label': tr(`Bật ${label}`, `Enable ${label}`) }}
          sx={{
            '& .MuiSwitch-switchBase.Mui-checked': { color: 'primary.main' },
            '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: 'primary.main' }
          }}
        />
      </Box>
      {enabled && (
        <TextField
          type="datetime-local"
          value={value}
          onFocus={onFocusField}
          onChange={onChange}
          fullWidth
          size="small"
          inputProps={{ step: 900 }}
          sx={{
            ml: 4,
            width: 'calc(100% - 32px)',
            backgroundColor: 'obsidian.soft',
            borderRadius: '12px',
            '& input': { color: 'text.primary' },
            '& input::-webkit-calendar-picker-indicator': {
              filter: (theme) => theme.palette.mode === 'dark' ? 'invert(1)' : 'none',
              cursor: 'pointer'
            }
          }}
        />
      )}
    </Box>
  )
}

function CardDatesPopover({ card, anchorEl, isOpen, onClose }) {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const dispatch = useDispatch()
  const [startDate, setStartDate] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [startEnabled, setStartEnabled] = useState(false)
  const [dueEnabled, setDueEnabled] = useState(false)
  const [activeTarget, setActiveTarget] = useState('due')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setStartDate(toInputValue(card?.startDate))
    setDueDate(toInputValue(card?.dueDate))
    setStartEnabled(Boolean(card?.startDate))
    setDueEnabled(Boolean(card?.dueDate))
    setActiveTarget(card?.startDate && !card?.dueDate ? 'start' : 'due')
  }, [card, isOpen])

  const handleToggleStart = () => {
    setStartEnabled((prev) => {
      const next = !prev
      if (next) {
        if (!startDate) setStartDate(mergeDateWithTime(new Date(), '', 9, 0))
        setActiveTarget('start')
      }
      return next
    })
  }

  const handleToggleDue = () => {
    setDueEnabled((prev) => {
      const next = !prev
      if (next) {
        if (!dueDate) setDueDate(mergeDateWithTime(new Date(), '', 17, 0))
        setActiveTarget('due')
      }
      return next
    })
  }

  const handleDayClick = (day) => {
    if (!day) return
    if (activeTarget === 'start') {
      const nextStart = mergeDateWithTime(day, startDate, 9, 0)
      setStartEnabled(true)
      setStartDate(nextStart)
      if (dueEnabled && dueDate && new Date(nextStart) > new Date(dueDate)) {
        setDueDate(mergeDateWithTime(day, dueDate, 17, 0))
      }
      if (!dueEnabled) {
        setActiveTarget('due')
      }
    } else {
      const nextDue = mergeDateWithTime(day, dueDate, 17, 0)
      setDueEnabled(true)
      setDueDate(nextDue)
      if (startEnabled && startDate && new Date(startDate) > new Date(nextDue)) {
        setStartDate(mergeDateWithTime(day, startDate, 9, 0))
      }
    }
  }

  const syncCard = (updatedCard) => {
    const mergedCard = {
      ...card,
      ...updatedCard,
      labels: updatedCard.labels ?? card.labels,
      members: updatedCard.members ?? card.members,
      activities: updatedCard.activities ?? card.activities
    }
    dispatch(updateCurrentActiveCard(mergedCard))
    dispatch(updateCardInCurrentActiveBoard(mergedCard))
  }

  const handleSave = async () => {
    if (startEnabled && dueEnabled && new Date(startDate) > new Date(dueDate)) {
      toast.error(tr('Ngày bắt đầu phải trước ngày kết thúc!', 'Start date must be before due date!'))
      return
    }
    setSaving(true)
    try {
      const updatedCard = await updateCardDetaislApi(card._id, {
        startDate: startEnabled && startDate ? new Date(startDate).getTime() : null,
        dueDate: dueEnabled && dueDate ? new Date(dueDate).getTime() : null
      })
      syncCard(updatedCard)
      toast.success(tr('Cập nhật ngày thành công!', 'Dates updated successfully!'))
      onClose()
    } catch (error) {
      toast.error(tr('Cập nhật ngày thất bại!', 'Failed to update dates!'))
    } finally {
      setSaving(false)
    }
  }

  const handleClear = async () => {
    setSaving(true)
    try {
      const updatedCard = await updateCardDetaislApi(card._id, { startDate: null, dueDate: null })
      syncCard(updatedCard)
      toast.success(tr('Đã xóa ngày!', 'Dates cleared!'))
      onClose()
    } catch (error) {
      toast.error(tr('Xóa ngày thất bại!', 'Failed to clear dates!'))
    } finally {
      setSaving(false)
    }
  }

  const range = startEnabled || dueEnabled
    ? { from: startEnabled ? toDate(startDate) : toDate(dueDate), to: dueEnabled ? toDate(dueDate) : toDate(startDate) }
    : undefined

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
          boxShadow: (theme) => theme.palette.obsidian.shadowModal,
          padding: '16px'
        }
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography sx={{ fontWeight: 600, fontSize: '18px', display: 'flex', alignItems: 'center', gap: 1, color: 'text.primary' }}>
          <WatchLaterOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} /> {tr('Ngày tháng', 'Dates')}</Typography>
        <IconButton size="small" onClick={onClose} sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>
      <Typography sx={{ color: 'text.secondary', fontSize: '13.5px', mb: 3 }}>{tr('Thiết lập ngày bắt đầu và ngày kết thúc để theo dõi thời gian.', 'Set start and due dates to track time.')}</Typography>
      <DateField icon={<CalendarTodayIcon
        sx={{
          color: 'text.secondary',
          fontSize: '20px',
          mt: 0.5
        }} />}
      label={tr('Ngày bắt đầu', 'Start date')}
      value={startDate}
      enabled={startEnabled}
      active={activeTarget === 'start'}
      onFocusField={() => setActiveTarget('start')}
      onToggle={handleToggleStart}
      onChange={event => setStartDate(event.target.value)}
      tr={tr} />
      <DateField icon={<OutlinedFlagIcon
        sx={{
          color: 'text.secondary',
          fontSize: '22px',
          mt: 0.5
        }} />}
      label={tr('Ngày kết thúc', 'Due date')}
      value={dueDate}
      enabled={dueEnabled}
      active={activeTarget === 'due'}
      onFocusField={() => setActiveTarget('due')}
      onToggle={handleToggleDue}
      onChange={event => setDueDate(event.target.value)}
      tr={tr} />
      <Box sx={{
        backgroundColor: 'obsidian.soft',
        border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
        borderRadius: '14px',
        p: 2,
        mb: 3
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, gap: 1, flexWrap: 'wrap' }}>
          <Typography sx={{ fontSize: '13.5px', fontWeight: 600, color: 'text.primary' }}>
            {tr('Chọn trực tiếp trên lịch', 'Pick directly on calendar')}
          </Typography>
          <Box sx={{ display: 'inline-flex', p: '2px', borderRadius: '999px', bgcolor: 'obsidian.chip', border: (theme) => `1px solid ${theme.palette.obsidian.border}` }}>
            {[
              { id: 'start', label: tr('Bắt đầu', 'Start') },
              { id: 'due', label: tr('Hết hạn', 'Due') }
            ].map((item) => {
              const isSelected = activeTarget === item.id
              return (
                <Button
                  key={item.id}
                  size="small"
                  onClick={() => setActiveTarget(item.id)}
                  sx={{
                    minWidth: 'auto',
                    px: 1.25,
                    py: 0.2,
                    fontSize: '11.5px',
                    borderRadius: '999px',
                    bgcolor: isSelected ? 'primary.main' : 'transparent',
                    color: isSelected ? 'primary.contrastText' : 'text.secondary',
                    '&:hover': { bgcolor: isSelected ? 'primary.main' : 'obsidian.chipHover' }
                  }}
                >
                  {item.label}
                </Button>
              )
            })}
          </Box>
        </Box>
        <Box sx={(theme) => ({
          display: 'flex',
          justifyContent: 'center',
          '& .rdp-root': {
            '--rdp-accent-color': theme.palette.primary.main,
            '--rdp-accent-background-color': theme.palette.action.selected,
            '--rdp-range_middle-background-color': theme.palette.action.hover,
            '--rdp-range_middle-color': theme.palette.text.primary,
            '--rdp-selected-color': theme.palette.primary.contrastText,
            '--rdp-day-height': '32px',
            '--rdp-day-width': '32px',
            color: theme.palette.text.primary,
            margin: 0
          },
          '& .rdp-day_button': {
            cursor: 'pointer',
            borderRadius: '999px'
          },
          '& .rdp-day_button:hover': {
            backgroundColor: theme.palette.action.hover
          },
          '& .rdp-selected .rdp-day_button': {
            backgroundColor: theme.palette.primary.main,
            color: theme.palette.primary.contrastText
          },
          '& .rdp-range_middle .rdp-day_button': {
            backgroundColor: theme.palette.action.selected,
            color: theme.palette.text.primary
          }
        })}>
          <DayPicker
            mode="range"
            selected={range}
            defaultMonth={range?.from || new Date()}
            onDayClick={handleDayClick}
          />
        </Box>
        <Typography sx={{ color: 'text.secondary', fontSize: '12px', textAlign: 'center', mt: 1 }}>
          {startEnabled || dueEnabled ? `${formatDate(startEnabled ? startDate : dueDate, lang, tr)} - ${formatDate(dueEnabled ? dueDate : startDate, lang, tr)}` : tr('Chưa chọn ngày', 'No date selected')}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button
          variant="outlined"
          startIcon={<DeleteOutlineIcon />}
          onClick={handleClear}
          disabled={saving || (!startEnabled && !dueEnabled)}
          sx={{
            color: 'error.main',
            borderColor: 'obsidian.borderStrong',
            '&:hover': { borderColor: 'error.main', backgroundColor: 'action.hover' }
          }}
        >
          {tr('Xóa ngày', 'Clear dates')}
        </Button>
        <Button variant="contained" onClick={handleSave} disabled={saving || !card?._id} sx={{ px: 4 }}>{saving ? tr('Đang lưu...', 'Saving...') : tr('Lưu', 'Save')}</Button>
      </Box>
    </Popover>
  )
}

export default CardDatesPopover
