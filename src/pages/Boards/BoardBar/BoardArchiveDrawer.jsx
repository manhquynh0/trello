import { useEffect, useMemo, useState } from 'react'
import Box from '@mui/material/Box'
import Drawer from '@mui/material/Drawer'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Skeleton from '@mui/material/Skeleton'
import Tooltip from '@mui/material/Tooltip'
import Stack from '@mui/material/Stack'
import { alpha } from '@mui/material/styles'
import CloseIcon from '@mui/icons-material/Close'
import SearchIcon from '@mui/icons-material/Search'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import RestoreOutlinedIcon from '@mui/icons-material/RestoreOutlined'
import DeleteForeverOutlinedIcon from '@mui/icons-material/DeleteForeverOutlined'
import ViewColumnOutlinedIcon from '@mui/icons-material/ViewColumnOutlined'
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined'
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import {
  fetchArchivedCardsApi,
  restoreCardApi,
  deleteCardPermanentlyApi
} from '~/apis'
import { useLanguage } from '~/i18n'
import { appToast as toast } from '~/utils/toast'
import { confirm } from '~/utils/ConfirmDialog'

function BoardArchiveDrawer({ board, isOpen, onClose, onCardRestored }) {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)

  const [cards, setCards] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [busyCardId, setBusyCardId] = useState(null)

  useEffect(() => {
    if (!isOpen || !board?._id) return
    let active = true
    setLoading(true)
    setSearchQuery('')

    fetchArchivedCardsApi(board._id)
      .then((res) => {
        if (!active) return
        const list = Array.isArray(res) ? res : (res?.cards || [])
        setCards(list)
      })
      .catch(() => {
        if (!active) return
        setCards([])
        toast.error(tr('Không thể tải danh sách thẻ đã lưu trữ!', 'Failed to load archived cards!'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, board?._id])

  const columnTitleMap = useMemo(() => {
    const map = new Map()
    ;(board?.columns || []).forEach((col) => {
      if (col?._id) map.set(col._id.toString(), col.title)
    })
    return map
  }, [board?.columns])

  const filteredCards = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase()
    if (!keyword) return cards
    return cards.filter((card) => (card?.title || '').toLowerCase().includes(keyword))
  }, [cards, searchQuery])

  const getPriorityMeta = (priority) => {
    const normalized = String(priority || '').toUpperCase()
    const map = {
      P0: { color: '#C24136', label: tr('P0 · Khẩn cấp', 'P0 · Critical') },
      P1: { color: '#B8791F', label: tr('P1 · Cao', 'P1 · High') },
      P2: { color: '#3B82F6', label: tr('P2 · Trung bình', 'P2 · Medium') },
      P3: { color: 'text.secondary', label: tr('P3 · Thấp', 'P3 · Low') }
    }
    return map[normalized] || { color: 'text.secondary', label: priority }
  }

  const formatArchivedDate = (value) => {
    if (!value) return tr('Không rõ ngày', 'Unknown date')
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return tr('Không rõ ngày', 'Unknown date')
    return date.toLocaleDateString(lang === 'en' ? 'en-US' : 'vi-VN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  const handleRestore = async (card) => {
    if (!card?._id || busyCardId) return
    setBusyCardId(card._id)
    try {
      await restoreCardApi(card._id)
      setCards((prev) => prev.filter((item) => item._id !== card._id))
      onCardRestored?.()
      toast.success(tr('Khôi phục thẻ thành công!', 'Card restored successfully!'))
    } catch {
      // Lỗi chi tiết (vd: đạt giới hạn 10 thẻ/cột hoặc cột gốc không còn) đã được axios interceptor hiển thị
    } finally {
      setBusyCardId(null)
    }
  }

  const handleDeletePermanently = async (card) => {
    if (!card?._id || busyCardId) return
    const result = await confirm(
      tr(
        `Bạn có chắc muốn xóa vĩnh viễn thẻ "${card.title}"?`,
        `Are you sure you want to permanently delete "${card.title}"?`
      ),
      tr('Xóa vĩnh viễn', 'Delete permanently')
    )
    if (!result.isConfirmed) return

    setBusyCardId(card._id)
    try {
      await deleteCardPermanentlyApi(card._id)
      setCards((prev) => prev.filter((item) => item._id !== card._id))
      toast.success(tr('Đã xóa thẻ vĩnh viễn!', 'Card deleted permanently!'))
    } catch {
      toast.error(tr('Xóa thẻ thất bại!', 'Failed to delete card!'))
    } finally {
      setBusyCardId(null)
    }
  }

  return (
    <Drawer
      anchor="right"
      open={Boolean(isOpen)}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: 400,
          maxWidth: '92vw',
          bgcolor: (theme) => theme.palette.obsidian.card,
          backgroundImage: 'none',
          borderLeft: (theme) => `1px solid ${theme.palette.obsidian.border}`,
          boxShadow: (theme) => theme.palette.obsidian.shadowModal,
          display: 'flex',
          flexDirection: 'column'
        }
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 2.5,
          py: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: (theme) => `1px solid ${theme.palette.obsidian.border}`
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Inventory2OutlinedIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
          <Typography sx={{ fontWeight: 600, fontSize: '1rem', color: 'text.primary' }}>
            {tr('Kho lưu trữ thẻ', 'Archived Cards')}
          </Typography>
          {!loading && (
            <Chip
              size="small"
              label={cards.length}
              sx={{
                height: 22,
                fontSize: '0.75rem',
                fontWeight: 600,
                bgcolor: (theme) => theme.palette.obsidian.chip,
                color: 'text.secondary',
                border: (theme) => `1px solid ${theme.palette.obsidian.border}`
              }}
            />
          )}
        </Box>
        <IconButton
          size="small"
          onClick={onClose}
          aria-label={tr('Đóng', 'Close')}
          sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Search */}
      <Box sx={{ px: 2.5, pt: 2, pb: 1.5 }}>
        <TextField
          fullWidth
          size="small"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={tr('Tìm thẻ theo tiêu đề...', 'Search cards by title...')}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
              </InputAdornment>
            ),
            endAdornment: searchQuery ? (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => setSearchQuery('')}
                  aria-label={tr('Xóa tìm kiếm', 'Clear search')}
                >
                  <CloseIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </InputAdornment>
            ) : null
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              bgcolor: (theme) => theme.palette.obsidian.soft,
              fontSize: '0.875rem',
              '& fieldset': {
                borderColor: (theme) => theme.palette.obsidian.border
              },
              '&:hover fieldset': {
                borderColor: (theme) => theme.palette.obsidian.borderStrong
              }
            }
          }}
        />
      </Box>

      {/* List */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 2.5, pb: 2.5 }}>
        {loading ? (
          <Stack spacing={1.5}>
            {[0, 1, 2, 3].map((idx) => (
              <Box
                key={idx}
                sx={{
                  p: 1.75,
                  borderRadius: '14px',
                  bgcolor: (theme) => theme.palette.obsidian.soft,
                  border: (theme) => `1px solid ${theme.palette.obsidian.border}`
                }}
              >
                <Skeleton variant="text" width="75%" height={22} />
                <Skeleton variant="text" width="52%" height={18} sx={{ mt: 0.5 }} />
                <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
                  <Skeleton variant="rounded" width={92} height={30} sx={{ borderRadius: '999px' }} />
                  <Skeleton variant="rounded" width={116} height={30} sx={{ borderRadius: '999px' }} />
                </Box>
              </Box>
            ))}
          </Stack>
        ) : filteredCards.length === 0 ? (
          <Box
            sx={{
              py: 8,
              px: 2,
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1.25
            }}
          >
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: (theme) => theme.palette.obsidian.soft,
                border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                color: 'text.secondary'
              }}
            >
              <Inventory2OutlinedIcon />
            </Box>
            <Typography sx={{ fontWeight: 600, fontSize: '0.95rem', color: 'text.primary' }}>
              {cards.length === 0
                ? tr('Chưa có thẻ nào được lưu trữ', 'No archived cards yet')
                : tr('Không tìm thấy thẻ phù hợp', 'No matching archived cards')}
            </Typography>
            <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', maxWidth: 260 }}>
              {cards.length === 0
                ? tr(
                  'Các thẻ bạn lưu trữ sẽ xuất hiện tại đây để khôi phục hoặc xóa vĩnh viễn.',
                  'Cards you archive will appear here so you can restore or delete them permanently.'
                )
                : tr(
                  'Thử tìm bằng từ khóa khác để xem kết quả.',
                  'Try a different search keyword.'
                )}
            </Typography>
          </Box>
        ) : (
          <Stack spacing={1.5}>
            {filteredCards.map((card) => {
              const columnTitle =
                columnTitleMap.get(card?.columnId?.toString()) ||
                tr('Cột không xác định', 'Unknown column')
              const priorityMeta = card?.priority ? getPriorityMeta(card.priority) : null
              const hasEstimate =
                card?.estimatedHours !== undefined &&
                card?.estimatedHours !== null &&
                card?.estimatedHours !== ''
              const isBusy = busyCardId === card._id

              return (
                <Box
                  key={card._id}
                  sx={{
                    p: 1.75,
                    borderRadius: '14px',
                    bgcolor: (theme) => theme.palette.obsidian.soft,
                    border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                    transition: 'border-color 0.15s ease',
                    '&:hover': {
                      borderColor: (theme) => theme.palette.obsidian.borderStrong
                    }
                  }}
                >
                  {/* Title + Priority dot */}
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                    {priorityMeta && (
                      <Tooltip title={`${tr('Độ ưu tiên', 'Priority')}: ${priorityMeta.label}`} placement="top">
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            bgcolor: priorityMeta.color,
                            mt: '7px',
                            flexShrink: 0
                          }}
                        />
                      </Tooltip>
                    )}
                    <Typography
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        color: 'text.primary',
                        lineHeight: 1.4,
                        wordBreak: 'break-word'
                      }}
                    >
                      {card.title}
                    </Typography>
                  </Box>

                  {/* Metadata */}
                  <Box
                    sx={{
                      mt: 1,
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      gap: 1.25,
                      color: 'text.secondary',
                      fontSize: '0.75rem'
                    }}
                  >
                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                      <ViewColumnOutlinedIcon sx={{ fontSize: 14 }} />
                      <Typography component="span" sx={{ fontSize: 'inherit', color: 'inherit' }}>
                        {columnTitle}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                      <CalendarTodayOutlinedIcon sx={{ fontSize: 13 }} />
                      <Typography component="span" sx={{ fontSize: 'inherit', color: 'inherit' }}>
                        {formatArchivedDate(card.updatedAt)}
                      </Typography>
                    </Box>

                    {hasEstimate && (
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4 }}>
                        <AccessTimeOutlinedIcon sx={{ fontSize: 14 }} />
                        <Typography component="span" sx={{ fontSize: 'inherit', color: 'inherit', fontWeight: 500 }}>
                          {card.estimatedHours}h
                        </Typography>
                      </Box>
                    )}
                  </Box>

                  {/* Actions */}
                  <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      disabled={isBusy}
                      startIcon={<RestoreOutlinedIcon sx={{ fontSize: '16px !important' }} />}
                      onClick={() => handleRestore(card)}
                      sx={{
                        borderRadius: '999px',
                        fontSize: '0.78rem',
                        px: 1.5,
                        py: 0.45,
                        borderColor: (theme) => theme.palette.obsidian.borderStrong,
                        color: 'text.primary',
                        '&:hover': {
                          bgcolor: (theme) => theme.palette.obsidian.chipHover,
                          borderColor: (theme) => theme.palette.obsidian.borderStrong
                        }
                      }}
                    >
                      {tr('Khôi phục', 'Restore')}
                    </Button>
                    <Button
                      size="small"
                      variant="text"
                      disabled={isBusy}
                      startIcon={<DeleteForeverOutlinedIcon sx={{ fontSize: '16px !important' }} />}
                      onClick={() => handleDeletePermanently(card)}
                      sx={{
                        borderRadius: '999px',
                        fontSize: '0.78rem',
                        px: 1.5,
                        py: 0.45,
                        color: 'error.main',
                        '&:hover': {
                          bgcolor: (theme) => alpha(theme.palette.error.main, 0.1)
                        }
                      }}
                    >
                      {tr('Xóa vĩnh viễn', 'Delete permanently')}
                    </Button>
                  </Box>
                </Box>
              )
            })}
          </Stack>
        )}
      </Box>
    </Drawer>
  )
}

export default BoardArchiveDrawer
