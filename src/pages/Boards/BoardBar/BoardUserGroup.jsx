
import Box from '@mui/material/Box'
import Avatar from '@mui/material/Avatar'
import Tooltip from '@mui/material/Tooltip'
import Popover from '@mui/material/Popover'
import { usePopover } from '~/customHooks/usePopover'
import { useLanguage } from '~/i18n'

function BoardUserGroup({ boardUsers = [], limit = 8 }) {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  /**
   * Xử lý Popover để ẩn hoặc hiện toàn bộ user trên một cái popup, tương tự docs để tham khảo ở đây:
   * https://mui.com/material-ui/react-popover/
   */
  const { anchorPopoverElement, isOpenPopover, handleTogglePopover } = usePopover()
  const popoverId = isOpenPopover ? 'board-all-users-popover' : undefined

  // Lưu ý ở đây chúng ta không dùng Component AvatarGroup của MUI bởi nó không hỗ trợ tốt trong việc chúng ta cần custom & trigger xử lý phần tử tính toán cuối, đơn giản là cứ dùng Box và CSS - Style đám Avatar cho chuẩn kết hợp tính toán một chút thôi.
  return (
    <Box sx={{ display: 'flex', gap: '4px' }}>
      {/* Hiển thị giới hạn số lượng user theo số limit */}
      {boardUsers.map((user, index) => {
        if (index < limit) {
          return (
            <Tooltip title={user?.displayName} key={index}>
              <Avatar
                sx={{ width: 34, height: 34, cursor: 'pointer' }}
                alt={user?.displayName}
                src={user.avatar ? user.avatar : 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTR_yi80uKEijqvut7Wq4j66q7Pgva_tQAgzPaBlSTDB0nsMvnfuR0e9g0E34yBoJJxntHaFAFWOUA7yAbaU22tZ3qOwI_BYQl65mHo7tNe&s=10'}
              />
            </Tooltip>
          )
        }
      })}

      {/* Nếu số lượng users nhiều hơn limit thì hiện thêm +number */}
      {boardUsers.length > limit &&
        <Tooltip title={tr('Xem thêm', 'Show more')}>
          <Box
            aria-describedby={popoverId}
            onClick={handleTogglePopover}
            sx={{
              width: 34,
              height: 34,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '13px',
              fontWeight: 500,
              borderRadius: '999px',
              color: 'text.primary',
              backgroundColor: (theme) => theme.palette.obsidian.chip,
              border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
              transition: 'background-color 0.2s ease',
              '&:hover': {
                backgroundColor: (theme) => theme.palette.obsidian.chipHover
              }
            }}
          >
            +{boardUsers.length - limit}
          </Box>
        </Tooltip>
      }

      {/* Khi Click vào +number ở trên thì sẽ mở popover hiện toàn bộ users, sẽ không limit nữa */}
      <Popover
        id={popoverId}
        open={isOpenPopover}
        anchorEl={anchorPopoverElement}
        onClose={handleTogglePopover}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Box sx={{ p: 2, maxWidth: '235px', display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {boardUsers.map((user, index) =>
            <Tooltip title="trungquandev" key={index}>
              <Avatar
                sx={{ width: 34, height: 34, cursor: 'pointer' }}
                alt={user?.displayName}
                src={user.avatar ? user.avatar : 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTR_yi80uKEijqvut7Wq4j66q7Pgva_tQAgzPaBlSTDB0nsMvnfuR0e9g0E34yBoJJxntHaFAFWOUA7yAbaU22tZ3qOwI_BYQl65mHo7tNe&s=10'}
              />
            </Tooltip>
          )}
        </Box>
      </Popover>
    </Box>
  )
}

export default BoardUserGroup
