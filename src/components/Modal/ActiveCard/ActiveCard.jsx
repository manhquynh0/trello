
import Box from '@mui/material/Box'
import Modal from '@mui/material/Modal'
import Typography from '@mui/material/Typography'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import CancelIcon from '@mui/icons-material/Cancel'
import Grid from '@mui/material/Unstable_Grid2'
import Stack from '@mui/material/Stack'
import Divider from '@mui/material/Divider'
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined'
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined'
import TaskAltOutlinedIcon from '@mui/icons-material/TaskAltOutlined'
import WatchLaterOutlinedIcon from '@mui/icons-material/WatchLaterOutlined'
import AttachFileOutlinedIcon from '@mui/icons-material/AttachFileOutlined'
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined'
import AutoFixHighOutlinedIcon from '@mui/icons-material/AutoFixHighOutlined'
import AspectRatioOutlinedIcon from '@mui/icons-material/AspectRatioOutlined'
import AddToDriveOutlinedIcon from '@mui/icons-material/AddToDriveOutlined'
import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined'
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined'
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined'
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined'
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined'
import SubjectRoundedIcon from '@mui/icons-material/SubjectRounded'
import DvrOutlinedIcon from '@mui/icons-material/DvrOutlined'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import LinearProgress from '@mui/material/LinearProgress'
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined'
import CheckRoundedIcon from '@mui/icons-material/CheckRounded'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked'
import TextFieldsIcon from '@mui/icons-material/TextFields'
import NumbersIcon from '@mui/icons-material/Numbers'
import CheckBoxOutlinedIcon from '@mui/icons-material/CheckBoxOutlined'
import LinkIcon from '@mui/icons-material/Link'

import ToggleFocusInput from '~/components/Form/ToggleFocusInput'
import VisuallyHiddenInput from '~/components/Form/VisuallyHiddenInput'
import { singleFileValidator } from '~/utils/validators'
import { launchFireworks } from '~/utils/confetti'
import { appToast as toast } from '~/utils/toast'
import CardUserGroup from './CardUserGroup'
import CardDescriptionMdEditor from './CardDescriptionMdEditor'
import CardActivitySection from './CardActivitySection'
import { clearCurrentActiveCard, selectCurrentActiveCard, updateCurrentActiveCard } from '~/redux/activeCard/activeCardSlice'
import { fetchBoardDetailsAPI, updateCardInCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { updateCardDetaislApi, updateChecklistItem, archiveCardApi } from '~/apis'
import { socketIoInstance } from '~/socketClient'
import { styled } from '@mui/material/styles'
import { useDispatch, useSelector } from 'react-redux'
import { useEffect } from 'react'
import { useLanguage } from '~/i18n'
import { usePopover } from '~/customHooks/usePopover'
import CardLabelsPopover from './PopoverCard/CardLabelsPopover'
import CardChecklistPopover from './PopoverCard/CardChecklistPopover'
import CardAttachmentPopover from './PopoverCard/CardAttachmentPopover'
import CardDatesPopover from './PopoverCard/CardDatesPopover'
import CardCustomFieldsPopover from './PopoverCard/CardCustomFieldsPopover'
import { confirm } from '~/utils/ConfirmDialog'
const SidebarItem = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '9px',
  cursor: 'pointer',
  fontSize: '13.5px',
  fontWeight: 500,
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.obsidian.chip,
  border: `1px solid ${theme.palette.obsidian.border}`,
  padding: '8px 14px',
  borderRadius: '999px',
  transition: 'background-color 0.15s ease, border-color 0.15s ease, opacity 0.15s ease',
  '&:hover': {
    backgroundColor: theme.palette.obsidian.chipHover,
    borderColor: theme.palette.obsidian.borderStrong,
    '&.active': {
      color: theme.palette.primary.contrastText,
      backgroundColor: theme.palette.primary.main,
      borderColor: theme.palette.primary.main,
      opacity: 0.9
    }
  },
  '&.active': {
    color: theme.palette.primary.contrastText,
    backgroundColor: theme.palette.primary.main,
    borderColor: theme.palette.primary.main
  }
}))

const PRIORITY_META = {
  P0: { color: '#C24136', vi: 'Khẩn cấp', en: 'Critical' },
  P1: { color: '#B8791F', vi: 'Cao', en: 'High' },
  P2: { color: '#3B82F6', vi: 'Trung bình', en: 'Medium' },
  P3: { color: 'text.secondary', vi: 'Thấp', en: 'Low' }
}

const renderCustomFieldIcon = (type) => {
  switch (type) {
  case 'number':
    return <NumbersIcon sx={{ fontSize: '15px !important' }} />
  case 'checkbox':
    return <CheckBoxOutlinedIcon sx={{ fontSize: '15px !important' }} />
  case 'date':
    return <CalendarMonthOutlinedIcon sx={{ fontSize: '15px !important' }} />
  case 'url':
    return <LinkIcon sx={{ fontSize: '15px !important' }} />
  default:
    return <TextFieldsIcon sx={{ fontSize: '15px !important' }} />
  }
}

const renderCustomFieldValue = (field, lang, tr) => {
  if (field.type === 'checkbox') {
    return (
      <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: field.value ? 'success.main' : 'text.secondary' }}>
        {field.value ? tr('Có', 'Yes') : tr('Không', 'No')}
      </Typography>
    )
  }
  if (field.type === 'date') {
    const parsed = field.value ? new Date(field.value) : null
    const formatted = parsed && !Number.isNaN(parsed.getTime())
      ? parsed.toLocaleDateString(lang === 'en' ? 'en-US' : 'vi-VN')
      : '—'
    return <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: 'text.primary' }}>{formatted}</Typography>
  }
  if (field.type === 'url') {
    const urlText = typeof field.value === 'string' ? field.value.trim() : ''
    const isSafeHttp = /^https?:\/\//i.test(urlText)
    if (isSafeHttp) {
      return (
        <Typography
          component="a"
          href={urlText}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          sx={{
            display: 'block',
            fontSize: 13.5,
            fontWeight: 600,
            color: 'primary.main',
            textDecoration: 'underline',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}
        >
          {urlText}
        </Typography>
      )
    }
    return (
      <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: urlText ? 'text.primary' : 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {urlText || '—'}
      </Typography>
    )
  }
  const hasVal = field.value !== null && field.value !== undefined && field.value !== ''
  return (
    <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: hasVal ? 'text.primary' : 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
      {hasVal ? String(field.value) : '—'}
    </Typography>
  )
}

/**
 * Note: Modal là một low-component mà bọn MUI sử dụng bên trong những thứ như Dialog,
 * Drawer, Menu, Popover. Ở đây dĩ nhiên chúng ta có thể sử dụng Dialog cũng không thành vấn đề gì,
 * nhưng sẽ sử dụng Modal để dễ linh hoạt tùy biến giao diện từ con số 0 cho phù hợp với mọi nhu cầu nhé.
 */
function ActiveCard() {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const dispatch = useDispatch()
  const card = useSelector(selectCurrentActiveCard)
  const currentUser = useSelector(selectCurrentUser)

  // Mở Popover attachment
  const { anchorPopoverElement: anchorAttachment, isOpenPopover: isOpenAttachment, handleTogglePopover: handleToggleAttachment } = usePopover()
  const { anchorPopoverElement: anchorLabel, isOpenPopover: isOpenLabel, handleTogglePopover: handleToggleLabel } = usePopover()
  const { anchorPopoverElement: anchorChecklist, isOpenPopover: isOpenChecklist, handleTogglePopover: handleToggleChecklist } = usePopover()
  const { anchorPopoverElement: anchorDate, isOpenPopover: isOpenDate, handleTogglePopover: handleToggleDate } = usePopover()
  const { anchorPopoverElement: anchorCustomField, isOpenPopover: isOpenCustomField, handleTogglePopover: handleToggleCustomField } = usePopover()

  const attachmentPopoverId = isOpenAttachment ? 'attachment-popover' : undefined
  const labelPopoverId = isOpenLabel ? 'label-popover' : undefined
  const checklistPopoverId = isOpenChecklist ? 'checklist-popover' : undefined
  const datePopoverId = isOpenDate ? 'date-popover' : undefined
  const customFieldPopoverId = isOpenCustomField ? 'custom-field-popover' : undefined

  // Kiểm tra xem currentUser đã là member của Card hay chưa
  const isCurrentUserCardMember = card?.memberIds?.includes(currentUser?._id)

  const handleCloseModal = () => {
    dispatch(clearCurrentActiveCard())
  }
  const callAPI = async (updateData) => {
    const updatedCard = await updateCardDetaislApi(card._id, updateData)
    const mergedCard = {
      ...card,
      ...updatedCard,
      labels: updatedCard.labels ?? card.labels,
      members: updatedCard.members ?? card.members,
      activities: updatedCard.activities ?? card.activities
    }
    dispatch(updateCurrentActiveCard(mergedCard))
    dispatch(updateCardInCurrentActiveBoard(mergedCard))
    return mergedCard
  }
  const handleToggleChecklistItem = async (checklistId, itemId, isSuccess) => {
    try {
      const updatedCard = await updateChecklistItem(card._id, checklistId, itemId, { isSuccess })
      const mergedCard = {
        ...card,
        ...updatedCard,
        labels: updatedCard.labels ?? card.labels,
        members: updatedCard.members ?? card.members,
        activities: updatedCard.activities ?? card.activities
      }
      dispatch(updateCurrentActiveCard(mergedCard))
      dispatch(updateCardInCurrentActiveBoard(mergedCard))
      if (updatedCard?.columnId && updatedCard.columnId !== card.columnId) {
        if (card?.boardId) {
          dispatch(fetchBoardDetailsAPI(card.boardId))
        }
        toast.info(tr('Checklist hoàn tất — thẻ đã tự động chuyển cột!', 'Checklist completed — card automatically moved to another column!'))
      }
    } catch {
      toast.error(tr('Không thể cập nhật trạng thái công việc', 'Could not update task status'))
    }
  }
  const onToggleCompleteCard = (event) => {
    const nextIsComplete = !card?.isComplete
    if (nextIsComplete) {
      const rect = event?.currentTarget?.getBoundingClientRect?.()
      launchFireworks(
        rect ? rect.left + rect.width / 2 : undefined,
        rect ? rect.top + rect.height / 2 : undefined
      )
    }
    callAPI({ isComplete: nextIsComplete })
  }
  const onUpdateCardTitle = async (newTitle) => {
    callAPI({
      title: newTitle.trim()
    })
  }
  const onUpdateCardDescription = async (newDes) => {
    callAPI({
      description: newDes
    })
  }
  const onUploadCardCover = (event) => {
    const error = singleFileValidator(event.target?.files[0])
    if (error) {
      toast.error(error)
      return
    }
    let reqData = new FormData()
    reqData.append('cardCover', event.target?.files[0])

    toast.promise(
      callAPI(reqData).finally(() => event.target.value = ''), {
        pending: tr('Đang cập nhật...', 'Updating...')
      }
    )

    // Gọi API...
  }
  const onUpdateComment = async (commentToAdd) => {
    await callAPI({ commentToAdd })

  }
  const onUpdateCardMember = (incomingMemberInfo) => {
    callAPI({ incomingMemberInfo }).then((updatedCard) => {
      // Bắn sự kiện Socket Realtime thông báo khi có user Join / Leave Card
      socketIoInstance.emit('FE_USER_JOINED_CARD', {
        cardId: card._id,
        user: currentUser,
        action: incomingMemberInfo.action,
        updatedCard
      })
    })
  }

  useEffect(() => {
    // Lắng nghe sự kiện BE_USER_JOINED_CARD từ Server gửi về cho các client khác
    const onReceiveUserJoinedCard = (data) => {
      // Cập nhật giao diện realtime cho người khác đang mở Card hoặc trên Board
      if (data?.updatedCard) {
        dispatch(updateCardInCurrentActiveBoard(data.updatedCard))
        if (data?.cardId === card?._id) {
          dispatch(updateCurrentActiveCard(data.updatedCard))
        }
      }

      if (data?.cardId === card?._id) {
        if (data.action === 'ADD') {
          toast.info(lang === 'en'
            ? `${data.user?.displayName || 'Someone'} joined this card!`
            : `${data.user?.displayName || 'Ai đó'} đã tham gia thẻ này!`)
        } else if (data.action === 'REMOVE') {
          toast.info(lang === 'en'
            ? `${data.user?.displayName || 'Someone'} left this card!`
            : `${data.user?.displayName || 'Ai đó'} đã rời khỏi thẻ này!`)
        }
      }
    }

    socketIoInstance.on('BE_USER_JOINED_CARD', onReceiveUserJoinedCard)

    return () => {
      socketIoInstance.off('BE_USER_JOINED_CARD', onReceiveUserJoinedCard)
    }
  }, [card?._id, dispatch, lang])

  const handleArchiveCard = async (cardId) => {
    const result = await confirm(
      tr('Bạn có chắc muốn lưu trữ thẻ này?', 'Are you sure you want to archive this card?'),
      tr('Lưu trữ', 'Archive')
    )
    if (result.isConfirmed) {
      toast.promise(archiveCardApi(cardId), {
        pending: tr('Đang lưu trữ...', 'Archiving...')
      }).then((updatedCard) => {
        toast.success(tr('Lưu trữ thành công!', 'Archived successfully!'))
        dispatch(updateCardInCurrentActiveBoard(updatedCard))
        handleCloseModal()
      }).catch(() => {
        toast.error(tr('Lưu trữ thất bại!', 'Failed to archive!'))
      })
    }
  }

  const handleUnavailableFeature = () => {
    toast.info(tr('Chức năng này đang được cập nhật', 'This feature is currently under development'))
  }

  const allChecklists = card?.checkList || []
  const totalChecklistItems = allChecklists.reduce((sum, cl) => sum + (cl?.subItems?.length || 0), 0)
  const doneChecklistItems = allChecklists.reduce(
    (sum, cl) => sum + (cl?.subItems?.filter(item => item.isSuccess).length || 0),
    0
  )
  const overallChecklistPct = totalChecklistItems
    ? Math.round((doneChecklistItems / totalChecklistItems) * 100)
    : 0
  const priorityInfo = card?.priority ? PRIORITY_META[card.priority] : null
  const hasEstimatedHours = card?.estimatedHours !== null && card?.estimatedHours !== undefined

  return (
    <Modal
      disableScrollLock
      open={true}
      onClose={handleCloseModal} // Sử dụng onClose trong trường hợp muốn đóng Modal bằng nút ESC hoặc click ra ngoài Modal
      sx={{ overflowY: 'auto' }}>
      <Box sx={{
        position: 'relative',
        width: 1300,
        maxWidth: 'calc(100vw - 48px)',
        borderRadius: '24px',
        border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
        outline: 0,
        padding: '28px',
        margin: '42px auto',
        backgroundColor: 'obsidian.card',
        color: 'text.primary',
        boxShadow: (theme) => theme.palette.obsidian.shadowModal
      }}>
        <Box sx={{
          position: 'absolute',
          top: '22px',
          right: '24px',
          cursor: 'pointer'
        }}>
          <CancelIcon sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }} onClick={handleCloseModal} />
        </Box>

        {card?.cover &&
          <Box sx={{ mb: 4 }}>
            <Box
              component="img"
              sx={{
                width: '100%',
                height: '320px',
                borderRadius: '16px',
                objectFit: 'cover',
                border: (theme) => `1px solid ${theme.palette.obsidian.border}`
              }}
              src={card?.cover}
              alt={tr('Ảnh bìa thẻ', 'Card cover')}
            />
          </Box>}

        <Box sx={{ mb: 3, pr: 8, display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{
            display: 'grid',
            placeItems: 'center',
            width: 42,
            height: 42,
            borderRadius: '12px',
            bgcolor: 'obsidian.chip',
            border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
            color: 'text.primary'
          }}><CreditCardIcon /></Box>

          {/* Feature 01: Xử lý tiêu đề của Card */}
          <ToggleFocusInput
            inputFontSize='28px'
            value={card?.title}
            onChangedValue={onUpdateCardTitle} />
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, ml: 7, mt: -2, mb: 2.5 }}>
          <Box
            component="button"
            type="button"
            onClick={onToggleCompleteCard}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.75,
              px: 1.5,
              py: 0.45,
              borderRadius: '999px',
              fontSize: 12.5,
              fontWeight: 500,
              cursor: 'pointer',
              border: (theme) => `1px solid ${card?.isComplete ? theme.palette.success.main : theme.palette.obsidian.border}`,
              bgcolor: card?.isComplete ? 'obsidian.soft' : 'obsidian.chip',
              color: card?.isComplete ? 'success.main' : 'text.primary',
              transition: 'background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease',
              '&:hover': {
                bgcolor: 'obsidian.chipHover',
                borderColor: (theme) => card?.isComplete ? theme.palette.success.main : theme.palette.obsidian.borderStrong
              }
            }}
          >
            {card?.isComplete
              ? <CheckCircleIcon sx={{ fontSize: '15px !important', color: 'success.main' }} />
              : <RadioButtonUncheckedIcon sx={{ fontSize: '15px !important', color: 'text.secondary' }} />
            }
            <span>{card?.isComplete ? tr('Hoàn thành', 'Completed') : tr('Chưa hoàn thành', 'Incomplete')}</span>
          </Box>
          {card?.priority && (
            <Box
              component="button"
              type="button"
              onClick={handleToggleCustomField}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1.5,
                py: 0.45,
                borderRadius: '999px',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
                border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                bgcolor: 'obsidian.chip',
                color: 'text.primary',
                transition: 'background-color 0.15s ease, border-color 0.15s ease',
                '&:hover': {
                  bgcolor: 'obsidian.chipHover',
                  borderColor: (theme) => theme.palette.obsidian.borderStrong
                }
              }}
            >
              <Box
                component="span"
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  bgcolor: priorityInfo?.color || 'text.secondary',
                  flexShrink: 0
                }}
              />
              <span>{priorityInfo ? `${card.priority} · ${tr(priorityInfo.vi, priorityInfo.en)}` : card.priority}</span>
            </Box>
          )}
          {hasEstimatedHours && (
            <Box
              component="button"
              type="button"
              onClick={handleToggleCustomField}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.6,
                px: 1.5,
                py: 0.45,
                borderRadius: '999px',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
                border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                bgcolor: 'obsidian.chip',
                color: 'text.primary',
                transition: 'background-color 0.15s ease, border-color 0.15s ease',
                '&:hover': {
                  bgcolor: 'obsidian.chipHover',
                  borderColor: (theme) => theme.palette.obsidian.borderStrong
                }
              }}
            >
              <AccessTimeOutlinedIcon sx={{ fontSize: '14px !important', color: 'text.secondary' }} />
              <span>{card.estimatedHours}h</span>
            </Box>
          )}
          {(card?.labels || []).filter(label => label.isActive).map(label => (
            <Box key={label._id} sx={{ px: 1.75, py: 0.45, borderRadius: '999px', color: '#fff', fontSize: 12.5, fontWeight: 600, backgroundColor: label.color }}>{label.name}</Box>
          ))}
          <Box onClick={handleToggleLabel} sx={{
            width: 28,
            height: 28,
            display: 'grid',
            placeItems: 'center',
            borderRadius: '999px',
            bgcolor: 'obsidian.chip',
            color: 'text.secondary',
            border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
            cursor: 'pointer',
            '&:hover': { bgcolor: 'obsidian.chipHover', color: 'text.primary' }
          }}><AddOutlinedIcon fontSize="small" /></Box>
        </Box>

        <Grid container spacing={2.5} sx={{ mb: 0 }}>
          {/* Left side */}
          <Grid xs={12} md={8}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1.25, mb: 2.5 }}>
              <Box sx={{ p: 1.5, border: (theme) => `1px solid ${theme.palette.obsidian.border}`, borderRadius: '14px', bgcolor: 'obsidian.soft' }}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', color: 'text.secondary' }}><CalendarMonthOutlinedIcon fontSize="small" /><Typography fontSize={12}>{tr('Ngày tạo', 'Created')}</Typography></Box>
                <Typography sx={{ mt: 0.65, fontSize: 14, fontWeight: 600, color: 'text.primary' }}>{card?.createdAt ? new Date(card.createdAt).toLocaleDateString(lang === 'en' ? 'en-US' : 'vi-VN') : tr('Chưa thiết lập', 'Not set')}</Typography>
              </Box>
              <Box sx={{ p: 1.5, border: (theme) => `1px solid ${theme.palette.obsidian.border}`, borderRadius: '14px', bgcolor: 'obsidian.soft' }}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', color: card?.dueDate ? 'error.main' : 'text.secondary' }}><AccessTimeOutlinedIcon fontSize="small" /><Typography fontSize={12} color="text.secondary">{tr('Hạn chót', 'Due date')}</Typography></Box>
                <Typography sx={{ mt: 0.65, fontSize: 14, fontWeight: 600, color: card?.dueDate ? 'error.main' : 'text.primary' }}>{card?.dueDate ? new Date(card.dueDate).toLocaleDateString(lang === 'en' ? 'en-US' : 'vi-VN') : tr('Chưa thiết lập', 'Not set')}</Typography>
              </Box>
              <Box sx={{ p: 1.5, border: (theme) => `1px solid ${theme.palette.obsidian.border}`, borderRadius: '14px', bgcolor: 'obsidian.soft' }}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', color: 'text.secondary' }}><TaskAltOutlinedIcon fontSize="small" /><Typography fontSize={12}>{tr('Danh sách kiểm tra', 'Checklist')}</Typography></Box>
                <Typography sx={{ mt: 0.65, fontSize: 14, fontWeight: 600, color: 'text.primary' }}>{card?.checkList?.length || 0} {tr('danh sách', (card?.checkList?.length || 0) === 1 ? 'list' : 'lists')}</Typography>
              </Box>
            </Box>

            <Box sx={{ mb: 3, p: 2.25, border: (theme) => `1px solid ${theme.palette.obsidian.border}`, borderRadius: '16px', bgcolor: 'obsidian.soft' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <SubjectRoundedIcon sx={{ color: 'text.secondary' }} />
                <Typography variant="span" sx={{ fontWeight: 600, fontSize: '18px', color: 'text.primary' }}>{tr('Mô tả', 'Description')}</Typography>
              </Box>

              {/* Feature 03: Xử lý mô tả của Card */}
              <CardDescriptionMdEditor
                cardDescriptionProp={card?.description}
                handleUpdateCardDes={onUpdateCardDescription}

              />
            </Box>

            {card?.customFields?.length > 0 && (
              <Box sx={{ mb: 3, p: 2.25, border: (theme) => `1px solid ${theme.palette.obsidian.border}`, borderRadius: '16px', bgcolor: 'obsidian.soft' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <AutoFixHighOutlinedIcon sx={{ color: 'text.secondary' }} />
                    <Typography sx={{ fontWeight: 600, fontSize: '18px', color: 'text.primary' }}>{tr('Trường tùy chỉnh', 'Custom Fields')}</Typography>
                    <Typography sx={{ px: 1, py: 0.2, borderRadius: '999px', bgcolor: 'obsidian.chip', border: (theme) => `1px solid ${theme.palette.obsidian.border}`, color: 'text.secondary', fontSize: 12, fontWeight: 600 }}>
                      {card.customFields.length}
                    </Typography>
                  </Box>
                  <Box
                    onClick={handleToggleCustomField}
                    sx={{
                      px: 1.5,
                      py: 0.5,
                      borderRadius: '999px',
                      border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                      bgcolor: 'obsidian.card',
                      color: 'text.primary',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      '&:hover': { bgcolor: 'obsidian.chipHover', borderColor: (theme) => theme.palette.obsidian.borderStrong }
                    }}
                  >
                    {tr('Chỉnh sửa', 'Edit')}
                  </Box>
                </Box>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' }, gap: 1.25 }}>
                  {card.customFields.map((field) => (
                    <Box
                      key={field._id}
                      onClick={handleToggleCustomField}
                      sx={{
                        p: 1.25,
                        borderRadius: '12px',
                        bgcolor: 'obsidian.card',
                        border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                        cursor: 'pointer',
                        transition: 'border-color 0.15s ease, background-color 0.15s ease',
                        '&:hover': { borderColor: (theme) => theme.palette.obsidian.borderStrong, bgcolor: 'obsidian.chip' }
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary', mb: 0.5 }}>
                        {renderCustomFieldIcon(field.type)}
                        <Typography sx={{ fontSize: 12, fontWeight: 500, color: 'text.secondary', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {field.name}
                        </Typography>
                      </Box>
                      {renderCustomFieldValue(field, lang, tr)}
                    </Box>
                  ))}
                </Box>
              </Box>
            )}

            <Box sx={{ mb: 3, p: 2.25, border: (theme) => `1px solid ${theme.palette.obsidian.border}`, borderRadius: '16px', bgcolor: 'obsidian.soft' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: totalChecklistItems > 0 ? 1 : 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <TaskAltOutlinedIcon sx={{ color: 'text.secondary' }} />
                  <Typography sx={{ fontWeight: 600, fontSize: '18px', color: 'text.primary' }}>{tr('Danh sách kiểm tra', 'Checklist')}</Typography>
                  {totalChecklistItems > 0 && (
                    <Typography sx={{
                      px: 1.25,
                      py: 0.25,
                      borderRadius: '999px',
                      bgcolor: 'obsidian.chip',
                      border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                      color: doneChecklistItems === totalChecklistItems ? 'success.main' : 'text.secondary',
                      fontSize: 12,
                      fontWeight: 600
                    }}>
                      {doneChecklistItems}/{totalChecklistItems} ({overallChecklistPct}%)
                    </Typography>
                  )}
                </Box>
                <Box onClick={handleToggleChecklist} sx={{
                  px: 1.5,
                  py: 0.5,
                  borderRadius: '999px',
                  border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                  bgcolor: 'obsidian.card',
                  color: 'text.primary',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  '&:hover': { bgcolor: 'obsidian.chipHover', borderColor: (theme) => theme.palette.obsidian.borderStrong }
                }}>{tr('+ Thêm', '+ Add')}</Box>
              </Box>
              {totalChecklistItems > 0 && (
                <LinearProgress
                  variant="determinate"
                  value={overallChecklistPct}
                  sx={{
                    mb: 1.75,
                    height: 7,
                    borderRadius: '999px',
                    bgcolor: 'obsidian.chip',
                    '& .MuiLinearProgress-bar': {
                      borderRadius: '999px',
                      bgcolor: 'success.main'
                    }
                  }}
                />
              )}
              {allChecklists.map(list => {
                const listTotal = list?.subItems?.length || 0
                const listDone = list?.subItems?.filter(item => item.isSuccess).length || 0
                const listPct = listTotal ? Math.round((listDone / listTotal) * 100) : 0

                return (
                  <Box key={list._id} sx={{
                    p: 1.5,
                    mb: 1,
                    borderRadius: '12px',
                    bgcolor: 'obsidian.card',
                    border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                    '&:hover': { borderColor: (theme) => theme.palette.obsidian.borderStrong }
                  }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography sx={{ color: 'text.primary', fontWeight: 600, fontSize: 14 }}>{list.name}</Typography>
                      <Typography sx={{ color: listTotal > 0 && listDone === listTotal ? 'success.main' : 'text.secondary', fontSize: 12, fontWeight: 500 }}>
                        {listDone}/{listTotal} ({listPct}%)
                      </Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={listPct} sx={{ height: 6, borderRadius: 4, bgcolor: 'obsidian.chip', '& .MuiLinearProgress-bar': { borderRadius: 4, bgcolor: 'success.main' } }} />
                    {(list?.subItems || []).map(item => (
                      <Box
                        key={item._id}
                        onClick={() => handleToggleChecklistItem(list._id, item._id, !item.isSuccess)}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          mt: 0.75,
                          px: 0.75,
                          py: 0.4,
                          borderRadius: '8px',
                          cursor: 'pointer',
                          color: item.isSuccess ? 'text.secondary' : 'text.primary',
                          fontSize: 13,
                          textDecoration: item.isSuccess ? 'line-through' : 'none',
                          transition: 'background-color 0.15s ease',
                          '&:hover': { bgcolor: 'obsidian.chip' }
                        }}
                      >
                        <Box sx={{
                          width: 17,
                          height: 17,
                          borderRadius: '5px',
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                          border: item.isSuccess ? 'none' : (theme) => `1px solid ${theme.palette.obsidian.borderStrong}`,
                          bgcolor: item.isSuccess ? 'success.main' : 'transparent',
                          color: 'success.contrastText'
                        }}>
                          {item.isSuccess ? <CheckRoundedIcon sx={{ fontSize: 13 }} /> : null}
                        </Box>
                        <Box component="span" sx={{ flex: 1 }}>{item.name}</Box>
                      </Box>
                    ))}
                  </Box>
                )
              })}
              {!allChecklists.length && <Box onClick={handleToggleChecklist} sx={{ p: 1.5, borderRadius: '12px', border: (theme) => `1px dashed ${theme.palette.obsidian.borderStrong}`, color: 'text.secondary', fontSize: 13, cursor: 'pointer', '&:hover': { color: 'text.primary' } }}>{tr('Chưa có checklist — tạo checklist đầu tiên', 'No checklists yet — create your first checklist')}</Box>}
            </Box>

            <Box sx={{ mb: 3, p: 2.25, border: (theme) => `1px solid ${theme.palette.obsidian.border}`, borderRadius: '16px', bgcolor: 'obsidian.soft' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <AttachFileOutlinedIcon sx={{ color: 'text.secondary' }} />
                  <Typography sx={{ fontWeight: 600, fontSize: '18px', color: 'text.primary' }}>{tr('Tệp đính kèm', 'Attachments')}</Typography>
                  <Typography sx={{ px: 1, py: 0.2, borderRadius: '999px', bgcolor: 'obsidian.chip', border: (theme) => `1px solid ${theme.palette.obsidian.border}`, color: 'text.secondary', fontSize: 12, fontWeight: 600 }}>{card?.attachments?.length || 0}</Typography>
                </Box>
                <Box onClick={handleToggleAttachment} sx={{
                  px: 1.5,
                  py: 0.5,
                  borderRadius: '999px',
                  border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                  bgcolor: 'obsidian.card',
                  color: 'text.primary',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  '&:hover': { bgcolor: 'obsidian.chipHover', borderColor: (theme) => theme.palette.obsidian.borderStrong }
                }}>{tr('+ Thêm tệp', '+ Add file')}</Box>
              </Box>
              {(card?.attachments || []).map((attachment) => (
                <Box key={attachment?.publicId} sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.25,
                  p: 1,
                  mb: 0.75,
                  borderRadius: '12px',
                  bgcolor: 'obsidian.card',
                  border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                  cursor: 'pointer',
                  '&:hover': { borderColor: (theme) => theme.palette.obsidian.borderStrong, bgcolor: 'obsidian.chip' }
                }}>
                  <Box sx={{ width: 32, height: 32, display: 'grid', placeItems: 'center', borderRadius: '10px', bgcolor: 'obsidian.chip', color: 'text.secondary' }}><InsertDriveFileOutlinedIcon fontSize="small" /></Box>
                  <Typography sx={{ flex: 1, color: 'text.primary', fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{attachment?.name || attachment}</Typography>
                  <Typography sx={{ color: 'text.secondary', fontSize: 12 }}>{attachment?.size || ''}</Typography>
                </Box>
              ))}
              {!card?.attachments?.length && <Box onClick={handleToggleAttachment} sx={{ p: 1.5, borderRadius: '12px', border: (theme) => `1px dashed ${theme.palette.obsidian.borderStrong}`, color: 'text.secondary', fontSize: 13, cursor: 'pointer', '&:hover': { color: 'text.primary' } }}>{tr('Chưa có tệp đính kèm', 'No attachments yet')}</Box>}
            </Box>

            <Box sx={{ mb: 0, p: 2.25, border: (theme) => `1px solid ${theme.palette.obsidian.border}`, borderRadius: '16px', bgcolor: 'obsidian.soft' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <DvrOutlinedIcon sx={{ color: 'text.secondary' }} />
                <Typography variant="span" sx={{ fontWeight: 600, fontSize: '18px', color: 'text.primary' }}>{tr('Hoạt động', 'Activity')}</Typography>
              </Box>

              {/* Feature 04: Xử lý các hành động, ví dụ comment vào Card */}
              <CardActivitySection
                comments={card?.comments}
                activities={card?.activities}
                onUpdateComment={onUpdateComment}
              />
            </Box>
          </Grid>

          {/* Right side */}
          <Grid xs={12} md={4}>
            <Box sx={{ height: '100%', p: 2.25, border: (theme) => `1px solid ${theme.palette.obsidian.border}`, borderRadius: '16px', bgcolor: 'obsidian.soft' }}>
              <Box sx={{ pb: 2, mb: 2, borderBottom: (theme) => `1px solid ${theme.palette.obsidian.border}` }}>
                <Typography sx={{ fontWeight: 600, color: 'text.primary', mb: 1.25, fontSize: 15 }}>{tr('Thành viên', 'Members')}</Typography>
                <CardUserGroup cardMemberIds={card?.memberIds} onUpdateCardMember={onUpdateCardMember} />
              </Box>
              <Box onClick={handleToggleDate} sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.25,
                mb: 2,
                p: 1.25,
                border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                borderRadius: '14px',
                bgcolor: 'obsidian.card',
                cursor: 'pointer',
                '&:hover': { borderColor: (theme) => theme.palette.obsidian.borderStrong }
              }}>
                <AccessTimeOutlinedIcon sx={{ color: card?.dueDate ? 'error.main' : 'text.secondary' }} />
                <Box>
                  <Typography sx={{ color: 'text.secondary', fontSize: 12 }}>{tr('Ngày hết hạn', 'Due date')}</Typography>
                  <Typography sx={{ color: card?.dueDate ? 'error.main' : 'text.primary', fontWeight: 600, fontSize: 14 }}>{card?.dueDate ? new Date(card.dueDate).toLocaleDateString(lang === 'en' ? 'en-US' : 'vi-VN') : tr('Thiết lập ngày hạn', 'Set due date')}</Typography>
                </Box>
              </Box>
              <Typography sx={{ fontWeight: 600, color: 'text.primary', mb: 1.25, fontSize: 15 }}>{tr('Thêm vào thẻ', 'Add to card')}</Typography>
              <Stack direction="column" spacing={1}>
                {/* Feature 05: Xử lý hành động bản thân user tự join vào card */}
                <SidebarItem
                  className={isCurrentUserCardMember ? 'active' : ''}
                  onClick={() => onUpdateCardMember({
                    userId: currentUser?._id,
                    action: isCurrentUserCardMember ? 'REMOVE' : 'ADD'
                  })}
                >
                  <PersonOutlineOutlinedIcon fontSize="small" />
                  {isCurrentUserCardMember ? tr('Rời khỏi', 'Leave') : tr('Tham gia', 'Join')}
                </SidebarItem>

                {/* Feature 06: Xử lý hành động cập nhật ảnh Cover của Card */}
                <SidebarItem className="active" component="label" sx={{ cursor: 'pointer' }}>
                  <ImageOutlinedIcon fontSize="small" />
                  {tr('Ảnh bìa', 'Cover')}
                  <VisuallyHiddenInput type="file" onChange={onUploadCardCover} />
                </SidebarItem>

                <SidebarItem
                  aria-describedby={attachmentPopoverId}
                  onClick={handleToggleAttachment}>
                  <AttachFileOutlinedIcon fontSize="small" /> {tr('File đính kèm', 'Attachments')}</SidebarItem>
                <CardAttachmentPopover
                  card={card}
                  anchorEl={anchorAttachment}
                  isOpen={isOpenAttachment}
                  onClose={handleToggleAttachment}
                />
                <SidebarItem
                  card={card}
                  aria-describedby={labelPopoverId}
                  onClick={handleToggleLabel}>
                  <LocalOfferOutlinedIcon fontSize="small" />{tr('Nhãn', 'Labels')}</SidebarItem>
                <CardLabelsPopover
                  card={card}
                  anchorEl={anchorLabel}
                  isOpen={isOpenLabel}
                  onClose={handleToggleLabel}
                />
                <SidebarItem
                  card={card}
                  aria-describedby={checklistPopoverId}
                  onClick={handleToggleChecklist}>
                  <TaskAltOutlinedIcon fontSize="small" />{tr('Danh sách', 'Checklist')}</SidebarItem>
                <CardChecklistPopover
                  card={card}
                  anchorEl={anchorChecklist}
                  isOpen={isOpenChecklist}
                  onClose={handleToggleChecklist}
                />
                <SidebarItem
                  card={card}
                  aria-describedby={datePopoverId}
                  onClick={handleToggleDate}>
                  <WatchLaterOutlinedIcon fontSize="small" />{tr('Thời gian', 'Dates')}</SidebarItem>
                <CardDatesPopover
                  card={card}
                  anchorEl={anchorDate}
                  isOpen={isOpenDate}
                  onClose={handleToggleDate}
                />
                <SidebarItem
                  card={card}
                  aria-describedby={customFieldPopoverId}
                  onClick={handleToggleCustomField}>
                  <AutoFixHighOutlinedIcon fontSize="small" /> {tr('Tùy chỉnh', 'Custom Fields')}</SidebarItem>
                <CardCustomFieldsPopover
                  card={card}
                  anchorEl={anchorCustomField}
                  isOpen={isOpenCustomField}
                  onClose={handleToggleCustomField}
                />
              </Stack>

              <Divider sx={{ my: 2, borderColor: 'obsidian.border' }} />

              <Typography sx={{ fontWeight: 600, color: 'text.primary', mb: 1.25, fontSize: 15 }}>{tr('Tiện ích mở rộng', 'Power-Ups')}</Typography>
              <Stack direction="column" spacing={1}>
                <SidebarItem onClick={handleUnavailableFeature}><AspectRatioOutlinedIcon fontSize="small" />{tr('Kích thước thẻ', 'Card Size')}</SidebarItem>
                <SidebarItem onClick={handleUnavailableFeature}><AddToDriveOutlinedIcon fontSize="small" />Google Drive</SidebarItem>
                <SidebarItem onClick={handleUnavailableFeature}><AddOutlinedIcon fontSize="small" /> {tr('Thêm Power-Ups', 'Add Power-Ups')}</SidebarItem>
              </Stack>

              <Divider sx={{ my: 2, borderColor: 'obsidian.border' }} />

              <Typography sx={{ fontWeight: 600, color: 'text.primary', mb: 1.25, fontSize: 15 }}>{tr('Thao tác', 'Actions')}</Typography>
              <Stack direction="column" spacing={1}>
                <SidebarItem onClick={handleUnavailableFeature}><ArrowForwardOutlinedIcon fontSize="small" />{tr('Di chuyển', 'Move')}</SidebarItem>
                <SidebarItem onClick={handleUnavailableFeature}><ContentCopyOutlinedIcon fontSize="small" />{tr('Sao chép', 'Copy')}</SidebarItem>
                <SidebarItem onClick={handleUnavailableFeature}><AutoAwesomeOutlinedIcon fontSize="small" /> {tr('Tạo mẫu', 'Make template')}</SidebarItem>
                <SidebarItem onClick={() => handleArchiveCard(card._id)}><ArchiveOutlinedIcon fontSize="small" />{tr('Lưu trữ', 'Archive')}</SidebarItem>
                <SidebarItem onClick={handleUnavailableFeature}><ShareOutlinedIcon fontSize="small" /> {tr('Chia sẻ', 'Share')}</SidebarItem>
              </Stack>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Modal>
  )
}

export default ActiveCard
