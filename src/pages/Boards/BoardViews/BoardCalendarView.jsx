import { useEffect, useMemo, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import Collapse from '@mui/material/Collapse'
import { useTheme } from '@mui/material/styles'
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import ViewSidebarOutlinedIcon from '@mui/icons-material/ViewSidebarOutlined'
import DragIndicatorOutlinedIcon from '@mui/icons-material/DragIndicatorOutlined'
import EventBusyOutlinedIcon from '@mui/icons-material/EventBusyOutlined'
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined'
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined'
import { useLanguage } from '~/i18n'
import { appToast as toast } from '~/utils/toast'
import { updateCardDetaislApi } from '~/apis'
import { updateCardInCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'
import { fetchCardDetailsAPI, updateCurrentActiveCard } from '~/redux/activeCard/activeCardSlice'
import { selectCurrentUser } from '~/redux/user/userSlice'

const START_HOUR = 7
const END_HOUR = 22
const HOUR_HEIGHT = 60
const TOTAL_GRID_HEIGHT = (END_HOUR - START_HOUR) * HOUR_HEIGHT
const MIN_BLOCK_HEIGHT = 46
const DEFAULT_DURATION_HOURS = 1.5
const TODAY_ACCENT = '#D62828'

// Bảng 7 màu pastel đặc trưng bám sát giao diện lịch mẫu (bôi full, không dải viền trái)
const PASTEL_LIGHT = [
  { bg: '#FBD5BC', border: '#F2B893', accent: '#9A4414', timeColor: '#7C350C' }, // Cam đào
  { bg: '#BFECC9', border: '#92D9A2', accent: '#175A2D', timeColor: '#114421' }, // Xanh bạc hà
  { bg: '#E3C9FA', border: '#C9A2EE', accent: '#4F227E', timeColor: '#3D1862' }, // Tím lavender
  { bg: '#F8C6CE', border: '#EE9EAA', accent: '#80202F', timeColor: '#661724' }, // Hồng dâu
  { bg: '#C1D1FE', border: '#98B2FA', accent: '#1E3A8F', timeColor: '#162C6E' }, // Xanh baby
  { bg: '#B8E8E8', border: '#8CD4D4', accent: '#115252', timeColor: '#0C3D3D' }, // Xanh aqua
  { bg: '#FADFA9', border: '#F0C778', accent: '#75490F', timeColor: '#5B3709' } // Vàng kem bơ
]

const PASTEL_DARK = [
  { bg: 'rgba(251, 146, 60, 0.24)', border: 'rgba(251, 146, 60, 0.42)', accent: '#FDBA74', timeColor: '#FED7AA' },
  { bg: 'rgba(52, 211, 153, 0.22)', border: 'rgba(52, 211, 153, 0.40)', accent: '#6EE7B7', timeColor: '#A7F3D0' },
  { bg: 'rgba(192, 132, 252, 0.24)', border: 'rgba(192, 132, 252, 0.42)', accent: '#D8B4FE', timeColor: '#E9D5FF' },
  { bg: 'rgba(251, 113, 133, 0.24)', border: 'rgba(251, 113, 133, 0.42)', accent: '#FDA4AF', timeColor: '#FECDD3' },
  { bg: 'rgba(96, 165, 250, 0.24)', border: 'rgba(96, 165, 250, 0.42)', accent: '#93C5FD', timeColor: '#BFDBFE' },
  { bg: 'rgba(34, 211, 238, 0.22)', border: 'rgba(34, 211, 238, 0.40)', accent: '#67E8F9', timeColor: '#A5F3FC' },
  { bg: 'rgba(250, 204, 21, 0.20)', border: 'rgba(250, 204, 21, 0.38)', accent: '#FDE047', timeColor: '#FEF08A' }
]

const hashIndex = (str, len) => {
  const s = String(str || '')
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) >>> 0
  }
  return h % len
}

const PRIORITY_COLORS = {
  P0: 'error.main',
  P1: 'warning.main',
  P2: 'info.main',
  P3: 'text.disabled'
}

const WEEKDAYS_SHORT_VI = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
const WEEKDAYS_SHORT_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const WEEKDAYS_FULL_VI = ['THỨ 2', 'THỨ 3', 'THỨ 4', 'THỨ 5', 'THỨ 6', 'THỨ 7', 'CN']
const WEEKDAYS_FULL_EN = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
const HOURS = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i)

const toValidTimestamp = (val) => {
  if (val === null || val === undefined || val === '') return null
  const ms = typeof val === 'number' ? val : new Date(val).getTime()
  return Number.isFinite(ms) && ms > 0 ? ms : null
}

const toLocalDayKey = (dateInput) => {
  const d = new Date(dateInput)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const getWeekDays = (anchorDate) => {
  const base = new Date(anchorDate.getFullYear(), anchorDate.getMonth(), anchorDate.getDate())
  const weekdayIdx = (base.getDay() + 6) % 7
  const monday = new Date(base)
  monday.setDate(base.getDate() - weekdayIdx)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d
  })
}

const buildCalendarDays = (monthDate) => {
  const year = monthDate.getFullYear()
  const month = monthDate.getMonth()
  const firstOfMonth = new Date(year, month, 1)
  const lastOfMonth = new Date(year, month + 1, 0)

  const startWeekday = (firstOfMonth.getDay() + 6) % 7
  const gridStart = new Date(year, month, 1 - startWeekday)

  const endWeekday = (lastOfMonth.getDay() + 6) % 7
  const gridEnd = new Date(year, month, lastOfMonth.getDate() + (6 - endWeekday))

  const days = []
  const cursor = new Date(gridStart)
  while (cursor <= gridEnd) {
    days.push(new Date(cursor))
    cursor.setDate(cursor.getDate() + 1)
  }
  return days
}

const getPriorityKey = (priority) => {
  if (!priority) return null
  const key = String(priority).trim().toUpperCase()
  return PRIORITY_COLORS[key] ? key : null
}

const isMyCard = (card, userId) => {
  if (!userId) return false
  const uid = String(userId)
  if (Array.isArray(card.memberIds) && card.memberIds.some((id) => String(id) === uid)) return true
  if (Array.isArray(card.members) && card.members.some((m) => String(m?._id || m) === uid)) return true
  return false
}

const formatHours = (val) => {
  const num = Number(val)
  if (!Number.isFinite(num) || num <= 0) return '0'
  return Number.isInteger(num) ? String(num) : String(Number(num.toFixed(1)))
}

const formatTimeMinutes = (totalMinutes) => {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMinutes)))
  const hh = String(Math.floor(clamped / 60)).padStart(2, '0')
  const mm = String(clamped % 60).padStart(2, '0')
  return `${hh}:${mm}`
}

const getWeekBlockTone = (card, isDark) => {
  if (card.isComplete) {
    return isDark
      ? {
        bg: 'rgba(52, 211, 153, 0.18)',
        border: 'rgba(110, 231, 183, 0.36)',
        accent: '#6EB594',
        timeColor: '#A7F3D0'
      }
      : {
        bg: '#C7EED1',
        border: '#9ADBA9',
        accent: '#1D5E36',
        timeColor: '#154B2A'
      }
  }

  // Gán màu pastel dịu mắt cố định theo nhóm bảng/cột (giống hệt bố cục ảnh mẫu)
  const palette = isDark ? PASTEL_DARK : PASTEL_LIGHT
  const groupKey = card.columnTitle || card.boardTitle || card.columnId || card.boardId || card._id
  return palette[hashIndex(groupKey, palette.length)]
}

const layoutDayEvents = (dayCards) => {
  if (!dayCards || dayCards.length === 0) return []

  const items = dayCards.map((card) => {
    const dueMs = toValidTimestamp(card.dueDate)
    const dueObj = new Date(dueMs)
    const actualStartMinutes = dueObj.getHours() * 60 + dueObj.getMinutes()
    const clampedStartMinutes = Math.max(
      START_HOUR * 60,
      Math.min(END_HOUR * 60 - 30, actualStartMinutes)
    )
    const rawHours = Number(card.estimatedHours)
    const durationHours = Number.isFinite(rawHours) && rawHours > 0
      ? rawHours
      : DEFAULT_DURATION_HOURS
    const heightPx = Math.max(MIN_BLOCK_HEIGHT, Math.round(durationHours * HOUR_HEIGHT))
    const rawTop = Math.round(((clampedStartMinutes - START_HOUR * 60) * HOUR_HEIGHT) / 60)
    const topPx = Math.max(0, Math.min(TOTAL_GRID_HEIGHT - MIN_BLOCK_HEIGHT, rawTop))

    return {
      card,
      actualStartMinutes,
      clampedStartMinutes,
      durationHours,
      hasEstimate: Number.isFinite(rawHours) && rawHours > 0,
      topPx,
      heightPx,
      endPx: topPx + heightPx,
      lane: 0,
      laneCount: 1
    }
  })

  items.sort((a, b) => (a.topPx - b.topPx) || (b.heightPx - a.heightPx))

  let idx = 0
  while (idx < items.length) {
    const cluster = [items[idx]]
    let clusterEnd = items[idx].endPx
    let nextIdx = idx + 1

    while (nextIdx < items.length && items[nextIdx].topPx < clusterEnd) {
      cluster.push(items[nextIdx])
      clusterEnd = Math.max(clusterEnd, items[nextIdx].endPx)
      nextIdx += 1
    }

    const laneEnds = []
    cluster.forEach((item) => {
      let assignedLane = laneEnds.findIndex((endY) => endY <= item.topPx + 2)
      if (assignedLane === -1) {
        assignedLane = laneEnds.length
        laneEnds.push(item.endPx)
      } else {
        laneEnds[assignedLane] = item.endPx
      }
      item.lane = assignedLane
    })

    const totalLanes = Math.max(1, laneEnds.length)
    cluster.forEach((item) => {
      item.laneCount = totalLanes
    })

    idx = nextIdx
  }

  return items
}

function BoardCalendarView({
  board,
  cardsOverride,
  personalMode = false,
  defaultViewMode = 'month',
  onCardUpdated
}) {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const dispatch = useDispatch()
  const currentUser = useSelector(selectCurrentUser)
  const currentUserId = currentUser?._id

  const [viewMode, setViewMode] = useState(defaultViewMode === 'week' ? 'week' : 'month')
  const [anchorDate, setAnchorDate] = useState(() => new Date())
  const [hideCompleted, setHideCompleted] = useState(false)
  const [onlyMyCards, setOnlyMyCards] = useState(personalMode)
  const [sidebarOpen, setSidebarOpen] = useState(() => !personalMode && defaultViewMode !== 'week')

  const [draggingCardId, setDraggingCardId] = useState(null)
  const [dragOverDayKey, setDragOverDayKey] = useState(null)
  const [weekDropPreview, setWeekDropPreview] = useState(null)
  const [pointerDrag] = useState(null)
  const [nowTs, setNowTs] = useState(() => Date.now())

  const gridBodyRef = useRef(null)
  const pointerSessionRef = useRef(null)
  const rafRef = useRef(null)

  useEffect(() => {
    const timer = setInterval(() => setNowTs(Date.now()), 60000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      if (pointerSessionRef.current?.cleanup) {
        pointerSessionRef.current.cleanup()
      }
    }
  }, [])

  const todayKey = useMemo(() => toLocalDayKey(nowTs), [nowTs])

  const { allCards, cardsById, myCardsCount } = useMemo(() => {
    const list = []
    const idMap = new Map()
    let mineCount = 0

    if (Array.isArray(cardsOverride)) {
      cardsOverride.forEach((card) => {
        if (!card || card.FE_PlaceholderCard) return
        const enriched = {
          ...card,
          _columnTitle: card.columnTitle || card._columnTitle || '',
          columnTitle: card.columnTitle || card._columnTitle || '',
          boardTitle: card.boardTitle || ''
        }
        list.push(enriched)
        idMap.set(card._id, enriched)
        if (personalMode || isMyCard(enriched, currentUserId)) {
          mineCount += 1
        }
      })
    } else {
      const columns = board?.columns || []
      columns.forEach((col) => {
        const cards = col?.cards || []
        cards.forEach((card) => {
          if (!card || card.FE_PlaceholderCard) return
          const enriched = {
            ...card,
            _columnTitle: col.title,
            columnTitle: card.columnTitle || col.title || '',
            boardTitle: card.boardTitle || board?.title || ''
          }
          list.push(enriched)
          idMap.set(card._id, enriched)
          if (isMyCard(enriched, currentUserId)) {
            mineCount += 1
          }
        })
      })
    }

    return {
      allCards: list,
      cardsById: idMap,
      myCardsCount: mineCount
    }
  }, [board, cardsOverride, currentUserId, personalMode])

  const { scheduledMap, unscheduledCards } = useMemo(() => {
    const byDay = new Map()
    const unscheduled = []

    allCards.forEach((card) => {
      if (hideCompleted && card.isComplete) return
      if (!personalMode && onlyMyCards && !isMyCard(card, currentUserId)) return

      const dueMs = toValidTimestamp(card.dueDate)
      if (dueMs) {
        const dayKey = toLocalDayKey(dueMs)
        if (!byDay.has(dayKey)) byDay.set(dayKey, [])
        byDay.get(dayKey).push(card)
      } else {
        unscheduled.push(card)
      }
    })

    return {
      scheduledMap: byDay,
      unscheduledCards: unscheduled
    }
  }, [allCards, hideCompleted, onlyMyCards, personalMode, currentUserId])

  const currentMonthDate = useMemo(
    () => new Date(anchorDate.getFullYear(), anchorDate.getMonth(), 1),
    [anchorDate]
  )
  const calendarDays = useMemo(() => buildCalendarDays(currentMonthDate), [currentMonthDate])
  const weekDays = useMemo(() => getWeekDays(anchorDate), [anchorDate])
  const weekCount = Math.max(1, calendarDays.length / 7)

  const weekdaysShort = lang === 'en' ? WEEKDAYS_SHORT_EN : WEEKDAYS_SHORT_VI
  const weekdaysFull = lang === 'en' ? WEEKDAYS_FULL_EN : WEEKDAYS_FULL_VI

  const headerDateLabel = useMemo(() => {
    if (viewMode === 'week') {
      const start = weekDays[0]
      const end = weekDays[6]
      const dd1 = String(start.getDate()).padStart(2, '0')
      const mm1 = String(start.getMonth() + 1).padStart(2, '0')
      const dd2 = String(end.getDate()).padStart(2, '0')
      const mm2 = String(end.getMonth() + 1).padStart(2, '0')
      const sep = lang === 'en' ? 'to' : 'đến'
      if (start.getFullYear() !== end.getFullYear()) {
        return `${dd1}/${mm1}/${start.getFullYear()} ${sep} ${dd2}/${mm2}/${end.getFullYear()}`
      }
      return `${dd1}/${mm1} ${sep} ${dd2}/${mm2}/${end.getFullYear()}`
    }

    if (lang === 'en') {
      return currentMonthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    }
    return `Tháng ${currentMonthDate.getMonth() + 1}, ${currentMonthDate.getFullYear()}`
  }, [viewMode, weekDays, currentMonthDate, lang])

  const weekDayLayouts = useMemo(() => {
    return weekDays.map((dayDate) => {
      const dayKey = toLocalDayKey(dayDate)
      const dayCards = scheduledMap.get(dayKey) || []
      const layouts = layoutDayEvents(dayCards)
      const totalHours = dayCards.reduce((sum, c) => {
        const hrs = Number(c.estimatedHours)
        return sum + (Number.isFinite(hrs) && hrs > 0 ? hrs : 0)
      }, 0)
      return {
        dayDate,
        dayKey,
        dayCards,
        layouts,
        totalHours
      }
    })
  }, [weekDays, scheduledMap])

  const rangeStats = useMemo(() => {
    let cardsInRange = []
    if (viewMode === 'week') {
      weekDayLayouts.forEach((col) => {
        cardsInRange = cardsInRange.concat(col.dayCards)
      })
    } else {
      const targetMonth = currentMonthDate.getMonth()
      const targetYear = currentMonthDate.getFullYear()
      scheduledMap.forEach((dayList) => {
        dayList.forEach((card) => {
          const dueMs = toValidTimestamp(card.dueDate)
          if (!dueMs) return
          const d = new Date(dueMs)
          if (d.getMonth() === targetMonth && d.getFullYear() === targetYear) {
            cardsInRange.push(card)
          }
        })
      })
    }

    let completed = 0
    let overdue = 0
    let p0Count = 0
    let noEstimate = 0
    let totalHours = 0

    cardsInRange.forEach((card) => {
      const dueMs = toValidTimestamp(card.dueDate)
      if (card.isComplete) {
        completed += 1
      } else if (dueMs && dueMs < nowTs) {
        overdue += 1
      }
      if (getPriorityKey(card.priority) === 'P0') {
        p0Count += 1
      }
      const hrs = Number(card.estimatedHours)
      if (Number.isFinite(hrs) && hrs > 0) {
        totalHours += hrs
      } else {
        noEstimate += 1
      }
    })

    return {
      totalCards: cardsInRange.length,
      totalHours,
      completed,
      overdue,
      p0Count,
      noEstimate
    }
  }, [viewMode, weekDayLayouts, scheduledMap, currentMonthDate, nowTs])

  const nowIndicatorTop = useMemo(() => {
    const now = new Date(nowTs)
    const mins = now.getHours() * 60 + now.getMinutes()
    if (mins < START_HOUR * 60 || mins > END_HOUR * 60) return null
    return ((mins - START_HOUR * 60) * HOUR_HEIGHT) / 60
  }, [nowTs])

  const handlePrev = () => {
    setAnchorDate((prev) => {
      if (viewMode === 'week') {
        const d = new Date(prev)
        d.setDate(d.getDate() - 7)
        return d
      }
      return new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    })
  }

  const handleNext = () => {
    setAnchorDate((prev) => {
      if (viewMode === 'week') {
        const d = new Date(prev)
        d.setDate(d.getDate() + 7)
        return d
      }
      return new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    })
  }

  const handleToday = () => {
    setAnchorDate(new Date())
  }

  const handleOpenCard = (card) => {
    dispatch(updateCurrentActiveCard(card))
    dispatch(fetchCardDetailsAPI(card._id))
  }

  const persistCardPatch = async (card, patch, successMsg, errorMsg) => {
    const prevSnapshot = { ...card }
    const optimisticCard = { ...card, ...patch }

    onCardUpdated?.(optimisticCard)
    if (!personalMode) {
      dispatch(updateCardInCurrentActiveBoard(optimisticCard))
    }

    try {
      const updated = await updateCardDetaislApi(card._id, patch)
      const merged = {
        ...optimisticCard,
        ...(updated || {}),
        boardTitle: updated?.boardTitle ?? card.boardTitle,
        columnTitle: updated?.columnTitle ?? card.columnTitle,
        _columnTitle: card._columnTitle
      }
      onCardUpdated?.(merged)
      if (!personalMode) {
        dispatch(updateCardInCurrentActiveBoard(merged))
      }
      toast.success(successMsg)
    } catch {
      onCardUpdated?.(prevSnapshot)
      if (!personalMode) {
        dispatch(updateCardInCurrentActiveBoard(prevSnapshot))
      }
      toast.error(errorMsg)
    }
  }

  // Native HTML5 Drag (Unscheduled sidebar + Month view)
  const handleDragStart = (e, card) => {
    setDraggingCardId(card._id)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', card._id)
  }

  const handleDragEnd = () => {
    setDraggingCardId(null)
    setDragOverDayKey(null)
    setWeekDropPreview(null)
  }

  const handleDayDragOver = (e, dayKey) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    if (dragOverDayKey !== dayKey) {
      setDragOverDayKey(dayKey)
    }
  }

  const handleDayDragLeave = (e, dayKey) => {
    if (!e.currentTarget.contains(e.relatedTarget) && dragOverDayKey === dayKey) {
      setDragOverDayKey(null)
    }
  }

  const handleDayDrop = async (e, targetDate) => {
    e.preventDefault()
    const targetDayKey = toLocalDayKey(targetDate)
    const droppedCardId = draggingCardId || e.dataTransfer.getData('text/plain')
    setDraggingCardId(null)
    setDragOverDayKey(null)

    if (!droppedCardId) return
    const card = cardsById.get(droppedCardId)
    if (!card) return

    const prevDueMs = toValidTimestamp(card.dueDate)
    if (prevDueMs && toLocalDayKey(prevDueMs) === targetDayKey) return

    const nextDate = new Date(targetDate)
    if (prevDueMs) {
      const prevDate = new Date(prevDueMs)
      nextDate.setHours(
        prevDate.getHours(),
        prevDate.getMinutes(),
        prevDate.getSeconds(),
        prevDate.getMilliseconds()
      )
    } else {
      nextDate.setHours(17, 0, 0, 0)
    }

    const nextDueDate = nextDate.getTime()
    const patch = { dueDate: nextDueDate }
    const prevStartMs = toValidTimestamp(card.startDate)
    if (prevStartMs && prevDueMs) {
      const shiftedStart = prevStartMs + (nextDueDate - prevDueMs)
      patch.startDate = shiftedStart <= nextDueDate ? shiftedStart : nextDueDate
    } else if (prevStartMs && prevStartMs > nextDueDate) {
      patch.startDate = nextDueDate
    }

    await persistCardPatch(
      card,
      patch,
      tr('Đã cập nhật ngày hết hạn!', 'Due date updated!'),
      tr('Cập nhật ngày hết hạn thất bại!', 'Failed to update due date!')
    )
  }

  const computeWeekDropMinutes = (e, colElement) => {
    const rect = colElement.getBoundingClientRect()
    const relY = Math.max(0, Math.min(rect.height - 30, e.clientY - rect.top))
    const rawMins = START_HOUR * 60 + (relY / HOUR_HEIGHT) * 60
    const snapped = Math.round(rawMins / 30) * 30
    return Math.max(START_HOUR * 60, Math.min(END_HOUR * 60 - 30, snapped))
  }

  const handleWeekColDragOver = (e, dayIdx) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    const startMinutes = computeWeekDropMinutes(e, e.currentTarget)
    setWeekDropPreview((prev) => {
      if (prev && prev.dayIdx === dayIdx && prev.startMinutes === startMinutes) return prev
      return { dayIdx, startMinutes }
    })
  }

  const handleWeekColDragLeave = (e, dayIdx) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setWeekDropPreview((prev) => (prev?.dayIdx === dayIdx ? null : prev))
    }
  }

  const handleWeekColDrop = async (e, dayIdx, dayDate) => {
    e.preventDefault()
    const droppedCardId = draggingCardId || e.dataTransfer.getData('text/plain')
    const dropMinutes = computeWeekDropMinutes(e, e.currentTarget)
    setDraggingCardId(null)
    setWeekDropPreview(null)

    if (!droppedCardId) return
    const card = cardsById.get(droppedCardId)
    if (!card) return

    const nextDate = new Date(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate())
    nextDate.setHours(Math.floor(dropMinutes / 60), dropMinutes % 60, 0, 0)
    const nextDueDate = nextDate.getTime()

    const prevDueMs = toValidTimestamp(card.dueDate)
    const prevStartMs = toValidTimestamp(card.startDate)
    const patch = { dueDate: nextDueDate }
    if (prevStartMs && prevDueMs) {
      const shifted = prevStartMs + (nextDueDate - prevDueMs)
      patch.startDate = shifted <= nextDueDate ? shifted : nextDueDate
    } else if (prevStartMs && prevStartMs > nextDueDate) {
      patch.startDate = nextDueDate
    }

    await persistCardPatch(
      card,
      patch,
      tr(`Đã xếp lịch lúc ${formatTimeMinutes(dropMinutes)}`, `Scheduled at ${formatTimeMinutes(dropMinutes)}`),
      tr('Xếp lịch thẻ thất bại!', 'Failed to schedule card!')
    )
  }

  // 120fps Pointer Drag & Resize in Week View (direct GPU DOM transform — ZERO React re-renders while dragging!)
  const startWeekPointerInteraction = (e, mode, item, dayIdx) => {
    if (e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()

    const gridEl = gridBodyRef.current
    const cardEl = e.currentTarget?.closest?.('[data-week-card]') || e.currentTarget
    if (!gridEl || !cardEl) return
    const gridRect = gridEl.getBoundingClientRect()
    const colWidth = gridRect.width / 7
    const startX = e.clientX
    const startY = e.clientY
    const timeEl = cardEl.querySelector('[data-week-time]')
    const durEl = cardEl.querySelector('[data-week-duration]')
    const origHeightPx = Math.max(MIN_BLOCK_HEIGHT, Math.round(item.durationHours * HOUR_HEIGHT))
    const origTopPx = item.topPx
    const origShadow = cardEl.style.boxShadow
    const origZIndex = cardEl.style.zIndex
    const origCursor = cardEl.style.cursor
    const origTransition = cardEl.style.transition
    const origOutline = cardEl.style.outline

    const session = {
      mode,
      card: item.card,
      origDayIdx: dayIdx,
      origStartMinutes: item.clampedStartMinutes,
      origActualStartMinutes: item.actualStartMinutes,
      origDurationHours: item.durationHours,
      currentDayIdx: dayIdx,
      currentStartMinutes: item.clampedStartMinutes,
      currentDurationHours: item.durationHours,
      hasMoved: false,
      cleanup: null
    }

    const applyDirectTransform = () => {
      cardEl.style.transition = 'none'
      cardEl.style.zIndex = '30'
      cardEl.style.boxShadow = isDark
        ? '0 12px 28px rgba(0,0,0,0.55)'
        : '0 12px 28px rgba(20,20,19,0.18)'
      cardEl.style.outline = `1.5px solid ${TODAY_ACCENT}`

      if (session.mode === 'move') {
        const deltaCols = session.currentDayIdx - session.origDayIdx
        const targetTopPx = Math.max(
          0,
          Math.min(
            TOTAL_GRID_HEIGHT - MIN_BLOCK_HEIGHT,
            Math.round(((session.currentStartMinutes - START_HOUR * 60) * HOUR_HEIGHT) / 60)
          )
        )
        const tx = Math.round(deltaCols * colWidth)
        const ty = Math.round(targetTopPx - origTopPx)
        cardEl.style.cursor = 'grabbing'
        cardEl.style.transform = `translate3d(${tx}px, ${ty}px, 0)`
        if (timeEl) {
          timeEl.textContent = formatTimeMinutes(session.currentStartMinutes)
        }
      } else {
        const nextHeight = Math.max(MIN_BLOCK_HEIGHT, Math.round(session.currentDurationHours * HOUR_HEIGHT))
        cardEl.style.height = `${nextHeight}px`
        if (durEl) {
          durEl.textContent = `${formatHours(session.currentDurationHours)}h`
        }
      }
    }

    const handlePointerMove = (moveEvent) => {
      const dx = moveEvent.clientX - startX
      const dy = moveEvent.clientY - startY
      if (!session.hasMoved && Math.hypot(dx, dy) >= 4) {
        session.hasMoved = true
      }
      if (!session.hasMoved) return

      if (session.mode === 'move') {
        const rawCol = Math.floor((moveEvent.clientX - gridRect.left) / colWidth)
        session.currentDayIdx = Math.max(0, Math.min(6, rawCol))

        const rawMins = session.origStartMinutes + (dy / HOUR_HEIGHT) * 60
        const snappedMins = Math.round(rawMins / 15) * 15
        session.currentStartMinutes = Math.max(
          START_HOUR * 60,
          Math.min(END_HOUR * 60 - 15, snappedMins)
        )
      } else {
        const deltaHours = dy / HOUR_HEIGHT
        const snappedHours = Math.round((session.origDurationHours + deltaHours) * 2) / 2
        session.currentDurationHours = Math.max(0.5, Math.min(12, snappedHours))
      }

      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(applyDirectTransform)
    }

    const cleanup = () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerUp)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      cardEl.style.transform = ''
      cardEl.style.height = `${origHeightPx}px`
      cardEl.style.zIndex = origZIndex
      cardEl.style.boxShadow = origShadow
      cardEl.style.cursor = origCursor
      cardEl.style.transition = origTransition
      cardEl.style.outline = origOutline
      if (timeEl) timeEl.textContent = formatTimeMinutes(session.origActualStartMinutes)
      if (durEl) durEl.textContent = `${formatHours(session.origDurationHours)}h`
      pointerSessionRef.current = null
    }

    const handlePointerUp = async () => {
      const finished = { ...session }
      cleanup()

      if (!finished.hasMoved) {
        if (finished.mode === 'move') {
          handleOpenCard(finished.card)
        }
        return
      }

      if (finished.mode === 'move') {
        const targetDay = weekDays[finished.currentDayIdx]
        if (!targetDay) return

        const nextDate = new Date(
          targetDay.getFullYear(),
          targetDay.getMonth(),
          targetDay.getDate(),
          Math.floor(finished.currentStartMinutes / 60),
          finished.currentStartMinutes % 60,
          0,
          0
        )
        const nextDueDate = nextDate.getTime()
        const prevDueMs = toValidTimestamp(finished.card.dueDate)
        if (prevDueMs === nextDueDate) return

        const prevStartMs = toValidTimestamp(finished.card.startDate)
        const patch = { dueDate: nextDueDate }
        if (prevStartMs && prevDueMs) {
          const shifted = prevStartMs + (nextDueDate - prevDueMs)
          patch.startDate = shifted <= nextDueDate ? shifted : nextDueDate
        }

        await persistCardPatch(
          finished.card,
          patch,
          tr(
            `Đã chuyển đến ${formatTimeMinutes(finished.currentStartMinutes)}`,
            `Moved to ${formatTimeMinutes(finished.currentStartMinutes)}`
          ),
          tr('Cập nhật lịch thất bại!', 'Failed to update schedule!')
        )
      } else {
        const nextHours = finished.currentDurationHours
        if (Number(finished.card.estimatedHours) === nextHours) return

        await persistCardPatch(
          finished.card,
          { estimatedHours: nextHours },
          tr(`Đã cập nhật thời lượng: ${formatHours(nextHours)}h`, `Duration updated: ${formatHours(nextHours)}h`),
          tr('Cập nhật thời lượng thất bại!', 'Failed to update duration!')
        )
      }
    }

    session.cleanup = cleanup
    pointerSessionRef.current = session
    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerUp)
  }

  const scrollbarSx = {
    scrollbarWidth: 'thin',
    scrollbarColor: (t) => `${t.palette.obsidian.scrollThumb} ${t.palette.obsidian.scrollTrack}`,
    '&::-webkit-scrollbar': { width: '6px', height: '6px' },
    '&::-webkit-scrollbar-track': {
      bgcolor: 'obsidian.scrollTrack',
      borderRadius: '999px'
    },
    '&::-webkit-scrollbar-thumb': {
      bgcolor: 'obsidian.scrollThumb',
      borderRadius: '999px'
    },
    '&::-webkit-scrollbar-thumb:hover': {
      bgcolor: 'obsidian.scrollThumbHover'
    }
  }

  const renderCardPill = (card, compact = false) => {
    const priorityKey = getPriorityKey(card.priority)
    const isComplete = Boolean(card.isComplete)
    const isBeingDragged = draggingCardId === card._id
    const hasHours = Number(card.estimatedHours) > 0
    const subtitle = card.boardTitle || card._columnTitle || card.columnTitle
    const pillTone = getWeekBlockTone(card, isDark)

    return (
      <Box
        key={card._id}
        draggable
        onDragStart={(e) => handleDragStart(e, card)}
        onDragEnd={handleDragEnd}
        onClick={() => handleOpenCard(card)}
        sx={{
          px: compact ? 1 : 1.25,
          py: compact ? 0.65 : 0.85,
          borderRadius: '10px',
          bgcolor: pillTone.bg,
          border: `1px solid ${pillTone.border}`,
          cursor: 'grab',
          opacity: isBeingDragged ? 0.45 : 1,
          transition: 'border-color 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease',
          userSelect: 'none',
          '&:hover': {
            borderColor: pillTone.accent,
            boxShadow: (t) => t.palette.obsidian.shadowCardHover,
            transform: 'translateY(-1px)'
          },
          '&:active': { cursor: 'grabbing' }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
          {priorityKey && (
            <Tooltip title={`${tr('Ưu tiên', 'Priority')}: ${priorityKey}`} placement="top">
              <Box
                component="span"
                sx={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  bgcolor: PRIORITY_COLORS[priorityKey],
                  flexShrink: 0,
                  mt: '5px'
                }}
              />
            </Tooltip>
          )}
          <Typography
            variant="caption"
            sx={{
              color: isComplete ? 'text.disabled' : 'text.primary',
              fontWeight: 500,
              fontSize: compact ? '0.75rem' : '0.8125rem',
              lineHeight: 1.35,
              textDecoration: isComplete ? 'line-through' : 'none',
              wordBreak: 'break-word',
              display: '-webkit-box',
              WebkitLineClamp: compact ? 2 : 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              flex: 1
            }}
          >
            {card.title}
          </Typography>
        </Box>

        {(subtitle || hasHours) && (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 0.5, mt: 0.5 }}>
            {subtitle && (
              <Typography
                variant="caption"
                noWrap
                sx={{
                  fontSize: '0.65rem',
                  color: 'text.secondary',
                  bgcolor: 'obsidian.chip',
                  border: (t) => `1px solid ${t.palette.obsidian.border}`,
                  borderRadius: '999px',
                  px: 0.75,
                  py: 0.1,
                  maxWidth: hasHours ? '72%' : '100%'
                }}
              >
                {subtitle}
              </Typography>
            )}
            {hasHours && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, color: 'text.secondary', flexShrink: 0, ml: 'auto' }}>
                <AccessTimeOutlinedIcon sx={{ fontSize: '11px !important' }} />
                <Typography variant="caption" sx={{ fontSize: '0.65rem', fontWeight: 500 }}>
                  {formatHours(card.estimatedHours)}h
                </Typography>
              </Box>
            )}
          </Box>
        )}
      </Box>
    )
  }

  const renderWeekEventBlock = (item, dayIdx, isPreview = false) => {
    const { card } = item
    const isComplete = Boolean(card.isComplete)
    const tone = getWeekBlockTone(card, isDark)
    const isResizingThis = !isPreview && pointerDrag?.hasMoved && pointerDrag.mode === 'resize' && pointerDrag.card._id === card._id
    const isMovingOrigin = !isPreview && pointerDrag?.hasMoved && pointerDrag.mode === 'move' && pointerDrag.card._id === card._id

    const activeDuration = isResizingThis ? pointerDrag.durationHours : item.durationHours
    const activeMinutes = isPreview ? item.startMinutes : item.actualStartMinutes
    const topPx = isPreview
      ? Math.max(0, Math.min(TOTAL_GRID_HEIGHT - MIN_BLOCK_HEIGHT, Math.round(((item.startMinutes - START_HOUR * 60) * HOUR_HEIGHT) / 60)))
      : item.topPx
    const heightPx = Math.max(MIN_BLOCK_HEIGHT, Math.round(activeDuration * HOUR_HEIGHT))
    const showDurationBadge = isPreview || isResizingThis || item.hasEstimate
    const subtitle = card.boardTitle || card.columnTitle || card._columnTitle

    const leftStyle = isPreview
      ? '4px'
      : `calc(${(item.lane / item.laneCount) * 100}% + 3px)`
    const widthStyle = isPreview
      ? 'calc(100% - 8px)'
      : `calc(${100 / item.laneCount}% - 6px)`

    return (
      <Box
        key={isPreview ? `preview-${card._id}` : card._id}
        data-week-card="true"
        onPointerDown={isPreview ? undefined : (e) => startWeekPointerInteraction(e, 'move', item, dayIdx)}
        sx={{
          position: 'absolute',
          top: `${topPx}px`,
          left: leftStyle,
          width: widthStyle,
          height: `${heightPx}px`,
          zIndex: isPreview ? 12 : (isResizingThis ? 10 : 2),
          borderRadius: '10px',
          bgcolor: tone.bg,
          border: `1px solid ${tone.border}`,
          boxShadow: isPreview || isResizingThis
            ? `0 10px 24px ${isDark ? 'rgba(0,0,0,0.55)' : 'rgba(20,20,19,0.16)'}`
            : 'none',
          outline: isPreview || isResizingThis ? (t) => `1.5px solid ${t.palette.primary.main}` : 'none',
          px: 1,
          pt: 0.6,
          pb: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          cursor: isPreview ? 'grabbing' : 'grab',
          userSelect: 'none',
          touchAction: 'none',
          opacity: isMovingOrigin ? 0.25 : 1,
          pointerEvents: isMovingOrigin || isPreview ? 'none' : 'auto',
          willChange: isPreview || isResizingThis ? 'top, height, transform' : 'auto',
          transition: isPreview || isResizingThis
            ? 'none'
            : 'box-shadow 0.15s ease, opacity 0.15s ease, border-color 0.15s ease',
          '&:hover': {
            boxShadow: (t) => t.palette.obsidian.shadowCardHover,
            zIndex: 4,
            '& .week-resize-grip': { opacity: 1 }
          }
        }}
      >
        {/* Top Row: Time + Duration Badge */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 0.5, flexShrink: 0 }}>
          <Typography
            variant="caption"
            data-week-time="true"
            sx={{
              fontSize: '0.68rem',
              fontWeight: 700,
              color: tone.timeColor,
              lineHeight: 1.2,
              fontVariantNumeric: 'tabular-nums'
            }}
          >
            {formatTimeMinutes(activeMinutes)}
          </Typography>
          {showDurationBadge && (
            <Typography
              variant="caption"
              data-week-duration="true"
              sx={{
                fontSize: '0.64rem',
                fontWeight: 600,
                color: tone.timeColor,
                bgcolor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(20,20,19,0.06)',
                borderRadius: '999px',
                px: 0.65,
                py: '1px',
                lineHeight: 1.2,
                flexShrink: 0
              }}
            >
              {formatHours(activeDuration)}h
            </Typography>
          )}
        </Box>

        {/* Card Title */}
        <Typography
          variant="caption"
          sx={{
            mt: 0.25,
            fontWeight: 600,
            fontSize: '0.75rem',
            lineHeight: 1.28,
            color: isComplete ? 'text.disabled' : 'text.primary',
            textDecoration: isComplete ? 'line-through' : 'none',
            display: '-webkit-box',
            WebkitLineClamp: heightPx >= 76 ? 2 : 1,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            wordBreak: 'break-word'
          }}
        >
          {card.title}
        </Typography>

        {/* Subtitle */}
        {subtitle && heightPx >= 64 && (
          <Typography
            variant="caption"
            noWrap
            sx={{
              mt: 'auto',
              fontSize: '0.66rem',
              color: 'text.secondary',
              lineHeight: 1.2
            }}
          >
            {subtitle}
          </Typography>
        )}

        {/* Bottom Resize Handle */}
        {!isPreview && (
          <Box
            onPointerDown={(e) => startWeekPointerInteraction(e, 'resize', item, dayIdx)}
            sx={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: 10,
              cursor: 'ns-resize',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              touchAction: 'none'
            }}
          >
            <Box
              className="week-resize-grip"
              sx={{
                width: 24,
                height: 3,
                borderRadius: '999px',
                bgcolor: tone.accent,
                opacity: isResizingThis ? 1 : 0.35,
                transition: 'opacity 0.15s ease'
              }}
            />
          </Box>
        )}
      </Box>
    )
  }

  return (
    <Box
      sx={{
        height: personalMode ? 'calc(100vh - 185px)' : (t) => t.trello.boardContentHeight,
        minHeight: personalMode ? 600 : 480,
        bgcolor: 'background.default',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        px: personalMode ? 0 : { xs: 1.5, sm: 2.5 },
        py: personalMode ? 0.5 : 1.75,
        gap: 1.25
      }}
    >
      {/* Top Toolbar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.25,
          px: 1.75,
          py: 1,
          borderRadius: '20px',
          bgcolor: isDark ? 'obsidian.bar' : '#FFFFFF',
          border: isDark ? (t) => `1px solid ${t.palette.obsidian.border}` : '1px solid #F0DFDB',
          boxShadow: isDark ? 'none' : '0 4px 20px rgba(214, 40, 40, 0.04)',
          flexShrink: 0
        }}
      >
        {/* Left: Prev, Next, Today, Bold Range Label */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.85, flexWrap: 'wrap' }}>
          <Tooltip title={viewMode === 'week' ? tr('Tuần trước', 'Previous week') : tr('Tháng trước', 'Previous month')}>
            <IconButton
              size="small"
              onClick={handlePrev}
              sx={{
                width: 32,
                height: 32,
                bgcolor: 'obsidian.chip',
                border: (t) => `1px solid ${t.palette.obsidian.border}`,
                '&:hover': { bgcolor: 'obsidian.chipHover' }
              }}
            >
              <ChevronLeftRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title={viewMode === 'week' ? tr('Tuần sau', 'Next week') : tr('Tháng sau', 'Next month')}>
            <IconButton
              size="small"
              onClick={handleNext}
              sx={{
                width: 32,
                height: 32,
                bgcolor: 'obsidian.chip',
                border: (t) => `1px solid ${t.palette.obsidian.border}`,
                '&:hover': { bgcolor: 'obsidian.chipHover' }
              }}
            >
              <ChevronRightRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Button
            size="small"
            variant="outlined"
            onClick={handleToday}
            sx={{
              px: 1.75,
              py: 0.35,
              height: 32,
              fontSize: '0.8125rem',
              fontWeight: 500,
              bgcolor: 'obsidian.chip',
              borderColor: 'obsidian.border',
              '&:hover': { bgcolor: 'obsidian.chipHover', borderColor: 'obsidian.borderStrong' }
            }}
          >
            {tr('Hôm nay', 'Today')}
          </Button>
          <Typography
            variant="h6"
            sx={{
              ml: { xs: 0.25, sm: 0.75 },
              fontSize: { xs: '0.9375rem', sm: '1.1rem' },
              fontWeight: 700,
              color: TODAY_ACCENT,
              letterSpacing: '-0.02em'
            }}
          >
            {headerDateLabel}
          </Typography>
        </Box>

        {/* Right: Filters, Month/Week Switch, Unscheduled Toggle */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.85, flexWrap: 'wrap' }}>
          {/* Hide completed toggle */}
          <Button
            size="small"
            variant="outlined"
            startIcon={<VisibilityOffOutlinedIcon sx={{ fontSize: '15px !important' }} />}
            onClick={() => setHideCompleted((prev) => !prev)}
            sx={{
              height: 32,
              px: 1.4,
              fontSize: '0.78rem',
              fontWeight: 500,
              bgcolor: hideCompleted ? 'primary.main' : 'obsidian.chip',
              color: hideCompleted ? 'primary.contrastText' : 'text.primary',
              borderColor: hideCompleted ? 'primary.main' : 'obsidian.border',
              '&:hover': {
                bgcolor: hideCompleted ? 'primary.main' : 'obsidian.chipHover',
                opacity: hideCompleted ? 0.9 : 1,
                borderColor: hideCompleted ? 'primary.main' : 'obsidian.borderStrong'
              }
            }}
          >
            {tr('Ẩn đã xong', 'Hide completed')}
          </Button>

          {/* My cards toggle */}
          <Button
            size="small"
            variant="outlined"
            disabled={personalMode}
            startIcon={<PersonOutlineOutlinedIcon sx={{ fontSize: '15px !important' }} />}
            onClick={() => setOnlyMyCards((prev) => !prev)}
            sx={{
              height: 32,
              px: 1.35,
              fontSize: '0.78rem',
              fontWeight: 500,
              bgcolor: onlyMyCards ? 'obsidian.chipHover' : 'obsidian.chip',
              borderColor: onlyMyCards ? 'obsidian.borderStrong' : 'obsidian.border',
              color: 'text.primary',
              '&.Mui-disabled': {
                color: 'text.primary',
                opacity: 0.78,
                bgcolor: 'obsidian.chip',
                borderColor: 'obsidian.borderStrong'
              },
              '&:hover': {
                bgcolor: 'obsidian.chipHover',
                borderColor: 'obsidian.borderStrong'
              }
            }}
          >
            <Box component="span" sx={{ mr: 0.65 }}>{tr('Của tôi', 'My cards')}</Box>
            <Box
              component="span"
              sx={{
                px: 0.7,
                py: '1px',
                borderRadius: '999px',
                fontSize: '0.7rem',
                fontWeight: 700,
                bgcolor: onlyMyCards ? 'primary.main' : 'obsidian.soft',
                color: onlyMyCards ? 'primary.contrastText' : 'text.secondary',
                lineHeight: 1.35
              }}
            >
              {myCardsCount}
            </Box>
          </Button>

          {/* Month | Week Segmented Switch */}
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              p: '3px',
              borderRadius: '999px',
              bgcolor: isDark ? 'obsidian.soft' : '#F6ECE9',
              border: isDark ? (t) => `1px solid ${t.palette.obsidian.border}` : '1px solid #EDDCD8'
            }}
          >
            {[
              { key: 'month', label: tr('Tháng', 'Month') },
              { key: 'week', label: tr('Tuần', 'Week') }
            ].map((opt) => {
              const active = viewMode === opt.key
              return (
                <Button
                  key={opt.key}
                  size="small"
                  onClick={() => setViewMode(opt.key)}
                  sx={{
                    minWidth: 64,
                    height: 26,
                    px: 1.4,
                    fontSize: '0.78rem',
                    fontWeight: active ? 700 : 500,
                    borderRadius: '999px',
                    bgcolor: active ? (isDark ? 'obsidian.card' : '#FFFFFF') : 'transparent',
                    color: active ? (isDark ? 'text.primary' : '#2D1E1B') : (isDark ? 'text.secondary' : '#6E5A56'),
                    boxShadow: active ? (isDark ? (t) => t.palette.obsidian.shadowCard : '0 1px 4px rgba(0,0,0,0.08)') : 'none',
                    '&:hover': {
                      bgcolor: active ? (isDark ? 'obsidian.card' : '#FFFFFF') : (isDark ? 'action.hover' : 'rgba(214,40,40,0.05)')
                    }
                  }}
                >
                  {opt.label}
                </Button>
              )
            })}
          </Box>

          {/* Unscheduled Drawer Toggle */}
          <Button
            size="small"
            variant="outlined"
            startIcon={<ViewSidebarOutlinedIcon sx={{ fontSize: '15px !important' }} />}
            onClick={() => setSidebarOpen((prev) => !prev)}
            sx={{
              height: 32,
              px: 1.35,
              fontSize: '0.78rem',
              fontWeight: 500,
              bgcolor: sidebarOpen ? 'obsidian.chipHover' : 'obsidian.chip',
              borderColor: sidebarOpen ? 'obsidian.borderStrong' : 'obsidian.border',
              '&:hover': {
                bgcolor: 'obsidian.chipHover',
                borderColor: 'obsidian.borderStrong'
              }
            }}
          >
            <Box component="span" sx={{ mr: 0.65 }}>{tr('Chưa có hạn', 'Unscheduled')}</Box>
            <Box
              component="span"
              sx={{
                px: 0.7,
                py: '1px',
                borderRadius: '999px',
                fontSize: '0.7rem',
                fontWeight: 700,
                bgcolor: 'obsidian.soft',
                color: 'text.secondary',
                lineHeight: 1.35
              }}
            >
              {unscheduledCards.length}
            </Box>
          </Button>
        </Box>
      </Box>

      {/* Main Content: Month or Week Grid + Unscheduled Panel */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 1.5,
          overflow: 'hidden'
        }}
      >
        {viewMode === 'month' ? (
          /* MONTH VIEW */
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              borderRadius: '18px',
              bgcolor: 'obsidian.bar',
              border: (t) => `1px solid ${t.palette.obsidian.border}`,
              overflow: 'hidden'
            }}
          >
            {/* Weekday Headers */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                borderBottom: (t) => `1px solid ${t.palette.obsidian.border}`,
                bgcolor: 'obsidian.soft',
                flexShrink: 0
              }}
            >
              {weekdaysShort.map((dayLabel, idx) => (
                <Box
                  key={dayLabel}
                  sx={{
                    py: 1,
                    px: 1.25,
                    textAlign: 'center',
                    borderRight: idx < 6 ? (t) => `1px solid ${t.palette.obsidian.border}` : 'none'
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 600,
                      fontSize: '0.75rem',
                      color: idx >= 5 ? 'text.secondary' : 'text.primary',
                      letterSpacing: '0.02em'
                    }}
                  >
                    {dayLabel}
                  </Typography>
                </Box>
              ))}
            </Box>

            {/* Day Cells Grid */}
            <Box
              sx={{
                flex: 1,
                minHeight: 0,
                display: 'grid',
                gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                gridTemplateRows: `repeat(${weekCount}, minmax(108px, 1fr))`,
                overflowY: 'auto',
                ...scrollbarSx
              }}
            >
              {calendarDays.map((dayDate, index) => {
                const dayKey = toLocalDayKey(dayDate)
                const isCurrentMonth = dayDate.getMonth() === currentMonthDate.getMonth()
                const isToday = dayKey === todayKey
                const isDragTarget = dragOverDayKey === dayKey
                const dayCards = scheduledMap.get(dayKey) || []
                const colIdx = index % 7
                const isLastRow = index >= calendarDays.length - 7

                return (
                  <Box
                    key={dayKey}
                    onDragOver={(e) => handleDayDragOver(e, dayKey)}
                    onDragLeave={(e) => handleDayDragLeave(e, dayKey)}
                    onDrop={(e) => handleDayDrop(e, dayDate)}
                    sx={{
                      p: 0.85,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 0.65,
                      minWidth: 0,
                      minHeight: 108,
                      borderRight: colIdx < 6 ? (t) => `1px solid ${t.palette.obsidian.border}` : 'none',
                      borderBottom: !isLastRow ? (t) => `1px solid ${t.palette.obsidian.border}` : 'none',
                      bgcolor: isDragTarget
                        ? 'action.selected'
                        : (isCurrentMonth ? 'transparent' : 'obsidian.soft'),
                      outline: isDragTarget ? (t) => `1.5px dashed ${t.palette.primary.main}` : 'none',
                      outlineOffset: '-3px',
                      transition: 'background-color 0.15s ease'
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 0.25, flexShrink: 0 }}>
                      <Typography
                        variant="caption"
                        sx={{
                          width: 24,
                          height: 24,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          borderRadius: '999px',
                          fontWeight: isToday ? 700 : 500,
                          fontSize: '0.75rem',
                          bgcolor: isToday ? TODAY_ACCENT : 'transparent',
                          color: isToday
                            ? '#FFFFFF'
                            : (isCurrentMonth ? 'text.primary' : 'text.disabled')
                        }}
                      >
                        {dayDate.getDate()}
                      </Typography>
                      {dayCards.length > 0 && (
                        <Typography variant="caption" sx={{ fontSize: '0.65rem', color: 'text.disabled', fontWeight: 500 }}>
                          {dayCards.length}
                        </Typography>
                      )}
                    </Box>

                    <Box
                      sx={{
                        flex: 1,
                        minHeight: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 0.55,
                        overflowY: 'auto',
                        pr: 0.25,
                        ...scrollbarSx
                      }}
                    >
                      {dayCards.map((card) => renderCardPill(card, true))}
                    </Box>
                  </Box>
                )
              })}
            </Box>
          </Box>
        ) : (
          /* WEEKLY TIME-GRID VIEW */
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              minHeight: 0,
              borderRadius: '20px',
              bgcolor: isDark ? 'obsidian.bar' : '#FFFFFF',
              border: isDark ? (t) => `1px solid ${t.palette.obsidian.border}` : '1px solid #F0DFDB',
              overflow: 'auto',
              ...scrollbarSx
            }}
          >
            <Box sx={{ minWidth: 760, display: 'flex', flexDirection: 'column' }}>
              {/* Sticky 7-day Header */}
              <Box
                sx={{
                  position: 'sticky',
                  top: 0,
                  zIndex: 6,
                  display: 'flex',
                  bgcolor: isDark ? 'obsidian.bar' : '#FFF6F4',
                  borderBottom: isDark ? (t) => `1px solid ${t.palette.obsidian.border}` : '1px solid #F2E1DD'
                }}
              >
                {/* Left Time Gutter Corner */}
                <Box
                  sx={{
                    width: 60,
                    flexShrink: 0,
                    borderRight: isDark ? (t) => `1px solid ${t.palette.obsidian.border}` : '1px solid #F2E1DD',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Typography variant="caption" sx={{ fontSize: '0.65rem', color: 'text.disabled', fontWeight: 600 }}>
                    GMT+7
                  </Typography>
                </Box>

                {/* 7 Day Column Headers */}
                <Box
                  sx={{
                    flex: 1,
                    display: 'grid',
                    gridTemplateColumns: 'repeat(7, minmax(0, 1fr))'
                  }}
                >
                  {weekDayLayouts.map((col, idx) => {
                    const isToday = col.dayKey === todayKey
                    const cardCount = col.dayCards.length
                    const hrsLabel = formatHours(col.totalHours)

                    return (
                      <Box
                        key={col.dayKey}
                        sx={{
                          py: 1.1,
                          px: 1,
                          textAlign: 'center',
                          borderRight: idx < 6 ? (isDark ? (t) => `1px solid ${t.palette.obsidian.border}` : '1px solid #F2E1DD') : 'none',
                          bgcolor: isToday
                            ? (isDark ? 'rgba(214, 40, 40, 0.09)' : 'rgba(214, 40, 40, 0.04)')
                            : 'transparent',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 0.35
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            letterSpacing: '0.04em',
                            color: isToday ? TODAY_ACCENT : 'text.secondary'
                          }}
                        >
                          {weekdaysFull[idx]}
                        </Typography>
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: '999px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: isToday ? TODAY_ACCENT : 'transparent',
                            color: isToday ? '#FFFFFF' : 'text.primary',
                            fontWeight: 700,
                            fontSize: '0.98rem',
                            lineHeight: 1
                          }}
                        >
                          {col.dayDate.getDate()}
                        </Box>
                        <Typography
                          variant="caption"
                          noWrap
                          sx={{
                            fontSize: '0.68rem',
                            color: cardCount > 0 ? 'text.secondary' : 'text.disabled',
                            fontWeight: 500
                          }}
                        >
                          {cardCount} {tr('thẻ', 'cards')} · {hrsLabel} {tr('giờ', 'hrs')}
                        </Typography>
                      </Box>
                    )
                  })}
                </Box>
              </Box>

              {/* Time-Grid Body */}
              <Box sx={{ display: 'flex', position: 'relative', height: TOTAL_GRID_HEIGHT }}>
                {/* Left Hour Labels Gutter */}
                <Box
                  sx={{
                    width: 60,
                    flexShrink: 0,
                    position: 'relative',
                    borderRight: isDark ? (t) => `1px solid ${t.palette.obsidian.border}` : '1px solid #F2E1DD',
                    bgcolor: isDark ? 'obsidian.soft' : '#FFFBF9',
                    userSelect: 'none'
                  }}
                >
                  {HOURS.map((hr, idx) => {
                    const isLast = idx === HOURS.length - 1
                    return (
                      <Typography
                        key={hr}
                        variant="caption"
                        sx={{
                          position: 'absolute',
                          top: isLast ? idx * HOUR_HEIGHT - 16 : idx * HOUR_HEIGHT - 8,
                          right: 8,
                          fontSize: '0.68rem',
                          fontWeight: 500,
                          color: 'text.disabled',
                          fontVariantNumeric: 'tabular-nums'
                        }}
                      >
                        {`${String(hr).padStart(2, '0')}:00`}
                      </Typography>
                    )
                  })}
                </Box>

                {/* 7 Day Columns */}
                <Box
                  ref={gridBodyRef}
                  sx={{
                    flex: 1,
                    position: 'relative',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(7, minmax(0, 1fr))'
                  }}
                >
                  {/* Background Hour & Half-Hour Lines across all 7 columns */}
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      pointerEvents: 'none',
                      zIndex: 0
                    }}
                  >
                    {HOURS.slice(0, -1).map((hr, idx) => (
                      <Box
                        key={hr}
                        sx={{
                          position: 'absolute',
                          top: idx * HOUR_HEIGHT,
                          left: 0,
                          right: 0,
                          height: HOUR_HEIGHT,
                          borderTop: idx > 0 ? (t) => `1px solid ${t.palette.obsidian.border}` : 'none'
                        }}
                      >
                        <Box
                          sx={{
                            position: 'absolute',
                            top: HOUR_HEIGHT / 2,
                            left: 0,
                            right: 0,
                            borderTop: isDark
                              ? '1px dashed rgba(255, 255, 255, 0.045)'
                              : '1px dashed rgba(20, 20, 19, 0.05)'
                          }}
                        />
                      </Box>
                    ))}
                  </Box>

                  {/* Day Columns */}
                  {weekDayLayouts.map((col, dayIdx) => {
                    const isToday = col.dayKey === todayKey
                    const showMovePreview = pointerDrag?.hasMoved && pointerDrag.mode === 'move' && pointerDrag.dayIdx === dayIdx
                    const showHtmlDropPreview = weekDropPreview?.dayIdx === dayIdx

                    return (
                      <Box
                        key={col.dayKey}
                        onDragOver={(e) => handleWeekColDragOver(e, dayIdx)}
                        onDragLeave={(e) => handleWeekColDragLeave(e, dayIdx)}
                        onDrop={(e) => handleWeekColDrop(e, dayIdx, col.dayDate)}
                        sx={{
                          position: 'relative',
                          height: TOTAL_GRID_HEIGHT,
                          borderRight: dayIdx < 6 ? (isDark ? (t) => `1px solid ${t.palette.obsidian.border}` : '1px solid #F3E4E0') : 'none',
                          bgcolor: isToday
                            ? (isDark ? 'rgba(194, 65, 54, 0.035)' : 'rgba(194, 65, 54, 0.02)')
                            : 'transparent',
                          zIndex: 1
                        }}
                      >
                        {/* Current-time horizontal hairline indicator on Today */}
                        {isToday && nowIndicatorTop !== null && (
                          <Box
                            sx={{
                              position: 'absolute',
                              top: `${nowIndicatorTop}px`,
                              left: 0,
                              right: 0,
                              height: '1.5px',
                              bgcolor: TODAY_ACCENT,
                              zIndex: 8,
                              pointerEvents: 'none',
                              '&::before': {
                                content: '""',
                                position: 'absolute',
                                left: -4,
                                top: -3,
                                width: 7.5,
                                height: 7.5,
                                borderRadius: '50%',
                                bgcolor: TODAY_ACCENT
                              }
                            }}
                          />
                        )}

                        {/* HTML5 Unscheduled Drag Drop Preview */}
                        {showHtmlDropPreview && (
                          <Box
                            sx={{
                              position: 'absolute',
                              top: `${((weekDropPreview.startMinutes - START_HOUR * 60) * HOUR_HEIGHT) / 60}px`,
                              left: '4px',
                              right: '4px',
                              height: `${HOUR_HEIGHT}px`,
                              borderRadius: '10px',
                              border: (t) => `1.5px dashed ${t.palette.primary.main}`,
                              bgcolor: 'action.selected',
                              zIndex: 9,
                              pointerEvents: 'none',
                              px: 1,
                              py: 0.5,
                              display: 'flex',
                              alignItems: 'flex-start'
                            }}
                          >
                            <Typography variant="caption" sx={{ fontSize: '0.7rem', fontWeight: 700, color: 'text.primary' }}>
                              {formatTimeMinutes(weekDropPreview.startMinutes)}
                            </Typography>
                          </Box>
                        )}

                        {/* Scheduled Cards */}
                        {col.layouts.map((item) => renderWeekEventBlock(item, dayIdx, false))}

                        {/* Live Pointer Drag Ghost Preview */}
                        {showMovePreview && renderWeekEventBlock(
                          {
                            card: pointerDrag.card,
                            startMinutes: pointerDrag.startMinutes,
                            actualStartMinutes: pointerDrag.startMinutes,
                            clampedStartMinutes: pointerDrag.startMinutes,
                            durationHours: pointerDrag.durationHours,
                            hasEstimate: Number(pointerDrag.card.estimatedHours) > 0,
                            topPx: 0,
                            heightPx: Math.max(MIN_BLOCK_HEIGHT, Math.round(pointerDrag.durationHours * HOUR_HEIGHT)),
                            lane: 0,
                            laneCount: 1
                          },
                          dayIdx,
                          true
                        )}
                      </Box>
                    )
                  })}
                </Box>
              </Box>
            </Box>
          </Box>
        )}

        {/* Unscheduled Side Panel (Desktop) */}
        <Collapse
          in={sidebarOpen}
          orientation="horizontal"
          unmountOnExit
          sx={{
            display: { xs: 'none', md: 'flex' },
            flexShrink: 0,
            '& .MuiCollapse-wrapper, & .MuiCollapse-wrapperInner': { height: '100%' }
          }}
        >
          <Box
            sx={{
              width: 280,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              borderRadius: '18px',
              bgcolor: 'obsidian.column',
              border: (t) => `1px solid ${t.palette.obsidian.border}`,
              overflow: 'hidden'
            }}
          >
            <Box
              sx={{
                px: 1.75,
                py: 1.25,
                borderBottom: (t) => `1px solid ${t.palette.obsidian.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                bgcolor: 'obsidian.bar'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <DragIndicatorOutlinedIcon sx={{ fontSize: '16px !important', color: 'text.secondary' }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: '0.875rem', color: 'text.primary' }}>
                  {tr('Chưa có hạn', 'Unscheduled')}
                </Typography>
              </Box>
              <Chip
                size="small"
                label={unscheduledCards.length}
                sx={{
                  height: 22,
                  fontSize: '0.72rem',
                  bgcolor: 'obsidian.chip',
                  color: 'text.secondary',
                  border: (t) => `1px solid ${t.palette.obsidian.border}`
                }}
              />
            </Box>

            <Typography variant="caption" sx={{ px: 1.75, pt: 1, pb: 0.5, color: 'text.secondary', fontSize: '0.72rem' }}>
              {viewMode === 'week'
                ? tr('Kéo thẻ thả vào khung giờ để đặt lịch.', 'Drag a card onto any time slot to schedule.')
                : tr('Kéo thẻ thả vào ngày trên lịch để đặt hạn.', 'Drag a card onto any day to set due date.')}
            </Typography>

            <Box
              sx={{
                flex: 1,
                minHeight: 0,
                overflowY: 'auto',
                px: 1.25,
                py: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: 0.85,
                ...scrollbarSx
              }}
            >
              {unscheduledCards.length === 0 ? (
                <Box
                  sx={{
                    py: 4,
                    px: 2,
                    textAlign: 'center',
                    color: 'text.disabled',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1
                  }}
                >
                  <EventBusyOutlinedIcon sx={{ fontSize: '26px !important', opacity: 0.6 }} />
                  <Typography variant="caption">
                    {tr('Tất cả thẻ đều đã có hạn!', 'All cards are scheduled!')}
                  </Typography>
                </Box>
              ) : (
                unscheduledCards.map((card) => renderCardPill(card, false))
              )}
            </Box>
          </Box>
        </Collapse>

        {/* Mobile Unscheduled Panel */}
        {sidebarOpen && (
          <Box
            sx={{
              display: { xs: 'flex', md: 'none' },
              flexDirection: 'column',
              maxHeight: '32%',
              flexShrink: 0,
              borderRadius: '16px',
              bgcolor: 'obsidian.column',
              border: (t) => `1px solid ${t.palette.obsidian.border}`,
              overflow: 'hidden'
            }}
          >
            <Box
              sx={{
                px: 1.5,
                py: 0.85,
                borderBottom: (t) => `1px solid ${t.palette.obsidian.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                bgcolor: 'obsidian.bar'
              }}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: '0.8125rem' }}>
                {tr('Chưa có hạn', 'Unscheduled')} ({unscheduledCards.length})
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.7rem' }}>
                {tr('Kéo thả vào lịch', 'Drag to calendar')}
              </Typography>
            </Box>
            <Box
              sx={{
                flex: 1,
                minHeight: 0,
                overflowY: 'auto',
                p: 1,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                gap: 0.75,
                ...scrollbarSx
              }}
            >
              {unscheduledCards.map((card) => renderCardPill(card, true))}
            </Box>
          </Box>
        )}
      </Box>

      {/* Bottom Summary Footer */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.25,
          px: 2,
          py: 0.9,
          borderRadius: '16px',
          bgcolor: isDark ? 'obsidian.bar' : '#FFFFFF',
          border: isDark ? (t) => `1px solid ${t.palette.obsidian.border}` : '1px solid #F0DFDB',
          flexShrink: 0
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2.25 }, flexWrap: 'wrap' }}>
          {[
            { color: isDark ? '#6EB594' : '#2E7D5B', label: tr('Đã xong', 'Completed'), count: rangeStats.completed },
            { color: isDark ? '#E07A70' : '#C24136', label: tr('Quá hạn', 'Overdue'), count: rangeStats.overdue },
            { color: isDark ? '#FB923C' : '#EA580C', label: tr('P0 Khẩn cấp', 'P0 Critical'), count: rangeStats.p0Count },
            { color: theme.palette.text.disabled, label: tr('Chưa đặt giờ', 'No estimate'), count: rangeStats.noEstimate }
          ].map((stat) => (
            <Box key={stat.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.65 }}>
              <Box
                component="span"
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  bgcolor: stat.color,
                  flexShrink: 0
                }}
              />
              <Typography variant="caption" sx={{ fontSize: '0.75rem', color: 'text.secondary', fontWeight: 500 }}>
                {stat.label}:
              </Typography>
              <Typography variant="caption" sx={{ fontSize: '0.75rem', color: 'text.primary', fontWeight: 700 }}>
                {stat.count}
              </Typography>
            </Box>
          ))}
        </Box>

        <Typography variant="caption" sx={{ fontSize: '0.78rem', fontWeight: 600, color: 'text.primary' }}>
          {rangeStats.totalCards} {tr('thẻ trong khoảng này', 'cards in range')} · {formatHours(rangeStats.totalHours)} {tr('giờ', 'hrs')}
        </Typography>
      </Box>
    </Box>
  )
}

export default BoardCalendarView
