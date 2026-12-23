import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import Box from '@mui/material/Box'
import Dialog from '@mui/material/Dialog'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import CloseIcon from '@mui/icons-material/Close'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import FlashOnIcon from '@mui/icons-material/FlashOn'
import SearchIcon from '@mui/icons-material/Search'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import Switch from '@mui/material/Switch'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import AddIcon from '@mui/icons-material/Add'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone'
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined'
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted'
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined'
import DashboardIcon from '@mui/icons-material/Dashboard'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import Tooltip from '@mui/material/Tooltip'
import TaskAltIcon from '@mui/icons-material/TaskAlt'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import DriveFileMoveOutlinedIcon from '@mui/icons-material/DriveFileMoveOutlined'
import { appToast as toast } from '~/utils/toast'
import moment from 'moment'
import {
  fetchBoardAutomationsApi,
  createBoardAutomationApi,
  updateBoardAutomationApi,
  deleteBoardAutomationApi
} from '~/apis'
import { selectCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { confirm } from '~/utils/ConfirmDialog'
import { useLanguage } from '~/i18n'

const MAX_RULE_NAME_LENGTH = 100

const TRIGGER_TO_ACTION = {
  MOVE_TO_COLUMN: 'MARK_COMPLETE',
  CHECKLIST_COMPLETED: 'MOVE_TO_COLUMN',
  DUE_DATE_OVERDUE: 'NOTIFY'
}

const ACTION_TO_TRIGGER = {
  MARK_COMPLETE: 'MOVE_TO_COLUMN',
  MOVE_TO_COLUMN: 'CHECKLIST_COMPLETED',
  NOTIFY: 'DUE_DATE_OVERDUE'
}

const getQuickTemplates = (tr) => [
  {
    id: 'move-to-column-complete',
    triggerType: 'MOVE_TO_COLUMN',
    actionType: 'MARK_COMPLETE',
    title: tr('Đánh dấu hoàn thành khi chuyển cột', 'Mark complete when moved to column'),
    desc: tr('Khi thẻ được chuyển vào cột → Đánh dấu thẻ là hoàn thành', 'When a card is moved to a column → Mark the card as complete'),
    iconType: 'complete'
  },
  {
    id: 'checklist-completed-move',
    triggerType: 'CHECKLIST_COMPLETED',
    actionType: 'MOVE_TO_COLUMN',
    title: tr('Chuyển cột khi checklist hoàn tất', 'Move column when checklist completes'),
    desc: tr('Khi checklist hoàn tất → Chuyển thẻ sang cột đích', 'When all checklists complete → Move card to target column'),
    iconType: 'move'
  },
  {
    id: 'due-date-overdue-notify',
    triggerType: 'DUE_DATE_OVERDUE',
    actionType: 'NOTIFY',
    title: tr('Thông báo khi thẻ quá hạn', 'Notify when card is overdue'),
    desc: tr('Khi thẻ quá hạn → Gửi thông báo cho thành viên của thẻ', 'When a card is overdue → Notify card members'),
    iconType: 'notify'
  }
]

const findPreferredDoneColumnId = (columns = []) => {
  if (!columns.length) return ''
  const doneCol = columns.find(col => /done|hoàn thành|complete|xong/i.test(col.title || ''))
  return (doneCol || columns[columns.length - 1])?._id?.toString() || ''
}

const buildDefaultRuleName = (triggerType, columnMap, columnId, tr) => {
  const colTitle = columnId ? columnMap.get(columnId?.toString()) : ''
  if (triggerType === 'MOVE_TO_COLUMN') {
    const raw = colTitle
      ? tr(`Đánh dấu hoàn thành khi chuyển vào ${colTitle}`, `Mark complete when moved to ${colTitle}`)
      : tr('Đánh dấu hoàn thành khi chuyển cột', 'Mark complete when moved to column')
    return raw.slice(0, MAX_RULE_NAME_LENGTH)
  }
  if (triggerType === 'CHECKLIST_COMPLETED') {
    const raw = colTitle
      ? tr(`Chuyển sang ${colTitle} khi checklist hoàn tất`, `Move to ${colTitle} when checklist completes`)
      : tr('Chuyển cột khi checklist hoàn tất', 'Move column when checklist completes')
    return raw.slice(0, MAX_RULE_NAME_LENGTH)
  }
  return tr('Thông báo thành viên khi thẻ quá hạn', 'Notify members when card is overdue')
}

const getRuleDisplayDetails = (rule, columnMap, tr) => {
  const triggerColId = rule?.triggerColumnId?._id || rule?.triggerColumnId
  const targetColId = rule?.targetColumnId?._id || rule?.targetColumnId
  const triggerColName = triggerColId
    ? (columnMap.get(triggerColId.toString()) || tr('Cột không xác định', 'Unknown column'))
    : tr('chưa chọn cột', 'no column selected')
  const targetColName = targetColId
    ? (columnMap.get(targetColId.toString()) || tr('Cột không xác định', 'Unknown column'))
    : tr('chưa chọn cột', 'no column selected')

  let triggerIcon = <FlashOnIcon sx={{ color: 'success.main', fontSize: '18px' }} />
  let triggerText = tr('Sự kiện kích hoạt', 'Trigger event')

  if (rule?.triggerType === 'MOVE_TO_COLUMN') {
    triggerIcon = <DriveFileMoveOutlinedIcon sx={{ color: 'success.main', fontSize: '18px' }} />
    triggerText = tr(
      `Khi thẻ được chuyển vào cột "${triggerColName}"`,
      `When a card is moved to column "${triggerColName}"`
    )
  } else if (rule?.triggerType === 'CHECKLIST_COMPLETED') {
    triggerIcon = <TaskAltIcon sx={{ color: 'success.main', fontSize: '18px' }} />
    triggerText = tr('Khi toàn bộ checklist trên thẻ hoàn tất', 'When all checklists on the card are completed')
  } else if (rule?.triggerType === 'DUE_DATE_OVERDUE') {
    triggerIcon = <CalendarMonthIcon sx={{ color: 'warning.main', fontSize: '18px' }} />
    triggerText = tr('Khi thẻ quá ngày hết hạn', 'When the card is past its due date')
  }

  let actionIcon = <ArrowForwardIcon sx={{ color: 'text.primary', fontSize: '18px' }} />
  let actionText = tr('Thực hiện hành động', 'Perform action')

  if (rule?.actionType === 'MARK_COMPLETE') {
    actionIcon = <CheckCircleOutlineIcon sx={{ color: 'success.main', fontSize: '18px' }} />
    actionText = tr('Đánh dấu thẻ là đã hoàn thành', 'Mark the card as completed')
  } else if (rule?.actionType === 'MOVE_TO_COLUMN') {
    actionIcon = <DashboardIcon sx={{ color: 'text.primary', fontSize: '18px' }} />
    actionText = tr(
      `Chuyển thẻ sang cột "${targetColName}"`,
      `Move the card to column "${targetColName}"`
    )
  } else if (rule?.actionType === 'NOTIFY') {
    actionIcon = <NotificationsNoneIcon sx={{ color: 'warning.main', fontSize: '18px' }} />
    actionText = tr('Gửi thông báo cho các thành viên của thẻ', 'Send notification to card members')
  }

  return { triggerIcon, triggerText, actionIcon, actionText }
}

const renderTemplateIcon = (iconType) => {
  if (iconType === 'complete') {
    return <CheckCircleOutlineIcon sx={{ color: 'success.main', fontSize: 18 }} />
  }
  if (iconType === 'move') {
    return <DriveFileMoveOutlinedIcon sx={{ color: 'text.primary', fontSize: 18 }} />
  }
  return <NotificationsNoneIcon sx={{ color: 'warning.main', fontSize: 18 }} />
}

const SidebarItem = ({ icon, label, badge, active, onClick }) => (
  <Box
    onClick={onClick}
    sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '8px 14px',
      borderRadius: '999px',
      cursor: 'pointer',
      mb: 0.5,
      backgroundColor: active ? 'primary.main' : 'transparent',
      color: active ? 'primary.contrastText' : 'text.secondary',
      transition: 'background-color 0.15s ease, color 0.15s ease, opacity 0.15s ease',
      '&:hover': {
        backgroundColor: active ? 'primary.main' : 'action.hover',
        color: active ? 'primary.contrastText' : 'text.primary',
        opacity: active ? 0.92 : 1
      }
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      {icon}
      <Typography sx={{ fontWeight: active ? 600 : 500, fontSize: '14px' }}>{label}</Typography>
    </Box>
    {badge !== undefined && (
      <Box sx={{
        backgroundColor: (theme) => active
          ? (theme.palette.mode === 'dark' ? 'rgba(12, 12, 13, 0.18)' : 'rgba(255, 255, 255, 0.2)')
          : theme.palette.obsidian.chip,
        color: active ? 'inherit' : 'text.secondary',
        fontSize: '12px',
        fontWeight: 600,
        padding: '2px 8px',
        borderRadius: '999px'
      }}>
        {badge}
      </Box>
    )}
  </Box>
)

const RuleCard = ({
  rule,
  columnMap,
  isOwner,
  isToggling,
  isDeleting,
  onToggle,
  onDelete,
  tr
}) => {
  const { triggerIcon, triggerText, actionIcon, actionText } = getRuleDisplayDetails(rule, columnMap, tr)
  const isActive = Boolean(rule?.isActive)
  const runCount = rule?.runCount ?? 0
  const updatedText = rule?.updatedAt || rule?.createdAt
    ? moment(rule.updatedAt || rule.createdAt).format('DD/MM/YYYY HH:mm')
    : ''

  return (
    <Box sx={{
      backgroundColor: 'obsidian.soft',
      border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
      borderRadius: '14px',
      p: 2,
      mb: 1.5,
      opacity: isActive ? 1 : 0.82,
      transition: 'border-color 0.15s ease, opacity 0.15s ease',
      '&:hover': {
        borderColor: (theme) => theme.palette.obsidian.borderStrong
      }
    }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1, mb: 1.25 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, flex: 1 }}>
          <Switch
            checked={isActive}
            disabled={!isOwner || isToggling || isDeleting}
            onChange={() => onToggle(rule)}
            size="small"
            inputProps={{ 'aria-label': tr(`Bật hoặc tắt quy tắc ${rule?.name || ''}`, `Toggle rule ${rule?.name || ''}`) }}
            sx={{
              flexShrink: 0,
              '& .MuiSwitch-switchBase.Mui-checked': { color: 'primary.main' },
              '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: 'primary.main' }
            }}
          />
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: '14px',
              color: 'text.primary',
              wordBreak: 'break-word',
              lineHeight: 1.35
            }}
          >
            {rule?.name}
          </Typography>
        </Box>
        <Tooltip title={isOwner ? tr('Xóa quy tắc', 'Delete rule') : tr('Chỉ chủ board mới chỉnh sửa', 'Only board owners can edit')}>
          <span>
            <IconButton
              size="small"
              disabled={!isOwner || isDeleting || isToggling}
              onClick={() => onDelete(rule)}
              aria-label={tr(`Xóa quy tắc ${rule?.name || ''}`, `Delete rule ${rule?.name || ''}`)}
              sx={{
                color: 'text.secondary',
                '&:hover': { color: 'error.main' }
              }}
            >
              {isDeleting
                ? <CircularProgress size={16} color="inherit" />
                : <DeleteOutlineIcon fontSize="small" />
              }
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      <Box sx={{ ml: 5.5, display: 'flex', flexDirection: 'column', gap: 0.75, mb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {triggerIcon}
          <Typography sx={{ color: 'text.secondary', fontSize: '13px', lineHeight: 1.35 }}>{triggerText}</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {actionIcon}
          <Typography sx={{ color: 'text.secondary', fontSize: '13px', lineHeight: 1.35 }}>{actionText}</Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, ml: 5.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Box sx={{
            backgroundColor: 'obsidian.chip',
            border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
            borderRadius: '999px',
            px: 1.25,
            py: 0.25,
            fontSize: '11px',
            fontWeight: 500,
            color: isActive ? 'success.main' : 'text.secondary'
          }}>
            {isActive ? tr('Đang bật', 'Enabled') : tr('Đã tắt', 'Disabled')}
          </Box>
          <Box sx={{
            backgroundColor: 'obsidian.chip',
            border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
            borderRadius: '999px',
            px: 1.25,
            py: 0.25,
            fontSize: '11px',
            fontWeight: 500,
            color: 'text.secondary'
          }}>
            {tr(`Đã chạy ${runCount} lần`, `Ran ${runCount} ${runCount === 1 ? 'time' : 'times'}`)}
          </Box>
        </Box>
        {updatedText && (
          <Typography sx={{ fontSize: '11px', color: 'text.disabled' }}>
            {updatedText}
          </Typography>
        )}
      </Box>
    </Box>
  )
}

const TemplateCard = ({ template, disabled, onUseTemplate, tr }) => (
  <Box sx={{
    backgroundColor: 'obsidian.soft',
    border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
    borderRadius: '14px',
    p: 2,
    mb: 1.5
  }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
      <Box sx={{
        width: 28,
        height: 28,
        borderRadius: '10px',
        backgroundColor: 'obsidian.card',
        border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}>
        {renderTemplateIcon(template.iconType)}
      </Box>
      <Typography sx={{ fontWeight: 600, fontSize: '13px', lineHeight: 1.3, flex: 1, color: 'text.primary' }}>
        {template.title}
      </Typography>
    </Box>
    <Typography sx={{ color: 'text.secondary', fontSize: '12px', mb: 1.5, ml: '40px', lineHeight: 1.4 }}>
      {template.desc}
    </Typography>
    <Box sx={{ ml: '40px' }}>
      <Button
        onClick={() => onUseTemplate(template)}
        disabled={disabled}
        variant="outlined"
        size="small"
        sx={{ py: 0.4, px: 1.5 }}
      >
        {tr('Dùng mẫu', 'Use template')}
      </Button>
    </Box>
  </Box>
)

function BoardBarAutomationPopover({ isOpen, onClose }) {
  const { lang } = useLanguage()
  const tr = useCallback((vi, en) => (lang === 'en' ? en : vi), [lang])
  const trRef = useRef(tr)
  trRef.current = tr
  const board = useSelector(selectCurrentActiveBoard)
  const currentUser = useSelector(selectCurrentUser)
  const ruleNameInputRef = useRef(null)

  const columns = useMemo(
    () => (board?.columns || []).filter(col => col?._id && !col?._destroy),
    [board?.columns]
  )

  const columnMap = useMemo(
    () => new Map(columns.map(col => [col._id.toString(), col.title])),
    [columns]
  )

  const isOwner = Boolean(
    currentUser?._id &&
    board?.ownerIds?.some(id => id?.toString() === currentUser._id?.toString())
  )

  const [rules, setRules] = useState([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [togglingRuleId, setTogglingRuleId] = useState(null)
  const [deletingRuleId, setDeletingRuleId] = useState(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [triggerType, setTriggerType] = useState('MOVE_TO_COLUMN')
  const [actionType, setActionType] = useState('MARK_COMPLETE')
  const [triggerColumnId, setTriggerColumnId] = useState('')
  const [targetColumnId, setTargetColumnId] = useState('')
  const [ruleName, setRuleName] = useState('')
  const [isCustomName, setIsCustomName] = useState(false)

  const resetForm = (nextTrigger = 'MOVE_TO_COLUMN') => {
    const preferredColId = findPreferredDoneColumnId(columns)
    const nextAction = TRIGGER_TO_ACTION[nextTrigger] || 'MARK_COMPLETE'
    const nextTriggerColId = nextTrigger === 'MOVE_TO_COLUMN' ? preferredColId : ''
    const nextTargetColId = nextAction === 'MOVE_TO_COLUMN' ? preferredColId : ''
    const activeColId = nextTriggerColId || nextTargetColId

    setTriggerType(nextTrigger)
    setActionType(nextAction)
    setTriggerColumnId(nextTriggerColId)
    setTargetColumnId(nextTargetColId)
    setRuleName(buildDefaultRuleName(nextTrigger, columnMap, activeColId, tr))
    setIsCustomName(false)
  }

  useEffect(() => {
    if (!isOpen || !board?._id) return
    let isCancelled = false

    const loadAutomations = async () => {
      setLoading(true)
      try {
        const res = await fetchBoardAutomationsApi(board._id)
        if (!isCancelled) {
          const list = Array.isArray(res) ? res : (res?.rules || res?.data || [])
          setRules(list)
        }
      } catch {
        if (!isCancelled) setRules([])
      } finally {
        if (!isCancelled) setLoading(false)
      }
    }

    loadAutomations()
    return () => {
      isCancelled = true
    }
  }, [isOpen, board?._id])

  useEffect(() => {
    if (!isOpen) return
    const preferredColId = findPreferredDoneColumnId(columns)
    setTriggerType('MOVE_TO_COLUMN')
    setActionType('MARK_COMPLETE')
    setTriggerColumnId(preferredColId)
    setTargetColumnId('')
    setRuleName(buildDefaultRuleName('MOVE_TO_COLUMN', columnMap, preferredColId, trRef.current))
    setIsCustomName(false)
  }, [isOpen, board?._id, columns, columnMap])

  const quickTemplates = useMemo(() => getQuickTemplates(tr), [tr])

  const filteredRules = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase()
    return rules.filter(rule => {
      const active = Boolean(rule?.isActive)
      if (statusFilter === 'active' && !active) return false
      if (statusFilter === 'inactive' && active) return false

      if (!keyword) return true
      const { triggerText, actionText } = getRuleDisplayDetails(rule, columnMap, tr)
      const haystack = `${rule?.name || ''} ${triggerText} ${actionText}`.toLowerCase()
      return haystack.includes(keyword)
    })
  }, [rules, searchQuery, statusFilter, columnMap, tr])

  const handleTriggerChange = (nextTrigger) => {
    const nextAction = TRIGGER_TO_ACTION[nextTrigger]
    const preferredColId = findPreferredDoneColumnId(columns)
    const nextTriggerColId = nextTrigger === 'MOVE_TO_COLUMN' ? (triggerColumnId || preferredColId) : ''
    const nextTargetColId = nextAction === 'MOVE_TO_COLUMN' ? (targetColumnId || preferredColId) : ''

    setTriggerType(nextTrigger)
    setActionType(nextAction)
    setTriggerColumnId(nextTriggerColId)
    setTargetColumnId(nextTargetColId)

    if (!isCustomName || !ruleName.trim()) {
      setRuleName(buildDefaultRuleName(nextTrigger, columnMap, nextTriggerColId || nextTargetColId, tr))
    }
  }

  const handleActionChange = (nextAction) => {
    const nextTrigger = ACTION_TO_TRIGGER[nextAction]
    handleTriggerChange(nextTrigger)
  }

  const handleColumnChange = (type, colId) => {
    if (type === 'trigger') {
      setTriggerColumnId(colId)
    } else {
      setTargetColumnId(colId)
    }
    if (!isCustomName || !ruleName.trim()) {
      setRuleName(buildDefaultRuleName(triggerType, columnMap, colId, tr))
    }
  }

  const handleUseTemplate = (template) => {
    if (!isOwner) return
    const preferredColId = findPreferredDoneColumnId(columns)
    const nextTriggerColId = template.triggerType === 'MOVE_TO_COLUMN' ? preferredColId : ''
    const nextTargetColId = template.actionType === 'MOVE_TO_COLUMN' ? preferredColId : ''
    const activeColId = nextTriggerColId || nextTargetColId

    setTriggerType(template.triggerType)
    setActionType(template.actionType)
    setTriggerColumnId(nextTriggerColId)
    setTargetColumnId(nextTargetColId)
    setRuleName(buildDefaultRuleName(template.triggerType, columnMap, activeColId, tr))
    setIsCustomName(false)
    ruleNameInputRef.current?.focus()
  }

  const handleCreateRule = async (event) => {
    event?.preventDefault()
    if (!isOwner || !board?._id || submitting) return

    const trimmedName = ruleName.trim()
    if (!trimmedName) {
      toast.warning(tr('Vui lòng nhập tên quy tắc.', 'Please enter a rule name.'))
      return
    }
    if (triggerType === 'MOVE_TO_COLUMN' && !triggerColumnId) {
      toast.warning(tr('Vui lòng chọn cột kích hoạt.', 'Please select a trigger column.'))
      return
    }
    if (actionType === 'MOVE_TO_COLUMN' && !targetColumnId) {
      toast.warning(tr('Vui lòng chọn cột đích.', 'Please select a target column.'))
      return
    }

    const payload = {
      name: trimmedName.slice(0, MAX_RULE_NAME_LENGTH),
      triggerType,
      actionType,
      ...(triggerType === 'MOVE_TO_COLUMN' ? { triggerColumnId } : {}),
      ...(actionType === 'MOVE_TO_COLUMN' ? { targetColumnId } : {})
    }

    setSubmitting(true)
    try {
      const res = await createBoardAutomationApi(board._id, payload)
      const createdRule = res?.rule || res?.data || res
      if (createdRule?._id) {
        setRules(prev => [createdRule, ...prev])
      } else {
        const refreshed = await fetchBoardAutomationsApi(board._id)
        const list = Array.isArray(refreshed) ? refreshed : (refreshed?.rules || refreshed?.data || [])
        setRules(list)
      }
      toast.success(tr('Đã tạo quy tắc tự động.', 'Automation rule created.'))
      window.dispatchEvent(new CustomEvent('qllo:automations-updated', { detail: board._id }))
      resetForm(triggerType)
    } catch {
      // Lỗi đã được axios interceptor hiển thị
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleRule = async (rule) => {
    if (!isOwner || !board?._id || !rule?._id || togglingRuleId) return
    const nextIsActive = !rule.isActive
    setTogglingRuleId(rule._id)
    try {
      const res = await updateBoardAutomationApi(board._id, rule._id, { isActive: nextIsActive })
      const updatedRule = res?.rule || res?.data || res
      setRules(prev => prev.map(item => (
        item._id === rule._id
          ? { ...item, ...(updatedRule && typeof updatedRule === 'object' ? updatedRule : {}), isActive: updatedRule?.isActive ?? nextIsActive }
          : item
      )))
      toast.success(nextIsActive ? tr('Đã bật quy tắc.', 'Rule enabled.') : tr('Đã tắt quy tắc.', 'Rule disabled.'))
      window.dispatchEvent(new CustomEvent('qllo:automations-updated', { detail: board._id }))
    } catch {
      // Lỗi đã được axios interceptor hiển thị
    } finally {
      setTogglingRuleId(null)
    }
  }

  const handleDeleteRule = async (rule) => {
    if (!isOwner || !board?._id || !rule?._id || deletingRuleId) return
    const result = await confirm(
      tr(`Bạn có chắc muốn xóa quy tắc "${rule.name}"?`, `Are you sure you want to delete rule "${rule.name}"?`),
      tr('Xóa quy tắc', 'Delete rule')
    )
    if (!result.isConfirmed) return

    setDeletingRuleId(rule._id)
    try {
      await deleteBoardAutomationApi(board._id, rule._id)
      setRules(prev => prev.filter(item => item._id !== rule._id))
      toast.success(tr('Đã xóa quy tắc tự động.', 'Automation rule deleted.'))
      window.dispatchEvent(new CustomEvent('qllo:automations-updated', { detail: board._id }))
    } catch {
      // Lỗi đã được axios interceptor hiển thị
    } finally {
      setDeletingRuleId(null)
    }
  }

  const activeCount = useMemo(() => rules.filter(r => r?.isActive).length, [rules])
  const totalRuns = useMemo(() => rules.reduce((sum, r) => sum + (Number(r?.runCount) || 0), 0), [rules])

  const selectSx = {
    backgroundColor: 'obsidian.soft',
    color: 'text.primary',
    borderRadius: '12px',
    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.border' },
    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.borderStrong' },
    '& .MuiSvgIcon-root': { color: 'text.secondary' }
  }

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      maxWidth={false}
      PaperProps={{
        sx: {
          backgroundColor: 'obsidian.card',
          color: 'text.primary',
          borderRadius: '24px',
          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
          boxShadow: (theme) => theme.palette.obsidian.shadowModal,
          width: '1200px',
          maxWidth: '95vw',
          height: '750px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }
      }}
    >
      {/* Header */}
      <Box sx={{
        px: 3,
        py: 2.25,
        borderBottom: (theme) => `1px solid ${theme.palette.obsidian.border}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 2,
        backgroundColor: 'obsidian.bar'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
          <FlashOnIcon sx={{ color: 'text.primary', fontSize: '28px', flexShrink: 0 }} />
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
              <Typography sx={{ fontWeight: 600, fontSize: '20px', color: 'text.primary', lineHeight: 1.2 }}>
                {tr('Tự động hóa', 'Automation')}
              </Typography>
              {!isOwner && (
                <Chip
                  icon={<LockOutlinedIcon sx={{ fontSize: '14px !important' }} />}
                  label={tr('Chỉ chủ board mới chỉnh sửa', 'Only board owners can edit')}
                  size="small"
                  sx={{
                    height: 24,
                    fontSize: '12px',
                    backgroundColor: 'obsidian.chip',
                    color: 'text.secondary',
                    border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                    '& .MuiChip-icon': { color: 'text.secondary' }
                  }}
                />
              )}
            </Box>
            <Typography sx={{ color: 'text.secondary', fontSize: '13.5px', mt: 0.4 }}>
              {board?.title
                ? tr(`Tự động hóa quy trình làm việc cho bảng "${board.title}".`, `Automate workflows for board "${board.title}".`)
                : tr('Tự động hóa quy trình làm việc cho bảng hiện tại.', 'Automate workflows for the current board.')}
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}>
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Body */}
      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left Sidebar */}
        <Box sx={{
          width: '210px',
          flexShrink: 0,
          borderRight: (theme) => `1px solid ${theme.palette.obsidian.border}`,
          p: 2,
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          overflowY: 'auto'
        }}>
          <SidebarItem
            icon={<FormatListBulletedIcon fontSize="small" />}
            label={tr('Quy tắc', 'Rules')}
            badge={rules.length}
            active={true}
            onClick={() => {}}
          />

          <Box sx={{ my: 2, borderBottom: (theme) => `1px solid ${theme.palette.obsidian.border}` }} />

          <Box sx={{
            p: 2,
            backgroundColor: 'obsidian.soft',
            borderRadius: '14px',
            border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 1.25
          }}>
            <Typography sx={{ fontWeight: 600, fontSize: '13px', color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1 }}>
              <AutoAwesomeOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} /> {tr('Tổng quan', 'Overview')}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography sx={{ fontSize: '12px', color: 'text.secondary' }}>{tr('Đang hoạt động', 'Active')}</Typography>
              <Typography sx={{ fontSize: '12px', fontWeight: 600, color: 'text.primary' }}>{activeCount}/{rules.length}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography sx={{ fontSize: '12px', color: 'text.secondary' }}>{tr('Tổng lượt chạy', 'Total runs')}</Typography>
              <Typography sx={{ fontSize: '12px', fontWeight: 600, color: 'text.primary' }}>{totalRuns}</Typography>
            </Box>
            <Box sx={{ pt: 1, borderTop: (theme) => `1px solid ${theme.palette.obsidian.border}` }}>
              <Typography sx={{ fontSize: '11.5px', color: 'text.secondary', lineHeight: 1.4 }}>
                {isOwner
                  ? tr('Bạn là chủ board và có toàn quyền quản lý quy tắc.', 'You are a board owner and have full permission to manage rules.')
                  : tr('Chỉ chủ board mới có quyền tạo, bật/tắt hoặc xóa quy tắc.', 'Only board owners can create, toggle, or delete rules.')}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Main 3-Pane Content */}
        <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden', flexDirection: { xs: 'column', lg: 'row' } }}>
          {/* Pane 1: Danh sách quy tắc */}
          <Box sx={{
            flex: 1.15,
            minWidth: 0,
            borderRight: (theme) => ({ lg: `1px solid ${theme.palette.obsidian.border}` }),
            p: 2.5,
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 2 }}>
              <Typography sx={{ fontWeight: 600, fontSize: '16px', color: 'text.primary' }}>
                {tr(`Quy tắc (${filteredRules.length})`, `Rules (${filteredRules.length})`)}
              </Typography>
              <Button
                onClick={() => {
                  resetForm('MOVE_TO_COLUMN')
                  ruleNameInputRef.current?.focus()
                }}
                disabled={!isOwner}
                variant="contained"
                size="small"
                startIcon={<AddIcon />}
                sx={{ px: 2 }}
              >
                {tr('Tạo quy tắc', 'Create rule')}
              </Button>
            </Box>

            <Box sx={{ display: 'flex', gap: 1, mb: 2.5 }}>
              <TextField
                fullWidth
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tr('Tìm quy tắc...', 'Search rules...')}
                variant="outlined"
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': { backgroundColor: 'obsidian.soft', color: 'text.primary', borderRadius: '12px' },
                  '& .MuiInputBase-input::placeholder': { color: 'text.disabled', opacity: 1, fontSize: '13px' }
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: 'text.secondary', fontSize: '18px' }} />
                    </InputAdornment>
                  )
                }}
              />
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                size="small"
                sx={{
                  width: '145px',
                  flexShrink: 0,
                  ...selectSx
                }}
              >
                <MenuItem value="all">{tr('Tất cả trạng thái', 'All statuses')}</MenuItem>
                <MenuItem value="active">{tr('Đang bật', 'Enabled')}</MenuItem>
                <MenuItem value="inactive">{tr('Đã tắt', 'Disabled')}</MenuItem>
              </Select>
            </Box>

            {loading ? (
              <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', py: 6, flexDirection: 'column', gap: 1.5 }}>
                <CircularProgress size={28} sx={{ color: 'text.secondary' }} />
                <Typography sx={{ fontSize: '13px', color: 'text.secondary' }}>{tr('Đang tải danh sách quy tắc...', 'Loading rules...')}</Typography>
              </Box>
            ) : filteredRules.length === 0 ? (
              <Box sx={{
                p: 3,
                borderRadius: '14px',
                backgroundColor: 'obsidian.soft',
                border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                textAlign: 'center'
              }}>
                <Typography sx={{ fontWeight: 600, fontSize: '14px', color: 'text.primary', mb: 0.5 }}>
                  {rules.length === 0 ? tr('Chưa có quy tắc tự động nào', 'No automation rules yet') : tr('Không tìm thấy quy tắc phù hợp', 'No matching rules found')}
                </Typography>
                <Typography sx={{ fontSize: '12.5px', color: 'text.secondary' }}>
                  {rules.length === 0
                    ? (isOwner
                      ? tr('Hãy tạo quy tắc mới hoặc chọn nhanh từ mục Mẫu nhanh.', 'Create a new rule or pick one from Quick templates.')
                      : tr('Chủ board chưa thiết lập quy tắc nào cho bảng này.', 'The board owner has not set up any rules for this board yet.'))
                    : tr('Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái.', 'Try changing your search keyword or status filter.')}
                </Typography>
              </Box>
            ) : (
              filteredRules.map(rule => (
                <RuleCard
                  key={rule._id}
                  rule={rule}
                  columnMap={columnMap}
                  isOwner={isOwner}
                  isToggling={togglingRuleId === rule._id}
                  isDeleting={deletingRuleId === rule._id}
                  onToggle={handleToggleRule}
                  onDelete={handleDeleteRule}
                  tr={tr}
                />
              ))
            )}
          </Box>

          {/* Pane 2: Biểu mẫu tạo quy tắc */}
          <Box
            component="form"
            onSubmit={handleCreateRule}
            sx={{
              flex: 1.1,
              minWidth: 0,
              borderRight: (theme) => ({ lg: `1px solid ${theme.palette.obsidian.border}` }),
              p: 2.5,
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: 'obsidian.soft',
              overflowY: 'auto'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <FlashOnIcon sx={{ color: 'text.secondary' }} />
              <Typography sx={{ fontWeight: 600, fontSize: '16px', flex: 1, color: 'text.primary' }}>
                {tr('Tạo quy tắc tự động', 'Create automation rule')}
              </Typography>
            </Box>

            {!isOwner && (
              <Box sx={{
                backgroundColor: 'obsidian.card',
                border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                borderRadius: '12px',
                p: 1.5,
                mb: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 1
              }}>
                <LockOutlinedIcon sx={{ fontSize: '16px', color: 'text.secondary' }} />
                <Typography sx={{ fontSize: '12.5px', color: 'text.secondary' }}>
                  {tr('Chỉ chủ board mới chỉnh sửa hoặc tạo mới quy tắc tự động.', 'Only board owners can edit or create automation rules.')}
                </Typography>
              </Box>
            )}

            <Box sx={{ backgroundColor: 'obsidian.card', p: 2, borderRadius: '14px', border: (theme) => `1px solid ${theme.palette.obsidian.border}`, mb: 2 }}>
              <Typography sx={{ fontSize: '13px', fontWeight: 500, color: 'text.secondary', mb: 1 }}>{tr('Tên quy tắc', 'Rule name')}</Typography>
              <TextField
                fullWidth
                inputRef={ruleNameInputRef}
                disabled={!isOwner || submitting}
                value={ruleName}
                onChange={(e) => {
                  setRuleName(e.target.value.slice(0, MAX_RULE_NAME_LENGTH))
                  setIsCustomName(true)
                }}
                placeholder={tr('Nhập tên quy tắc...', 'Enter rule name...')}
                variant="outlined"
                size="small"
                sx={{ '& .MuiOutlinedInput-root': { backgroundColor: 'obsidian.soft', color: 'text.primary', borderRadius: '12px' } }}
              />
              <Typography sx={{ fontSize: '11px', color: 'text.disabled', textAlign: 'right', mt: 0.5 }}>
                {ruleName.length}/{MAX_RULE_NAME_LENGTH}
              </Typography>
            </Box>

            {/* Trigger: Khi */}
            <Box sx={{ backgroundColor: 'obsidian.card', p: 2, borderRadius: '14px', border: (theme) => `1px solid ${theme.palette.obsidian.border}`, mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 1.5 }}>
                <FlashOnIcon sx={{ color: 'success.main' }} />
                <Box>
                  <Typography sx={{ fontWeight: 600, fontSize: '14px', color: 'text.primary' }}>{tr('Khi', 'When')}</Typography>
                  <Typography sx={{ fontSize: '12px', color: 'text.secondary' }}>{tr('Chọn sự kiện kích hoạt tự động hóa.', 'Choose an event to trigger the automation.')}</Typography>
                </Box>
              </Box>
              <Select
                value={triggerType}
                disabled={!isOwner || submitting}
                onChange={(e) => handleTriggerChange(e.target.value)}
                size="small"
                fullWidth
                sx={selectSx}
              >
                <MenuItem value="MOVE_TO_COLUMN">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <DriveFileMoveOutlinedIcon fontSize="small" /> {tr('Thẻ được chuyển vào cột', 'Card is moved to column')}
                  </Box>
                </MenuItem>
                <MenuItem value="CHECKLIST_COMPLETED">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TaskAltIcon fontSize="small" /> {tr('Checklist hoàn tất', 'Checklist is completed')}
                  </Box>
                </MenuItem>
                <MenuItem value="DUE_DATE_OVERDUE">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CalendarMonthIcon fontSize="small" /> {tr('Thẻ quá ngày hết hạn', 'Card is past due date')}
                  </Box>
                </MenuItem>
              </Select>

              {triggerType === 'MOVE_TO_COLUMN' && (
                <Box sx={{ mt: 2 }}>
                  <Typography sx={{ fontSize: '12px', color: 'text.secondary', mb: 0.5 }}>
                    {tr('Chọn cột kích hoạt', 'Select trigger column')}
                  </Typography>
                  <Select
                    value={columns.some(c => c._id?.toString() === triggerColumnId) ? triggerColumnId : ''}
                    disabled={!isOwner || submitting || columns.length === 0}
                    onChange={(e) => handleColumnChange('trigger', e.target.value)}
                    displayEmpty
                    size="small"
                    fullWidth
                    sx={selectSx}
                  >
                    <MenuItem value="" disabled>
                      {columns.length === 0 ? tr('Board chưa có cột nào', 'No columns on this board') : tr('Chọn cột...', 'Select column...')}
                    </MenuItem>
                    {columns.map(col => (
                      <MenuItem key={col._id} value={col._id.toString()}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <DashboardIcon fontSize="small" sx={{ color: 'text.secondary' }} /> {col.title}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </Box>
              )}
            </Box>

            {/* Action: Thì */}
            <Box sx={{ backgroundColor: 'obsidian.card', p: 2, borderRadius: '14px', border: (theme) => `1px solid ${theme.palette.obsidian.border}`, mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 1.5 }}>
                <ArrowForwardIcon sx={{ color: 'text.primary' }} />
                <Box>
                  <Typography sx={{ fontWeight: 600, fontSize: '14px', color: 'text.primary' }}>{tr('Thì', 'Then')}</Typography>
                  <Typography sx={{ fontSize: '12px', color: 'text.secondary' }}>{tr('Hành động sẽ được thực hiện tự động.', 'Action to be performed automatically.')}</Typography>
                </Box>
              </Box>
              <Select
                value={actionType}
                disabled={!isOwner || submitting}
                onChange={(e) => handleActionChange(e.target.value)}
                size="small"
                fullWidth
                sx={selectSx}
              >
                <MenuItem value="MARK_COMPLETE">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CheckCircleOutlineIcon fontSize="small" /> {tr('Đánh dấu thẻ hoàn thành', 'Mark card as complete')}
                  </Box>
                </MenuItem>
                <MenuItem value="MOVE_TO_COLUMN">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <DashboardIcon fontSize="small" /> {tr('Chuyển thẻ sang cột', 'Move card to column')}
                  </Box>
                </MenuItem>
                <MenuItem value="NOTIFY">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <NotificationsNoneIcon fontSize="small" /> {tr('Gửi thông báo cho thành viên thẻ', 'Notify card members')}
                  </Box>
                </MenuItem>
              </Select>

              {actionType === 'MOVE_TO_COLUMN' && (
                <Box sx={{ mt: 2 }}>
                  <Typography sx={{ fontSize: '12px', color: 'text.secondary', mb: 0.5 }}>
                    {tr('Chọn cột đích', 'Select target column')}
                  </Typography>
                  <Select
                    value={columns.some(c => c._id?.toString() === targetColumnId) ? targetColumnId : ''}
                    disabled={!isOwner || submitting || columns.length === 0}
                    onChange={(e) => handleColumnChange('target', e.target.value)}
                    displayEmpty
                    size="small"
                    fullWidth
                    sx={selectSx}
                  >
                    <MenuItem value="" disabled>
                      {columns.length === 0 ? tr('Board chưa có cột nào', 'No columns on this board') : tr('Chọn cột...', 'Select column...')}
                    </MenuItem>
                    {columns.map(col => (
                      <MenuItem key={col._id} value={col._id.toString()}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <DashboardIcon fontSize="small" sx={{ color: 'text.secondary' }} /> {col.title}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </Box>
              )}

              {actionType === 'NOTIFY' && (
                <Typography sx={{ fontSize: '12px', color: 'text.secondary', mt: 1.5, lineHeight: 1.4 }}>
                  {tr('Hệ thống sẽ gửi thông báo nhắc nhở đến tất cả thành viên được gán trên thẻ khi quá hạn.', 'The system will send a reminder notification to all members assigned to the card when overdue.')}
                </Typography>
              )}
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 'auto', pt: 2, borderTop: (theme) => `1px solid ${theme.palette.obsidian.border}` }}>
              <Button
                type="button"
                variant="outlined"
                disabled={!isOwner || submitting}
                onClick={() => resetForm('MOVE_TO_COLUMN')}
              >
                {tr('Đặt lại', 'Reset')}
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={!isOwner || submitting}
              >
                {submitting ? tr('Đang tạo...', 'Creating...') : tr('Tạo quy tắc', 'Create rule')}
              </Button>
            </Box>
          </Box>

          {/* Pane 3: Mẫu nhanh */}
          <Box sx={{ width: { xs: '100%', lg: '290px' }, flexShrink: 0, p: 2.5, overflowY: 'auto' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography sx={{ fontWeight: 600, fontSize: '15px', color: 'text.primary' }}>{tr('Mẫu nhanh', 'Quick templates')}</Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: '12px' }}>{tr('1 chạm điền sẵn', '1-tap prefill')}</Typography>
            </Box>

            {quickTemplates.map(template => (
              <TemplateCard
                key={template.id}
                template={template}
                disabled={!isOwner || submitting}
                onUseTemplate={handleUseTemplate}
                tr={tr}
              />
            ))}

            <Box sx={{ mt: 3, p: 2, border: (theme) => `1px solid ${theme.palette.obsidian.border}`, borderRadius: '14px', backgroundColor: 'obsidian.soft' }}>
              <Typography sx={{ fontWeight: 600, fontSize: '13.5px', mb: 1.25, color: 'text.primary', display: 'flex', alignItems: 'center', gap: 1 }}>
                <LightbulbOutlinedIcon sx={{ color: 'warning.main', fontSize: '20px' }} /> {tr('Gợi ý sử dụng', 'Usage tip')}
              </Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: '12px', lineHeight: 1.5 }}>
                {tr('Chọn một mẫu nhanh để tự động điền cấu hình vào biểu mẫu, sau đó chọn cột phù hợp và nhấn Tạo quy tắc.', 'Select a quick template to prefill the form, then choose the appropriate column and click Create rule.')}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Dialog>
  )
}

export default BoardBarAutomationPopover
