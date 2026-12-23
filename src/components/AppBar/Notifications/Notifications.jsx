import { useState, useEffect } from 'react'
import moment from 'moment'
import Badge from '@mui/material/Badge'
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Tooltip from '@mui/material/Tooltip'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Divider from '@mui/material/Divider'
import GroupAddIcon from '@mui/icons-material/GroupAdd'
import DoneIcon from '@mui/icons-material/Done'
import NotInterestedIcon from '@mui/icons-material/NotInterested'
import PersonIcon from '@mui/icons-material/Person'
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined'
import { useDispatch, useSelector } from 'react-redux'
import { useLanguage } from '~/i18n'
import { socketIoInstance } from '~/socketClient'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { useNavigate } from 'react-router-dom'
import { fetchNotificationsAPI, selectCurrentNotifications, updateBoardInvitationAPI, addCurrentnotifications } from '~/redux/notifications/notificationsSlice'
const BOARD_INVITATION_STATUS = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED'
}

function Notifications() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const currentUser = useSelector(selectCurrentUser)
  const dispatch = useDispatch()
  const notifications = useSelector(selectCurrentNotifications)
  const [anchorEl, setAnchorEl] = useState(null)
  const open = Boolean(anchorEl)
  const [newNotification, setNewNotification] = useState(null) // kiểm tra có thông báo mới
  const handleClickNotificationIcon = (event) => {
    setAnchorEl(event.currentTarget)
    setNewNotification(false)
  }
  const handleClose = () => {
    setAnchorEl(null)
  }

  useEffect(() => {
    dispatch(fetchNotificationsAPI())
    // tạo 1 func xử lý khi nhận được sự kiện realtime
    const onRecevieNewInvation = (invitation) => {
      // Nếu như user đang đăng nhập hiện tại mà chúng ta đang lưu trong redux chính là invitee( người được mời) trong bản ghi invitation
      if (invitation.inviteeId === currentUser._id) {
        // Thêm bản ghi invitation mới vào redux
        dispatch(addCurrentnotifications(invitation))

        // cập nhật trạng thái
        setNewNotification(true)
      }
    }

    const onReceiveUserJoinedCard = (data) => {
      // Bắn thông báo lên chuông cho các user khác khi có ai đó Join / Leave Card
      if (data?.user?._id !== currentUser._id) {
        const cardNotification = {
          _id: `card-notif-${Date.now()}`,
          type: 'CARD_NOTIFICATION',
          user: data.user,
          action: data.action,
          cardTitle: data.updatedCard?.title || 'a card',
          createdAt: new Date().toISOString()
        }
        dispatch(addCurrentnotifications(cardNotification))
        setNewNotification(true)
      }
    }

    const onReceiveAutomationNotification = (payload) => {
      if (!payload) return
      const automationNotification = {
        ...payload,
        _id: payload?._id || `automation-notif-${Date.now()}`,
        createdAt: payload?.createdAt || new Date().toISOString()
      }
      dispatch(addCurrentnotifications(automationNotification))
      setNewNotification(true)
    }

    // Lắng nghe một sự kiện realtime có tên là BE_USER_INVITED_TO_BOARD từ server gửi về
    socketIoInstance.on('BE_USER_INVITED_TO_BOARD', onRecevieNewInvation)
    socketIoInstance.on('BE_USER_JOINED_CARD', onReceiveUserJoinedCard)
    socketIoInstance.on('BE_AUTOMATION_NOTIFICATION', onReceiveAutomationNotification)

    //CleanUp sự kiện để ngăn chặn bị lặp lại event
    return () => {
      socketIoInstance.off('BE_USER_INVITED_TO_BOARD', onRecevieNewInvation)
      socketIoInstance.off('BE_USER_JOINED_CARD', onReceiveUserJoinedCard)
      socketIoInstance.off('BE_AUTOMATION_NOTIFICATION', onReceiveAutomationNotification)
    }
  }, [dispatch, currentUser._id])
  const updateBoardInvitation = (notificationId, status) => {
    dispatch(updateBoardInvitationAPI({ notificationId, status })).then((res) => {
      if (res.payload?.boardInvitation?.status === BOARD_INVITATION_STATUS.ACCEPTED) {
        navigate(`/boards/${res.payload.boardInvitation.boardId}`)
      }
    })
  }

  return (
    <Box>
      <Tooltip title={t('notifications')}>
        <Badge
          color="error"
          // variant="none"
          // variant="dot"
          variant={newNotification ? 'dot' : 'none'}
          sx={{
            cursor: 'pointer',
            p: 0.75,
            borderRadius: '999px',
            transition: 'background-color 0.2s ease',
            '&:hover': {
              backgroundColor: 'action.hover'
            },
            '& .MuiBadge-dot': {
              width: 7,
              height: 7,
              minWidth: 7,
              borderRadius: '50%'
            }
          }}
          id="basic-button-open-notification"
          aria-controls={open ? 'basic-notification-drop-down' : undefined}
          aria-haspopup="true"
          aria-expanded={open ? 'true' : undefined}
          onClick={handleClickNotificationIcon}
        >
          <NotificationsNoneIcon sx={{
            color: (theme) => newNotification ? theme.palette.text.primary : theme.palette.text.secondary
          }} />
        </Badge>
      </Tooltip>

      <Menu
        sx={{ mt: 2 }}
        id="basic-notification-drop-down"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{ 'aria-labelledby': 'basic-button-open-notification' }}
      >
        {(!notifications || notifications.length === 0) && <MenuItem sx={{ minWidth: 200 }}>{t('noNotifications')}</MenuItem>}
        {notifications?.map((notification, index) => {
          if (notification?.type === 'OVERDUE_AUTOMATION') {
            return (
              <Box key={notification._id || index}>
                <MenuItem
                  onClick={() => {
                    handleClose()
                    if (notification?.boardId) {
                      navigate(`/boards/${notification.boardId}`)
                    }
                  }}
                  sx={{
                    minWidth: 200,
                    maxWidth: 360,
                    overflowY: 'auto'
                  }}
                >
                  <Box sx={{ maxWidth: '100%', wordBreak: 'break-word', whiteSpace: 'pre-wrap', display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                      <Box sx={{ mt: 0.25 }}><AccessTimeOutlinedIcon fontSize="small" sx={{ color: 'error.main' }} /></Box>
                      <Box sx={{ color: 'text.primary' }}>
                        <Box component="span">{notification?.message || 'Thẻ đã quá hạn:'} </Box>
                        {notification?.cardTitle && <strong>{notification.cardTitle}</strong>}
                      </Box>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="span" sx={{ fontSize: '12px', color: 'text.secondary' }}>
                        {moment(notification?.createdAt).format('llll')}
                      </Typography>
                    </Box>
                  </Box>
                </MenuItem>
                {index !== (notifications?.length - 1) && <Divider />}
              </Box>
            )
          }

          if (notification?.type === 'CARD_NOTIFICATION') {
            const inviterName = notification?.user?.displayName || 'Someone'
            const actionText = notification?.action === 'ADD' ? t('joinedCard') : t('leftCard')

            return (
              <Box key={notification._id || index}>
                <MenuItem sx={{
                  minWidth: 200,
                  maxWidth: 360,
                  overflowY: 'auto'
                }}>
                  <Box sx={{ maxWidth: '100%', wordBreak: 'break-word', whiteSpace: 'pre-wrap', display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box><PersonIcon fontSize="small" color="primary" /></Box>
                      <Box><strong>{inviterName}</strong> {actionText} <strong>{notification?.cardTitle}</strong></Box>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="span" sx={{ fontSize: '13px' }}>
                        {moment(notification?.createdAt).format('llll')}
                      </Typography>
                    </Box>
                  </Box>
                </MenuItem>
                {index !== (notifications?.length - 1) && <Divider />}
              </Box>
            )
          }

          const boardInvitation = notification?.boardInvitation || {}
          const inviter = boardInvitation?.inviter || notification?.inviter
          const inviterName = inviter?.displayName || 'Someone'
          const boardTitle = notification?.board?.title

          return (
            <Box key={index}>
              <MenuItem sx={{
                minWidth: 200,
                maxWidth: 360,
                overflowY: 'auto'
              }}>
                <Box sx={{ maxWidth: '100%', wordBreak: 'break-word', whiteSpace: 'pre-wrap', display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {/* Nội dung của thông báo */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box><GroupAddIcon fontSize="small" /></Box>
                    <Box><strong>{inviterName}</strong> {t('invitedPrefix')} <strong>{boardTitle}</strong></Box>
                  </Box>

                  {/* Khi Status của thông báo này là PENDING thì sẽ hiện 2 Button */}
                  {boardInvitation?.status === BOARD_INVITATION_STATUS.PENDING &&
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'flex-end' }}>
                      <Button
                        className="interceptor-loading"
                        type="submit"
                        variant="contained"
                        color="primary"
                        size="small"
                        onClick={() => updateBoardInvitation(notification?._id, BOARD_INVITATION_STATUS.ACCEPTED)}
                      >
                        {t('accept')}
                      </Button>
                      <Button
                        className="interceptor-loading"
                        type="submit"
                        variant="outlined"
                        size="small"
                        onClick={() => updateBoardInvitation(notification?._id, BOARD_INVITATION_STATUS.REJECTED)}
                      >
                        {t('reject')}
                      </Button>
                    </Box>
                  }
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'flex-end' }}>
                    {/* Khi Status của thông báo này là ACCEPTED hoặc REJECTED thì sẽ hiện thông tin đó lên */}
                    {notification?.boardInvitation?.status === BOARD_INVITATION_STATUS.ACCEPTED &&

                      <Chip
                        icon={<DoneIcon sx={{ color: 'success.main !important', fontSize: '0.95rem' }} />}
                        label={t('accepted')}
                        size="small"
                        sx={{
                          bgcolor: (theme) => theme.palette.obsidian.chip,
                          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                          color: 'text.primary'
                        }}
                      />
                    }
                    {notification?.boardInvitation?.status === BOARD_INVITATION_STATUS.REJECTED &&
                      <Chip
                        icon={<NotInterestedIcon sx={{ color: 'text.secondary !important', fontSize: '0.95rem' }} />}
                        label={t('rejected')}
                        size="small"
                        sx={{
                          bgcolor: (theme) => theme.palette.obsidian.chip,
                          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                          color: 'text.secondary'
                        }}
                      />
                    }
                  </Box>


                  {/* Thời gian của thông báo */}
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="span" sx={{ fontSize: '12px', color: 'text.secondary' }}>
                      {moment(notification?.createdAt).format('llll')}
                    </Typography>
                  </Box>
                </Box>
              </MenuItem>
              {/* Cái đường kẻ Divider sẽ không cho hiện nếu là phần tử cuối */}
              {index !== (notifications?.length - 1) && <Divider />}
            </Box>
          )
        })}
      </Menu>
    </Box>
  )
}

export default Notifications
