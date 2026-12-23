
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Tooltip from '@mui/material/Tooltip'
import Popover from '@mui/material/Popover'
import Button from '@mui/material/Button'
import PersonAddIcon from '@mui/icons-material/PersonAdd'
import TextField from '@mui/material/TextField'
import { useForm } from 'react-hook-form'
import { EMAIL_RULE, FILED_REQUIRED_MESSAGE, EMAIL_RULE_MESSAGE } from '~/utils/validators'
import FieldErrorAlert from '~/components/Form/FieldErrorAlert'
import { inviteUserToBoardApi } from '~/apis'
import { socketIoInstance } from '~/socketClient'
import { useSelector } from 'react-redux'
import { selectCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'
import { usePermission } from '~/customHooks/usePermission'
import { permission } from '~/config/rabcConfig'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { usePopover } from '~/customHooks/usePopover'
import { useLanguage } from '~/i18n'


function InviteBoardUser({ boardId }) {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const board = useSelector(selectCurrentActiveBoard)
  const user = useSelector(selectCurrentUser)
  const { hasPermission } = usePermission({ board, user })
  /**
   * Xử lý Popover để ẩn hoặc hiện một popup nhỏ, tương tự docs để tham khảo ở đây:
   * https://mui.com/material-ui/react-popover/
  */
  const { anchorPopoverElement, isOpenPopover, handleTogglePopover, setAnchorPopoverElement } = usePopover()
  const popoverId = isOpenPopover ? 'invite-board-user-popover' : undefined

  const { register, handleSubmit, setValue, formState: { errors } } = useForm()
  const submitInviteUserToBoard = (data) => {
    const { inviteeEmail } = data

    inviteUserToBoardApi({ inviteeEmail, boardId }).then((invitation) => {
      // Clear thẻ input sử dụng react-hook-form bằng setValue
      setValue('inviteeEmail', null)
      setAnchorPopoverElement(null)
      socketIoInstance.emit('FE_USER_INVITED_TO_BOARD', invitation) // gửi lên sự kiện
    })

  }

  return (
    <Box>
      {hasPermission(permission.INVITE_MEMBER_TO_BOARD) && (
        <Tooltip title={tr('Mời người dùng vào bảng này!', 'Invite user to this board!')}>
          <Button
            aria-describedby={popoverId}
            onClick={handleTogglePopover}
            variant="contained"
            color="primary"
            size="small"
            startIcon={<PersonAddIcon />}
            sx={{
              borderRadius: '999px',
              px: 2,
              py: 0.75
            }}
          >
            {tr('Mời', 'Invite')}
          </Button>
        </Tooltip>
      )}

      {/* Khi Click vào butotn Invite ở trên thì sẽ mở popover */}
      <Popover
        id={popoverId}
        open={isOpenPopover}
        anchorEl={anchorPopoverElement}
        onClose={handleTogglePopover}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <form onSubmit={handleSubmit(submitInviteUserToBoard)} style={{ width: '320px' }}>
          <Box sx={{ p: '15px 20px 20px 20px', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Typography variant="span" sx={{ fontWeight: 600, fontSize: '16px', color: 'text.primary' }}>
              {tr('Mời người dùng vào bảng này!', 'Invite User To This Board!')}
            </Typography>
            <Box>
              <TextField
                autoFocus
                fullWidth
                size="small"
                label={tr('Nhập email để mời...', 'Enter email to invite...')}
                type="text"
                variant="outlined"
                {...register('inviteeEmail', {
                  required: tr(FILED_REQUIRED_MESSAGE, 'This field is required!'),
                  pattern: { value: EMAIL_RULE, message: tr(EMAIL_RULE_MESSAGE, 'Invalid email (example: manhquynhdev@gmail.com)') }
                })}
                error={!!errors['inviteeEmail']}
              />
              <FieldErrorAlert errors={errors} fieldName={'inviteeEmail'} />
            </Box>

            <Box sx={{ alignSelf: 'flex-end' }}>

              <Button
                className="interceptor-loading"
                type="submit"
                variant="contained"
                color="primary"
                size="small"
                sx={{
                  borderRadius: '999px',
                  px: 2.5
                }}
              >
                {tr('Mời', 'Invite')}
              </Button>

            </Box>
          </Box>
        </form>
      </Popover>
    </Box>
  )
}

export default InviteBoardUser
