import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import ViewTimelineOutlinedIcon from '@mui/icons-material/ViewTimelineOutlined'
import EventBusyOutlinedIcon from '@mui/icons-material/EventBusyOutlined'
import { useLanguage } from '~/i18n'
import { appToast as toast } from '~/utils/toast'
import { updateCardDetaislApi } from '~/apis'
import { updateCardInCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'
import { fetchCardDetailsAPI, updateCurrentActiveCard } from '~/redux/activeCard/activeCardSlice'

const WINDOW_DAYS = 35
const DAY_WIDTH = 44
const LEFT_COL_WIDTH = 250
const MS_PER_DAY = 86400000

const PRIORITY_COLORS = {
  P0: 'error.main',
  P1: 'warning.main',
  P2: 'info.main',
  P3: 'text.disabled'
}

const toValidTimestamp = (val) => {
  if (val === null || val === undefined || val === '') return null
  const ms = typeof val === 'number' ? val : new Date(val).getTime()
  return Number.isFinite(ms) && ms > 0 ? ms : null
}

const startOfLocalDay = (dateInput) => {
  const d = new Date(dateInput)
  d.setHours(0, 0, 0, 0)
  return d
}

const addDays = (dateInput, deltaDays) => {
  const d = new Date(dateInput)
  d.setDate(d.getDate() + deltaDays)
  return d
}

const diffLocalDays = (aMs, bMs) => {
  const aDay = startOfLocalDay(aMs).getTime()
  const bDay = startOfLocalDay(bMs).getTime()
  return Math.round((aDay - bDay) / MS_PER_DAY)
}

const shiftTimestampByDays = (ts, deltaDays) => {
  const d = new Date(ts)
  d.setDate(d.getDate() + deltaDays)
  return d.getTime()
}

const getPriorityKey = (priority) => {
  if (!priority) return null
  const key = String(priority).trim().toUpperCase()
  return PRIORITY_COLORS[key] ? key : null
}

const getCardSpanDays = (card, windowStartMs) => {
  const origStartMs = toValidTimestamp(card.startDate)
  const origDueMs = toValidTimestamp(card.dueDate)
  if (!origStartMs && !origDueMs) return null

  let visualStartIdx
  let visualEndIdx

  if (origStartMs && origDueMs) {
    const startIdx = diffLocalDays(origStartMs, windowStartMs)
    const endIdx = diffLocalDays(origDueMs, windowStartMs)
    visualStartIdx = startIdx
    visualEndIdx = Math.max(startIdx, endIdx)
  } else if (origDueMs) {
    const endIdx = diffLocalDays(origDueMs, windowStartMs)
    visualStartIdx = endIdx - 1
    visualEndIdx = endIdx
  } else {
    const startIdx = diffLocalDays(origStartMs, windowStartMs)
    visualStartIdx = startIdx
    visualEndIdx = startIdx + 1
  }

  return {
    origStartMs,
    origDueMs,
    visualStartIdx,
    visualEndIdx,
    spanDays: visualEndIdx - visualStartIdx + 1
  }
}

function BoardTimelineView({ board }) {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const dispatch = useDispatch()

  const [offsetDays, setOffsetDays] = useState(0)
  const [dragState, setDragState] = useState(null)

  const dragRef = useRef(null)
  const rafRef = useRef(null)

  const todayStart = useMemo(() => startOfLocalDay(new Date()), [])
  const windowStart = useMemo(() => addDays(todayStart, -7 + offsetDays), [todayStart, offsetDays])
  const windowStartMs = windowStart.getTime()

  const days = useMemo(
    () => Array.from({ length: WINDOW_DAYS }, (_, idx) => addDays(windowStart, idx)),
    [windowStart]
  )

  const todayIdx = useMemo(() => diffLocalDays(todayStart.getTime(), windowStartMs), [todayStart, windowStartMs])

  const { groupedColumns, undatedCards } = useMemo(() => {
    const groups = []
    const noDates = []

    ;(board?.columns || []).forEach((col) => {
      const realCards = (col?.cards || []).filter((c) => c && !c.FE_PlaceholderCard)
      const scheduled = []

      realCards.forEach((card) => {
        const hasStart = Boolean(toValidTimestamp(card.startDate))
        const hasDue = Boolean(toValidTimestamp(card.dueDate))
        if (hasStart || hasDue) {
          scheduled.push(card)
        } else {
          noDates.push({ ...card, _columnTitle: col.title })
        }
      })

      groups.push({
        _id: col._id,
        title: col.title,
        cards: scheduled
      })
    })

    return { groupedColumns: groups, undatedCards: noDates }
  }, [board])

  const trRef = useRef(tr)
  trRef.current = tr

  const handleOpenCard = useCallback((card) => {
    dispatch(updateCurrentActiveCard(card))
    dispatch(fetchCardDetailsAPI(card._id))
  }, [dispatch])

  useEffect(() => {
    const handlePointerMove = (e) => {
      const active = dragRef.current
      if (!active) return

      const deltaPx = e.clientX - active.startX
      if (Math.abs(deltaPx) > 4) {
        active.hasMoved = true
      }
      if (!active.hasMoved) return

      // GPU direct DOM transform — ZERO React re-renders while dragging!
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(() => {
        const el = active.el
        if (!el) return
        el.style.transition = 'none'
        el.style.zIndex = '25'
        if (active.mode === 'move') {
          el.style.transform = `translate3d(${Math.round(deltaPx)}px, 0, 0)`
        } else {
          const nextW = Math.max(DAY_WIDTH - 6, Math.round(active.origWidthPx + deltaPx))
          el.style.width = `${nextW}px`
        }
      })
    }

    const handlePointerUp = async (e) => {
      const active = dragRef.current
      if (!active) return
      dragRef.current = null
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      if (active.el) {
        active.el.style.transform = ''
        active.el.style.width = `${active.origWidthPx}px`
        active.el.style.zIndex = ''
        active.el.style.transition = ''
      }
      setDragState(null)

      const deltaPx = e.clientX - active.startX
      if (!active.hasMoved) {
        if (active.mode === 'move') {
          handleOpenCard(active.card)
        }
        return
      }

      const deltaDays = Math.round(deltaPx / DAY_WIDTH)
      if (deltaDays === 0) return

      const { card, spanInfo, mode } = active
      const { origStartMs, origDueMs } = spanInfo
      let nextStart = origStartMs
      let nextDue = origDueMs

      if (mode === 'move') {
        if (origStartMs) nextStart = shiftTimestampByDays(origStartMs, deltaDays)
        if (origDueMs) nextDue = shiftTimestampByDays(origDueMs, deltaDays)
      } else if (origStartMs && origDueMs) {
        // Resize right handle: change ONLY dueDate (never before startDate)
        const shiftedDue = shiftTimestampByDays(origDueMs, deltaDays)
        if (diffLocalDays(shiftedDue, origStartMs) < 0) {
          const origStartDate = new Date(origStartMs)
          const clamped = new Date(origDueMs)
          clamped.setFullYear(origStartDate.getFullYear(), origStartDate.getMonth(), origStartDate.getDate())
          nextDue = Math.max(origStartMs, clamped.getTime())
        } else {
          nextDue = Math.max(origStartMs, shiftedDue)
        }
      } else if (origStartMs && !origDueMs) {
        // Visual bar was [startDay, startDay + 1]; resizing defines dueDate >= startDate
        const nextSpan = Math.max(0, 1 + deltaDays)
        const target = new Date(origStartMs)
        target.setDate(target.getDate() + nextSpan)
        target.setHours(17, 0, 0, 0)
        nextDue = Math.max(origStartMs, target.getTime())
      } else if (!origStartMs && origDueMs) {
        // Visual bar was [dueDay - 1, dueDay]; keep dueDate >= dueDay - 1
        const minDueDayMs = shiftTimestampByDays(origDueMs, -1)
        const shiftedDue = shiftTimestampByDays(origDueMs, deltaDays)
        nextDue = diffLocalDays(shiftedDue, minDueDayMs) < 0 ? minDueDayMs : shiftedDue
      }

      const prevSnapshot = { ...card }
      dispatch(updateCardInCurrentActiveBoard({ ...card, startDate: nextStart, dueDate: nextDue }))

      try {
        const updatedCard = await updateCardDetaislApi(card._id, {
          startDate: nextStart,
          dueDate: nextDue
        })
        dispatch(updateCardInCurrentActiveBoard(updatedCard || { ...card, startDate: nextStart, dueDate: nextDue }))
        toast.success(trRef.current('Đã cập nhật lịch trình thẻ!', 'Card timeline updated!'))
      } catch {
        dispatch(updateCardInCurrentActiveBoard(prevSnapshot))
        toast.error(trRef.current('Cập nhật lịch trình thất bại!', 'Failed to update card timeline!'))
      }
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerUp)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerUp)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [dispatch, handleOpenCard])

  const startBarPointerDrag = (e, card, spanInfo, mode) => {
    if (e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()
    const el = e.currentTarget?.closest?.('[data-timeline-bar]') || e.currentTarget
    dragRef.current = {
      card,
      spanInfo,
      mode,
      el,
      origWidthPx: el ? el.getBoundingClientRect().width : DAY_WIDTH,
      startX: e.clientX,
      hasMoved: false
    }
  }

  const rangeLabel = useMemo(() => {
    const endDate = addDays(windowStart, WINDOW_DAYS - 1)
    const fmtOpts = { day: '2-digit', month: 'short' }
    const locale = lang === 'en' ? 'en-US' : 'vi-VN'
    return `${windowStart.toLocaleDateString(locale, fmtOpts)} — ${endDate.toLocaleDateString(locale, { ...fmtOpts, year: 'numeric' })}`
  }, [windowStart, lang])

  const scrollbarSx = {
    scrollbarWidth: 'thin',
    scrollbarColor: (theme) => `${theme.palette.obsidian.scrollThumb} ${theme.palette.obsidian.scrollTrack}`,
    '&::-webkit-scrollbar': { width: '7px', height: '7px' },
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

  const timelineTrackWidth = WINDOW_DAYS * DAY_WIDTH

  return (
    <Box
      sx={{
        height: (theme) => theme.trello.boardContentHeight,
        bgcolor: 'background.default',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        px: { xs: 1.5, sm: 2.5 },
        py: 2,
        gap: 1.5
      }}
    >
      {/* Toolbar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.25,
          px: 2,
          py: 1.25,
          borderRadius: '16px',
          bgcolor: 'obsidian.bar',
          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
          flexShrink: 0
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <ViewTimelineOutlinedIcon sx={{ fontSize: '19px !important', color: 'text.secondary' }} />
          <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, color: 'text.primary' }}>
            {tr('Dòng thời gian', 'Timeline')}
          </Typography>
          <Chip
            size="small"
            label={rangeLabel}
            sx={{
              ml: 0.5,
              bgcolor: 'obsidian.chip',
              color: 'text.secondary',
              border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
              fontSize: '0.75rem',
              height: 25
            }}
          />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<ChevronLeftRoundedIcon sx={{ fontSize: '16px !important' }} />}
            onClick={() => setOffsetDays((d) => d - 14)}
            sx={{
              px: 1.4,
              py: 0.4,
              fontSize: '0.8125rem',
              bgcolor: 'obsidian.chip',
              borderColor: 'obsidian.border',
              '&:hover': { bgcolor: 'obsidian.chipHover', borderColor: 'obsidian.borderStrong' }
            }}
          >
            {tr('-2 tuần', '-2 weeks')}
          </Button>
          <Button
            size="small"
            variant="outlined"
            onClick={() => setOffsetDays(0)}
            sx={{
              px: 1.75,
              py: 0.4,
              fontSize: '0.8125rem',
              bgcolor: offsetDays === 0 ? 'obsidian.chipHover' : 'obsidian.chip',
              borderColor: offsetDays === 0 ? 'obsidian.borderStrong' : 'obsidian.border',
              '&:hover': { bgcolor: 'obsidian.chipHover', borderColor: 'obsidian.borderStrong' }
            }}
          >
            {tr('Hôm nay', 'Today')}
          </Button>
          <Button
            size="small"
            variant="outlined"
            endIcon={<ChevronRightRoundedIcon sx={{ fontSize: '16px !important' }} />}
            onClick={() => setOffsetDays((d) => d + 14)}
            sx={{
              px: 1.4,
              py: 0.4,
              fontSize: '0.8125rem',
              bgcolor: 'obsidian.chip',
              borderColor: 'obsidian.border',
              '&:hover': { bgcolor: 'obsidian.chipHover', borderColor: 'obsidian.borderStrong' }
            }}
          >
            {tr('+2 tuần', '+2 weeks')}
          </Button>
        </Box>
      </Box>

      {/* Main Scrollable Gantt Container */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          borderRadius: '18px',
          bgcolor: 'obsidian.bar',
          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
          overflow: 'auto',
          position: 'relative',
          ...scrollbarSx
        }}
      >
        <Box sx={{ minWidth: LEFT_COL_WIDTH + timelineTrackWidth, position: 'relative' }}>
          {/* Sticky Top Date Header */}
          <Box
            sx={{
              display: 'flex',
              position: 'sticky',
              top: 0,
              zIndex: 12,
              bgcolor: 'obsidian.bar',
              borderBottom: (theme) => `1px solid ${theme.palette.obsidian.borderStrong}`
            }}
          >
            {/* Top-left corner cell */}
            <Box
              sx={{
                width: LEFT_COL_WIDTH,
                minWidth: LEFT_COL_WIDTH,
                position: 'sticky',
                left: 0,
                zIndex: 14,
                px: 2,
                py: 1.25,
                bgcolor: 'obsidian.bar',
                borderRight: (theme) => `1px solid ${theme.palette.obsidian.borderStrong}`,
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.75rem' }}>
                {tr('Cột / Thẻ công việc', 'Columns / Cards')}
              </Typography>
            </Box>

            {/* 35 Day Header Cells */}
            <Box sx={{ display: 'flex', position: 'relative' }}>
              {days.map((d, idx) => {
                const isToday = idx === todayIdx
                const isWeekend = d.getDay() === 0 || d.getDay() === 6
                const isFirstOfMonth = d.getDate() === 1 || idx === 0
                const weekdayLabel = d.toLocaleDateString(lang === 'en' ? 'en-US' : 'vi-VN', { weekday: 'narrow' })

                return (
                  <Box
                    key={d.toISOString()}
                    sx={{
                      width: DAY_WIDTH,
                      minWidth: DAY_WIDTH,
                      py: 0.75,
                      textAlign: 'center',
                      borderRight: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                      bgcolor: isToday
                        ? 'action.selected'
                        : (isWeekend ? 'obsidian.soft' : 'transparent'),
                      position: 'relative'
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        display: 'block',
                        fontSize: '0.625rem',
                        color: isToday ? 'primary.main' : 'text.disabled',
                        fontWeight: isFirstOfMonth || isToday ? 700 : 500,
                        lineHeight: 1.2
                      }}
                    >
                      {isToday
                        ? tr('Nay', 'Now')
                        : (isFirstOfMonth ? `T${d.getMonth() + 1}` : weekdayLabel)}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 22,
                        height: 22,
                        borderRadius: '999px',
                        fontSize: '0.75rem',
                        fontWeight: isToday ? 700 : 500,
                        bgcolor: isToday ? 'primary.main' : 'transparent',
                        color: isToday ? 'primary.contrastText' : 'text.primary'
                      }}
                    >
                      {d.getDate()}
                    </Typography>
                  </Box>
                )
              })}
            </Box>
          </Box>

          {/* Columns & Card Rows */}
          <Box sx={{ position: 'relative' }}>
            {/* Vertical Today Guideline */}
            {todayIdx >= 0 && todayIdx < WINDOW_DAYS && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: LEFT_COL_WIDTH + todayIdx * DAY_WIDTH + DAY_WIDTH / 2,
                  width: '2px',
                  bgcolor: 'primary.main',
                  opacity: 0.45,
                  pointerEvents: 'none',
                  zIndex: 8
                }}
              />
            )}

            {groupedColumns.map((col) => (
              <Box key={col._id}>
                {/* Column Group Header Row */}
                <Box
                  sx={{
                    display: 'flex',
                    bgcolor: 'obsidian.column',
                    borderBottom: (theme) => `1px solid ${theme.palette.obsidian.border}`
                  }}
                >
                  <Box
                    sx={{
                      width: LEFT_COL_WIDTH,
                      minWidth: LEFT_COL_WIDTH,
                      position: 'sticky',
                      left: 0,
                      zIndex: 9,
                      px: 2,
                      py: 0.85,
                      bgcolor: 'obsidian.column',
                      borderRight: (theme) => `1px solid ${theme.palette.obsidian.borderStrong}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1
                    }}
                  >
                    <Typography variant="subtitle2" noWrap sx={{ fontWeight: 600, fontSize: '0.8125rem', color: 'text.primary' }}>
                      {col.title}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.72rem', flexShrink: 0 }}>
                      {col.cards.length}
                    </Typography>
                  </Box>
                  <Box sx={{ width: timelineTrackWidth, height: 34 }} />
                </Box>

                {/* Cards inside this column */}
                {col.cards.map((card) => {
                  const spanInfo = getCardSpanDays(card, windowStartMs)
                  if (!spanInfo) return null

                  const isComplete = Boolean(card.isComplete)
                  const priorityKey = getPriorityKey(card.priority)
                  const isDraggingThis = dragState?.cardId === card._id

                  const baseLeftPx = spanInfo.visualStartIdx * DAY_WIDTH
                  const baseWidthPx = spanInfo.spanDays * DAY_WIDTH

                  let renderLeftPx = baseLeftPx
                  let renderWidthPx = baseWidthPx
                  if (isDraggingThis) {
                    if (dragState.mode === 'move') {
                      renderLeftPx = baseLeftPx + dragState.deltaPx
                    } else {
                      renderWidthPx = Math.max(DAY_WIDTH, baseWidthPx + dragState.deltaPx)
                    }
                  }

                  const isOutOfWindow = renderLeftPx + renderWidthPx < 0 || renderLeftPx > timelineTrackWidth

                  return (
                    <Box
                      key={card._id}
                      sx={{
                        display: 'flex',
                        height: 44,
                        borderBottom: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                        '&:hover': { bgcolor: 'action.hover' }
                      }}
                    >
                      {/* Sticky Left Card Title */}
                      <Box
                        onClick={() => handleOpenCard(card)}
                        sx={{
                          width: LEFT_COL_WIDTH,
                          minWidth: LEFT_COL_WIDTH,
                          position: 'sticky',
                          left: 0,
                          zIndex: 9,
                          px: 2,
                          bgcolor: 'obsidian.bar',
                          borderRight: (theme) => `1px solid ${theme.palette.obsidian.borderStrong}`,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.85,
                          cursor: 'pointer',
                          '&:hover .timeline-card-title': { color: 'primary.main' }
                        }}
                      >
                        {priorityKey && (
                          <Box
                            component="span"
                            sx={{
                              width: 7,
                              height: 7,
                              borderRadius: '50%',
                              bgcolor: PRIORITY_COLORS[priorityKey],
                              flexShrink: 0
                            }}
                          />
                        )}
                        <Typography
                          className="timeline-card-title"
                          variant="body2"
                          noWrap
                          sx={{
                            fontSize: '0.8125rem',
                            fontWeight: 500,
                            color: isComplete ? 'text.disabled' : 'text.primary',
                            textDecoration: isComplete ? 'line-through' : 'none',
                            transition: 'color 0.15s ease'
                          }}
                        >
                          {card.title}
                        </Typography>
                      </Box>

                      {/* 35-Day Track Cells + Pill Bar */}
                      <Box sx={{ width: timelineTrackWidth, position: 'relative', display: 'flex', overflow: 'hidden' }}>
                        {days.map((d, idx) => {
                          const isWeekend = d.getDay() === 0 || d.getDay() === 6
                          return (
                            <Box
                              key={idx}
                              sx={{
                                width: DAY_WIDTH,
                                minWidth: DAY_WIDTH,
                                height: '100%',
                                borderRight: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                                bgcolor: isWeekend ? 'obsidian.soft' : 'transparent'
                              }}
                            />
                          )
                        })}

                        {!isOutOfWindow && (
                          <Tooltip
                            open={isDraggingThis}
                            title={
                              isDraggingThis && dragState.deltaDays !== 0
                                ? `${dragState.deltaDays > 0 ? `+${dragState.deltaDays}` : dragState.deltaDays} ${tr('ngày', 'd')}`
                                : ''
                            }
                            placement="top"
                          >
                            <Box
                              data-timeline-bar="true"
                              onPointerDown={(e) => startBarPointerDrag(e, card, spanInfo, 'move')}
                              sx={{
                                position: 'absolute',
                                top: 7,
                                height: 30,
                                left: `${renderLeftPx + 3}px`,
                                width: `${Math.max(DAY_WIDTH - 6, renderWidthPx - 6)}px`,
                                borderRadius: '999px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.75,
                                pl: 1.25,
                                pr: 2,
                                userSelect: 'none',
                                touchAction: 'none',
                                cursor: isDraggingThis && dragState.mode === 'move' ? 'grabbing' : 'grab',
                                bgcolor: isComplete ? 'obsidian.soft' : 'obsidian.card',
                                border: (theme) => `1px solid ${
                                  isComplete
                                    ? theme.palette.success.main
                                    : (isDraggingThis ? theme.palette.primary.main : theme.palette.obsidian.borderStrong)
                                }`,
                                boxShadow: (theme) => isDraggingThis
                                  ? theme.palette.obsidian.shadowCardHover
                                  : theme.palette.obsidian.shadowCard,
                                opacity: isComplete ? 0.85 : 1,
                                zIndex: isDraggingThis ? 10 : 5,
                                transition: isDraggingThis ? 'none' : 'border-color 0.15s ease, box-shadow 0.15s ease',
                                '&::before': isComplete
                                  ? {
                                    content: '""',
                                    position: 'absolute',
                                    inset: 0,
                                    borderRadius: '999px',
                                    bgcolor: 'success.main',
                                    opacity: 0.12,
                                    pointerEvents: 'none'
                                  }
                                  : undefined,
                                '&:hover': {
                                  borderColor: (theme) => isComplete ? theme.palette.success.main : theme.palette.text.primary
                                }
                              }}
                            >
                              {priorityKey && (
                                <Box
                                  component="span"
                                  sx={{
                                    width: 7,
                                    height: 7,
                                    borderRadius: '50%',
                                    bgcolor: PRIORITY_COLORS[priorityKey],
                                    flexShrink: 0,
                                    position: 'relative'
                                  }}
                                />
                              )}
                              <Typography
                                variant="caption"
                                noWrap
                                sx={{
                                  fontSize: '0.75rem',
                                  fontWeight: 500,
                                  color: isComplete ? 'success.main' : 'text.primary',
                                  textDecoration: isComplete ? 'line-through' : 'none',
                                  position: 'relative',
                                  flex: 1
                                }}
                              >
                                {card.title}
                              </Typography>

                              {/* Right Resize Handle */}
                              <Box
                                onPointerDown={(e) => startBarPointerDrag(e, card, spanInfo, 'resize')}
                                sx={{
                                  position: 'absolute',
                                  right: 0,
                                  top: 0,
                                  bottom: 0,
                                  width: 12,
                                  cursor: 'ew-resize',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  borderTopRightRadius: '999px',
                                  borderBottomRightRadius: '999px',
                                  '&:hover::after': {
                                    bgcolor: 'text.primary'
                                  },
                                  '&::after': {
                                    content: '""',
                                    width: 3,
                                    height: 12,
                                    borderRadius: '999px',
                                    bgcolor: 'obsidian.borderStrong',
                                    transition: 'background-color 0.15s ease'
                                  }
                                }}
                              />
                            </Box>
                          </Tooltip>
                        )}
                      </Box>
                    </Box>
                  )
                })}
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* Compact Footer Note for Undated Cards */}
      {undatedCards.length > 0 && (
        <Box
          sx={{
            px: 1.75,
            py: 1,
            borderRadius: '14px',
            bgcolor: 'obsidian.bar',
            border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            overflowX: 'auto',
            flexShrink: 0,
            ...scrollbarSx
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.65, color: 'text.secondary', flexShrink: 0 }}>
            <EventBusyOutlinedIcon sx={{ fontSize: '15px !important' }} />
            <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
              {tr('Chưa đặt ngày', 'No dates scheduled')} ({undatedCards.length}):
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0 }}>
            {undatedCards.map((card) => (
              <Chip
                key={card._id}
                size="small"
                clickable
                onClick={() => handleOpenCard(card)}
                label={card.title}
                sx={{
                  height: 24,
                  maxWidth: 200,
                  fontSize: '0.72rem',
                  bgcolor: 'obsidian.chip',
                  color: card.isComplete ? 'text.disabled' : 'text.primary',
                  textDecoration: card.isComplete ? 'line-through' : 'none',
                  border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                  '&:hover': {
                    bgcolor: 'obsidian.chipHover',
                    borderColor: (theme) => theme.palette.obsidian.borderStrong
                  }
                }}
              />
            ))}
          </Box>
        </Box>
      )}
    </Box>
  )
}

export default BoardTimelineView
