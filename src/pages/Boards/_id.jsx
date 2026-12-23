

import Container from '@mui/material/Container'
import BoardBar from './BoardBar/BoardBar'
import AppBar from '~/components/AppBar'
import BoardContent from './BoardContent/BoardContent'
import BoardCalendarView from './BoardViews/BoardCalendarView'
import BoardTimelineView from './BoardViews/BoardTimelineView'
import { updateBoardDetaislApi, updateColumnDetaislApi, moveCardtoDifferentColumnApi, fetchFilteredBoardApi, fetchBoardAutomationsApi } from '~/apis'
import React from 'react'
import { cloneDeep } from 'lodash'
import LoadingPage from '~/pages/Loading/LoadingPage'
import { appToast as toast } from '~/utils/toast'
import { socketIoInstance } from '~/socketClient'
import { launchFireworks } from '~/utils/confetti'
import {
  fetchBoardDetailsAPI,
  updateCurrentActiveBoard,
  selectCurrentActiveBoard,
  updateCardInCurrentActiveBoard
} from '~/redux/activeBoard/activeBoardSlice'
import { useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import ActiveCard from '~/components/Modal/ActiveCard/ActiveCard'
import { selectCurrentActiveCard, updateCurrentActiveCard } from '~/redux/activeCard/activeCardSlice'
import { useLanguage } from '~/i18n'

const EMPTY_FILTERS = {
  search: '',
  memberId: 'all',
  labelId: 'all',
  dueDate: 'any',
  checklist: 'any',
  attachments: 'any'
}

function Board() {
  const { lang } = useLanguage()
  const dispatch = useDispatch()
  // const [board, setBoard] = React.useState(null)
  const card = useSelector(selectCurrentActiveCard)
  const board = useSelector(selectCurrentActiveBoard)
  const { boardId } = useParams()
  const [filters, setFilters] = React.useState(EMPTY_FILTERS)
  const [filteredBoard, setFilteredBoard] = React.useState(null)
  const [viewMode, setViewMode] = React.useState('board')
  const automationRulesRef = React.useRef([])
  const dragSyncTimerRef = React.useRef(null)

  React.useEffect(() => {
    return () => {
      if (dragSyncTimerRef.current) {
        clearTimeout(dragSyncTimerRef.current)
      }
    }
  }, [])

  // Cache nhẹ quy tắc tự động hóa của board để cập nhật lạc quan 0ms khi kéo thả thẻ
  React.useEffect(() => {
    if (!boardId) return
    let active = true
    const loadRules = () => {
      fetchBoardAutomationsApi(boardId)
        .then((data) => {
          if (active && Array.isArray(data)) automationRulesRef.current = data
        })
        .catch(() => {})
    }
    loadRules()
    const onAutomationsUpdated = (e) => {
      if (!e?.detail || e.detail === boardId) loadRules()
    }
    window.addEventListener('qllo:automations-updated', onAutomationsUpdated)
    return () => {
      active = false
      window.removeEventListener('qllo:automations-updated', onAutomationsUpdated)
    }
  }, [boardId])
  React.useEffect(() => {
    // const boardId = '6a6db6b04a357c43f9e82a9f'
    // Call API
    dispatch(fetchBoardDetailsAPI(boardId))
    setFilters(EMPTY_FILTERS)
    setFilteredBoard(null)
    setViewMode('board')
  }, [dispatch, boardId])

  const hasActiveFilters = Object.entries(filters).some(([key, value]) => key === 'search' ? value.trim() : value !== 'all' && value !== 'any')

  React.useEffect(() => {
    if (!boardId || !hasActiveFilters) {
      setFilteredBoard(null)
      return
    }
    fetchFilteredBoardApi(boardId, filters).then(setFilteredBoard)
  }, [boardId, filters, hasActiveFilters])

  React.useEffect(() => {
    // Lắng nghe sự kiện Realtime Socket khi có người join / leave card
    const onReceiveUserJoinedCard = (data) => {
      if (data?.updatedCard) {
        dispatch(updateCardInCurrentActiveBoard(data.updatedCard))
        if (card?._id === data.cardId) {
          dispatch(updateCurrentActiveCard(data.updatedCard))
        }
      }

      if (data.action === 'ADD') {
        toast.info(`${data.user?.displayName || 'Someone'} joined a card!`)
      } else if (data.action === 'REMOVE') {
        toast.info(`${data.user?.displayName || 'Someone'} left a card!`)
      }
    }
    socketIoInstance.on('BE_USER_JOINED_CARD', onReceiveUserJoinedCard)

    return () => {
      socketIoInstance.off('BE_USER_JOINED_CARD', onReceiveUserJoinedCard)
    }
  }, [dispatch, card?._id])

  React.useEffect(() => {
    if (!boardId) return
    // Lắng nghe sự kiện khi có người kéo thả card
    const onDragCard = (data) => {
      if (data && data.columns) {
        dispatch(updateCurrentActiveBoard(data))
      }
    }

    // Lắng nghe sự kiện khi có người kéo thả column
    const onDragColumn = (data) => {
      if (data && data.columns) {
        dispatch(updateCurrentActiveBoard(data))
      }
    }

    socketIoInstance.emit('FE_JOIN_BOARD', boardId)
    socketIoInstance.on('BE_DRAG_CARD', onDragCard)
    socketIoInstance.on('BE_DRAG_COLUMN', onDragColumn)

    return () => {
      socketIoInstance.emit('FE_LEAVE_BOARD', boardId)
      socketIoInstance.off('BE_DRAG_CARD', onDragCard)
      socketIoInstance.off('BE_DRAG_COLUMN', onDragColumn)
    }
  }, [boardId, dispatch])

  // const createdNewColumn = async (newColumn) => {
  // }
  // const createdNewCard = async (newCard) => {
  // }
  const moveColumns = async (dndOrderedColumns) => {
    const dndOrderedColumnsIds = dndOrderedColumns.map(c => c._id)
    const newBoard = { ...board }
    newBoard.columns = dndOrderedColumns
    newBoard.columnOrderIds = dndOrderedColumnsIds
    dispatch(updateCurrentActiveBoard(newBoard))

    socketIoInstance.emit('FE_DRAG_COLUMN', {
      ...newBoard,
      boardId: newBoard._id
    })

    await updateBoardDetaislApi(newBoard._id, { columnOrderIds: dndOrderedColumnsIds })
  }

  // Trường hợp Imuability ở đây là đụng tới giá trị card đang được coi là readOnly (nested Object)
  const moveCards = async (columnId, dndOrderedCards) => {
    const dndOrderedCardsIds = dndOrderedCards.map(c => c._id)
    const newBoard = cloneDeep(board)
    newBoard.columns = newBoard.columns.map(column => {
      if (column._id !== columnId) return column
      return {
        ...column,
        cards: dndOrderedCards,
        cardOrderIds: dndOrderedCardsIds
      }
    })
    dispatch(updateCurrentActiveBoard(newBoard))

    socketIoInstance.emit('FE_DRAG_CARD', {
      ...newBoard,
      boardId: newBoard._id
    })

    await updateColumnDetaislApi(columnId, { cardOrderIds: dndOrderedCardsIds })
  }

  const moveCardBetweenDifferentColumns = async (prevColumnId, nextColumnId, currentCardId, dndOrderedColumns) => {
    if (dragSyncTimerRef.current) {
      clearTimeout(dragSyncTimerRef.current)
      dragSyncTimerRef.current = null
    }

    // Kiểm tra lạc quan quy tắc "Vào cột X -> Đánh dấu hoàn thành" để UI phản hồi tức thì (0ms)
    const matchedAutoRule = automationRulesRef.current.find(r =>
      r?.isActive &&
      r?.triggerType === 'MOVE_TO_COLUMN' &&
      r?.actionType === 'MARK_COMPLETE' &&
      r?.triggerColumnId?.toString() === nextColumnId?.toString()
    )

    const dndOrderedColumnsIds = dndOrderedColumns.map(c => c._id)
    let optimizedColumns = dndOrderedColumns
    let appliedOptimistically = false

    if (matchedAutoRule) {
      optimizedColumns = dndOrderedColumns.map(col => {
        if (col._id !== nextColumnId) return col
        const idx = col.cards.findIndex(c => c._id === currentCardId)
        if (idx === -1 || col.cards[idx]?.isComplete) return col
        appliedOptimistically = true
        const updatedCard = { ...col.cards[idx], isComplete: true, columnId: nextColumnId }
        const remaining = col.cards.filter((_, i) => i !== idx)
        const placeholders = remaining.filter(c => c?.FE_PlaceholderCard)
        const reals = remaining.filter(c => !c?.FE_PlaceholderCard)
        const incomplete = reals.filter(c => !c?.isComplete)
        const completed = reals.filter(c => !!c?.isComplete)
        const nextCards = [...incomplete, ...completed, updatedCard, ...placeholders]
        return {
          ...col,
          cards: nextCards,
          cardOrderIds: nextCards.map(c => c._id)
        }
      })
    }

    const newBoard = { ...board, columns: optimizedColumns, columnOrderIds: dndOrderedColumnsIds }
    dispatch(updateCurrentActiveBoard(newBoard))

    if (appliedOptimistically) {
      window.requestAnimationFrame(() => launchFireworks())
      toast.success(`Tự động hóa "${matchedAutoRule.name}": đã đánh dấu hoàn thành!`)
    }

    // Phát socket 1 lần duy nhất ngay với dữ liệu mới nhất
    socketIoInstance.emit('FE_DRAG_CARD', {
      ...newBoard,
      boardId: newBoard._id
    })

    const prevCardOrderIds = optimizedColumns
      .find(c => c._id === prevColumnId)?.cardOrderIds
      ?.filter(id => !id.includes('-placeholder-card')) || []
    const nextCardOrderIds = optimizedColumns
      .find(c => c._id === nextColumnId)?.cardOrderIds
      ?.filter(id => !id.includes('-placeholder-card')) || []

    try {
      const res = await moveCardtoDifferentColumnApi({
        boardId: board._id,
        currentCardId,
        prevColumnId,
        prevCardOrderIds,
        nextColumnId,
        nextCardOrderIds
      })

      // Nếu server áp dụng rule mà client chưa cache kịp -> đồng bộ ngay
      if (!appliedOptimistically && res?.automation?.applied && res?.card) {
        dispatch(updateCardInCurrentActiveBoard({ ...res.card, columnId: nextColumnId }))
        window.requestAnimationFrame(() => launchFireworks())
        toast.success(`Tự động hóa "${res.automation.ruleName}": đã đánh dấu hoàn thành!`)
      }
    } catch {
      dispatch(fetchBoardDetailsAPI(boardId))
    }
  }
  // const deleteColumn = async (columnId) => {
  // }

  if (!board) {
    return <LoadingPage caption={lang === 'en' ? 'Just a moment ~' : 'Chờ một xíu nhé ~'} />
  }
  return (
    <Container disableGutters maxWidth={false} sx={{
      height: '100vh',
      bgcolor: 'background.default',
      overflow: 'hidden'
    }}>
      {card && < ActiveCard />}
      <AppBar />
      <BoardBar
        board={board}
        filters={filters}
        onApplyFilters={setFilters}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        onCardRestored={() => dispatch(fetchBoardDetailsAPI(boardId))}
      />
      {viewMode === 'board' && (
        <BoardContent
          board={filteredBoard || board}
          isFiltering={hasActiveFilters}
          moveColumns={moveColumns}
          moveCards={moveCards}
          moveCardBetweenDifferentColumns={moveCardBetweenDifferentColumns}
        />
      )}
      {viewMode === 'calendar' && (
        <BoardCalendarView board={filteredBoard || board} />
      )}
      {viewMode === 'timeline' && (
        <BoardTimelineView board={filteredBoard || board} />
      )}
    </Container >
  )
}

export default Board
