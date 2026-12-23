import { useEffect, useState, useCallback } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Skeleton from '@mui/material/Skeleton'
import { useSelector, useDispatch } from 'react-redux'
import { fetchMyCalendarCardsApi } from '~/apis'
import BoardCalendarView from '~/pages/Boards/BoardViews/BoardCalendarView'
import ActiveCard from '~/components/Modal/ActiveCard/ActiveCard'
import { selectCurrentActiveCard, updateCurrentActiveCard } from '~/redux/activeCard/activeCardSlice'
import { useLanguage } from '~/i18n'

function PersonalCalendarTab() {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const dispatch = useDispatch()
  const activeCard = useSelector(selectCurrentActiveCard)
  const [cards, setCards] = useState([])
  const [loading, setLoading] = useState(true)

  const loadMyCards = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchMyCalendarCardsApi()
      setCards(Array.isArray(data) ? data : [])
    } catch {
      setCards([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadMyCards()
  }, [loadMyCards])

  // Khi thẻ đang mở trong ActiveCard modal được chỉnh sửa hoặc lưu trữ -> đồng bộ ngay vào lịch cá nhân
  useEffect(() => {
    if (!activeCard?._id) return
    setCards((prev) => {
      if (activeCard._destroy) {
        return prev.filter((c) => c._id !== activeCard._id)
      }
      const idx = prev.findIndex((c) => c._id === activeCard._id)
      if (idx === -1) return prev
      const updated = {
        ...prev[idx],
        ...activeCard,
        boardTitle: activeCard.boardTitle ?? prev[idx].boardTitle,
        columnTitle: activeCard.columnTitle ?? prev[idx].columnTitle
      }
      const next = [...prev]
      next[idx] = updated
      return next
    })
  }, [activeCard])

  const handleCardUpdated = useCallback((updatedCard) => {
    if (!updatedCard?._id) return
    setCards((prev) => prev.map((c) => (c._id === updatedCard._id ? { ...c, ...updatedCard } : c)))
    if (activeCard?._id === updatedCard._id) {
      dispatch(updateCurrentActiveCard({ ...activeCard, ...updatedCard }))
    }
  }, [activeCard, dispatch])

  if (loading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Skeleton variant="rounded" height={52} sx={{ borderRadius: '18px' }} />
        <Skeleton variant="rounded" height={540} sx={{ borderRadius: '22px' }} />
      </Box>
    )
  }

  return (
    <Box sx={{ width: '100%' }}>
      {activeCard && <ActiveCard />}
      <Box sx={{ mb: 1.5 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'text.primary' }}>
          {tr('Lịch cá nhân', 'My Calendar')}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {tr(
            'Tất cả thẻ được giao cho bạn trên mọi bảng — kéo thả trực tiếp để đổi ngày, đổi giờ hoặc kéo mép dưới để đổi thời lượng.',
            'All cards assigned to you across every board — drag directly to change day, time, or resize the bottom edge for duration.'
          )}
        </Typography>
      </Box>
      <BoardCalendarView
        cardsOverride={cards}
        personalMode
        defaultViewMode="week"
        onCardUpdated={handleCardUpdated}
      />
    </Box>
  )
}

export default PersonalCalendarTab
