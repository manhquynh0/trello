
import Card from '@mui/material/Card'
import CardMedia from '@mui/material/CardMedia'
import CardContent from '@mui/material/CardContent'
import CardActions from '@mui/material/CardActions'
import Typography from '@mui/material/Typography'
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined'
import AttachmentOutlinedIcon from '@mui/icons-material/AttachmentOutlined'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import Checkbox from '@mui/material/Checkbox'
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCardDetailsAPI, updateCurrentActiveCard } from '~/redux/activeCard/activeCardSlice'
import { selectCurrentActiveBoard, updateCardInCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'
import { updateCardDetaislApi } from '~/apis'
import { appToast as toast } from '~/utils/toast'
import { launchFireworks } from '~/utils/confetti'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Avatar from '@mui/material/Avatar'
import AvatarGroup from '@mui/material/AvatarGroup'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import CheckBoxOutlinedIcon from '@mui/icons-material/CheckBoxOutlined'
import LinearProgress from '@mui/material/LinearProgress'
import { useLanguage } from '~/i18n'

const PRIORITY_META = {
  P0: { color: '#C24136', vi: 'Khẩn cấp', en: 'Critical' },
  P1: { color: '#B8791F', vi: 'Cao', en: 'High' },
  P2: { color: '#3B82F6', vi: 'Trung bình', en: 'Medium' },
  P3: { color: 'text.secondary', vi: 'Thấp', en: 'Low' }
}
function Cards({ card }) {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const dispatch = useDispatch()
  const board = useSelector(selectCurrentActiveBoard)

  const isComplete = Boolean(card?.isComplete)
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card?._id,
    data: { ...card },
    disabled: !!card?.FE_PlaceholderCard
  })

  const dndKitColumnStyles = {
    touchAction: 'none',
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : undefined
  }
  const isActiveLabel = card?.labels?.filter(label => label.isActive === true)
  const dueDate = card?.dueDate || card?.dueDateAt || card?.deadline
  const cardMembers = (card?.memberIds || []).map(member => {
    if (typeof member === 'object') return member
    return board?.FE_allUser?.find(user => user._id === member) || { _id: member }
  })
  const formatMember = (member, index) => {
    const name = typeof member === 'object' ? (member.displayName || member.username || member.email || '') : ''
    return { name, initials: name ? name.slice(0, 2).toUpperCase() : String(index + 1) }
  }
  const totalChecklistItems = (card?.checkList || []).reduce((sum, cl) => sum + (cl?.subItems?.length || 0), 0)
  const doneChecklistItems = (card?.checkList || []).reduce(
    (sum, cl) => sum + (cl?.subItems?.filter(item => item.isSuccess).length || 0),
    0
  )
  const hasChecklist = !!card?.checkList?.length || totalChecklistItems > 0
  const isChecklistAllDone = totalChecklistItems > 0 && doneChecklistItems === totalChecklistItems
  const checklistPct = totalChecklistItems ? Math.round((doneChecklistItems / totalChecklistItems) * 100) : 0
  const hasEstimatedHours = card?.estimatedHours !== null && card?.estimatedHours !== undefined
  const priorityInfo = card?.priority ? PRIORITY_META[card.priority] : null

  const ShouldShowCardActions = () => {
    return !!card?.memberIds?.length || !!card?.comments?.length || !!card?.attachments?.length || !!card?.description?.length || hasChecklist || !!card?.priority || hasEstimatedHours
  }
  const setActiveCard = () => {
    // 1. Cập nhật card tạm thời vào redux để mở Modal ngay tức thì cho giao diện mượt
    dispatch(updateCurrentActiveCard(card))
    // 2. Đồng thời gọi API fetchCardDetailsAPI để lấy dữ liệu mới nhất (bao gồm cả mảng members được populate từ backend)
    dispatch(fetchCardDetailsAPI(card._id))
  }

  const handleToggleComplete = async (event) => {
    event.stopPropagation()
    const nextIsComplete = event.target.checked
    const prevSnapshot = { ...card, isComplete }

    if (nextIsComplete) {
      const rect = event.currentTarget?.getBoundingClientRect?.()
      launchFireworks(
        rect ? rect.left + rect.width / 2 : event.clientX,
        rect ? rect.top + rect.height / 2 : event.clientY
      )
    }

    // Optimistic update: cập nhật UI & đẩy card xuống cuối cột ngay lập tức
    dispatch(updateCardInCurrentActiveBoard({ ...card, isComplete: nextIsComplete }))

    try {
      const updatedCard = await updateCardDetaislApi(card._id, { isComplete: nextIsComplete })
      dispatch(updateCardInCurrentActiveBoard(updatedCard))
    } catch {
      dispatch(updateCardInCurrentActiveBoard(prevSnapshot))
      toast.error(tr('Cập nhật trạng thái thẻ thất bại!', 'Failed to update card status!'))
    }
  }

  return (
    <Card
      onClick={setActiveCard}
      ref={setNodeRef}
      style={dndKitColumnStyles}
      {...attributes}
      {...listeners}

      sx={{
        userSelect: 'none',
        display: card?.FE_PlaceholderCard ? 'none' : 'block',
        flexShrink: 0,
        minHeight: 'fit-content',
        overflow: 'hidden',
        bgcolor: isComplete ? 'obsidian.soft' : 'obsidian.card',
        border: (theme) => `1px solid ${isDragging ? theme.palette.obsidian.borderStrong : theme.palette.obsidian.border}`,
        borderRadius: '16px',
        width: '100%',
        opacity: isDragging ? 0.5 : (isComplete ? 0.86 : 1),
        boxShadow: (theme) => theme.palette.obsidian.shadowCard,
        transition: isDragging ? 'none' : 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease, opacity 0.18s ease',
        cursor: 'pointer',
        '&:hover': isDragging ? {} : {
          borderColor: (theme) => theme.palette.obsidian.borderStrong,
          opacity: 1,
          transform: 'translateY(-1px)',
          boxShadow: (theme) => theme.palette.obsidian.shadowCardHover
        }
      }}
    >
      {card?.cover && (
        <CardMedia
          component="img"
          image={card.cover}
          alt={card.title}
          sx={{
            height: 156,
            objectFit: 'cover',
            borderBottom: (theme) => `1px solid ${theme.palette.obsidian.border}`
          }}
        />
      )}
      {isActiveLabel?.length > 0 && (
        <Box sx={{ px: 1.5, pt: 1.25, pb: 0.25 }}>
          <Stack
            direction="row"
            spacing={0.75}
            flexWrap="wrap"
            useFlexGap
          >
            {isActiveLabel?.map(item => (
              <Chip
                key={item._id}
                size="small"
                icon={
                  <Box
                    component="span"
                    sx={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      bgcolor: item.color || 'text.secondary',
                      ml: '7px !important',
                      flexShrink: 0
                    }}
                  />
                }
                label={item.name}
                sx={{
                  bgcolor: 'obsidian.chip',
                  color: 'text.primary',
                  border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                  height: 22,
                  fontSize: '0.6875rem',
                  fontWeight: 500,
                  borderRadius: '999px',
                  cursor: 'pointer',
                  transition: 'background-color 0.15s ease, border-color 0.15s ease',
                  '& .MuiChip-label': {
                    px: 1,
                    pl: 0.75
                  },
                  '&:hover': {
                    bgcolor: 'obsidian.chipHover',
                    borderColor: (theme) => theme.palette.obsidian.borderStrong
                  }
                }}
              />
            ))}
          </Stack>
        </Box>
      )}
      <CardContent sx={{ gap: 1, px: 1.5, pt: 1.15, pb: 1.15, '&:last-child': { pb: 1.15 } }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            '&:hover .checkbox-card': {
              opacity: 1,
              width: '28px',
              marginRight: '5px'
            }
          }}
        >
          <Tooltip title={isComplete ? tr('Đánh dấu chưa hoàn thành', 'Mark as incomplete') : tr('Đánh dấu hoàn thành', 'Mark as complete')} placement="top">
            <Checkbox
              className="checkbox-card"
              data-no-dnd="true"
              checked={isComplete}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              onChange={handleToggleComplete}
              icon={<RadioButtonUncheckedIcon sx={{ fontSize: '18px !important' }} />}
              checkedIcon={<CheckCircleIcon sx={{ fontSize: '18px !important' }} />}
              size="small"
              sx={{
                p: 0.35,
                opacity: isComplete ? 1 : 0,
                width: isComplete ? '26px' : 0,
                marginRight: isComplete ? '6px' : 0,
                color: 'text.secondary',
                transform: isComplete ? 'scale(1)' : 'scale(0.85)',
                overflow: 'hidden',
                flexShrink: 0,
                transition: 'opacity 0.18s ease, width 0.18s ease, margin-right 0.18s ease, transform 0.18s ease',
                '&.Mui-checked': {
                  opacity: 1,
                  color: 'success.main',
                  transform: 'scale(1)',
                  width: '26px',
                  marginRight: '6px'
                }
              }}
            />
          </Tooltip>
          <Typography
            variant="body2"
            data-no-dnd="true"
            sx={{
              color: isComplete ? 'text.disabled' : 'text.primary',
              fontSize: '0.84375rem',
              lineHeight: 1.45,
              fontWeight: 500,
              textDecoration: isComplete ? 'line-through' : 'none',
              transition: 'color 0.2s ease-in-out'
            }}

          >
            {card?.title}
          </Typography>
          {/* <Tooltip title="More" placement="top">
          </Tooltip> */}

        </Box>

      </CardContent>
      {(ShouldShowCardActions() || dueDate) && <CardActions disableSpacing sx={{ px: 1.5, pt: 0, pb: 1.25, minHeight: 28, justifyContent: 'space-between', flexWrap: 'wrap', gap: 0.75 }}>
        {!!cardMembers.length && <AvatarGroup max={3} sx={{ '& .MuiAvatar-root': { width: 22, height: 22, fontSize: 10, border: (theme) => `1.5px solid ${theme.palette.obsidian.card}`, bgcolor: 'obsidian.chip', color: 'text.primary' } }}>
          {cardMembers.map((member, index) => {
            const display = formatMember(member, index)
            return <Avatar key={member._id} alt={display.name} src={member?.avatar || 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTR_yi80uKEijqvut7Wq4j66q7Pgva_tQAgzPaBlSTDB0nsMvnfuR0e9g0E34yBoJJxntHaFAFWOUA7yAbaU22tZ3qOwI_BYQl65mHo7tNe&s=10'}>{display.initials}</Avatar>
          })}
        </AvatarGroup>}
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, color: 'text.secondary', ml: 'auto' }}>
          {card?.priority && (
            <Tooltip title={priorityInfo ? `${card.priority} · ${tr(priorityInfo.vi, priorityInfo.en)}` : card.priority} placement="top">
              <Chip
                size="small"
                icon={
                  <Box
                    component="span"
                    sx={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      bgcolor: priorityInfo?.color || 'text.secondary',
                      ml: '6px !important',
                      flexShrink: 0
                    }}
                  />
                }
                label={card.priority}
                sx={{
                  height: 20,
                  bgcolor: 'obsidian.chip',
                  color: 'text.primary',
                  border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                  fontSize: '0.6875rem',
                  fontWeight: 600,
                  borderRadius: '999px',
                  '& .MuiChip-label': {
                    px: 0.85,
                    pl: 0.6
                  }
                }}
              />
            </Tooltip>
          )}
          {hasEstimatedHours && (
            <Tooltip title={tr('Giờ ước tính', 'Estimated hours')} placement="top">
              <Box sx={{ display: 'flex', alignItems: 'center', fontSize: '0.75rem' }}>
                <AccessTimeOutlinedIcon sx={{ fontSize: '14px !important', mr: 0.35 }} />
                {card.estimatedHours}h
              </Box>
            </Tooltip>
          )}
          {dueDate && <Box sx={{ display: 'flex', alignItems: 'center', fontSize: '0.75rem' }}><CalendarMonthOutlinedIcon sx={{ fontSize: '14px !important', mr: 0.35 }} />{new Date(dueDate).toLocaleDateString(lang === 'en' ? 'en-US' : 'vi-VN')}</Box>}
          {hasChecklist && (
            <Tooltip title={tr('Tiến độ checklist', 'Checklist progress')} placement="top">
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                fontSize: '0.75rem',
                fontWeight: isChecklistAllDone ? 600 : 400,
                color: isChecklistAllDone ? 'success.main' : 'text.secondary'
              }}>
                <CheckBoxOutlinedIcon sx={{ fontSize: '14px !important', mr: 0.35 }} />
                {doneChecklistItems}/{totalChecklistItems}
              </Box>
            </Tooltip>
          )}
          {!!card?.attachments?.length && <Box sx={{ display: 'flex', alignItems: 'center', fontSize: '0.75rem' }}><AttachmentOutlinedIcon sx={{ fontSize: '14px !important', mr: 0.35 }} />{card.attachments.length}</Box>}
          {!!card?.comments?.length && <Box sx={{ display: 'flex', alignItems: 'center', fontSize: '0.75rem' }}><ChatOutlinedIcon sx={{ fontSize: '14px !important', mr: 0.35 }} />{card.comments.length}</Box>}
        </Box>
      </CardActions>}
      {totalChecklistItems > 0 && (
        <LinearProgress
          variant="determinate"
          value={checklistPct}
          sx={{
            height: 3,
            bgcolor: 'obsidian.chip',
            '& .MuiLinearProgress-bar': {
              bgcolor: isChecklistAllDone ? 'success.main' : 'text.secondary'
            }
          }}
        />
      )}

    </Card>
  )
}
export default Cards
