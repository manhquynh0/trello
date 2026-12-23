import * as React from 'react'
import Box from '@mui/material/Box'
import Avatar from '@mui/material/Avatar'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Settings from '@mui/icons-material/Settings'
import Logout from '@mui/icons-material/Logout'
import { alpha } from '@mui/material/styles'
import { useDispatch, useSelector } from 'react-redux'
import { confirm } from '~/utils/ConfirmDialog'
import { selectCurrentUser, logoutUserApi } from '~/redux/user/userSlice'
import { Link } from 'react-router-dom'
import { useLanguage } from '~/i18n'
export default function AccountMenu() {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const [anchorEl, setAnchorEl] = React.useState(null)
  const dispatch = useDispatch()
  const currentUser = useSelector(selectCurrentUser)
  const handleLogout = async () => {
    const result = await confirm(tr('Bạn có chắc muốn đăng xuất?', 'Are you sure you want to log out?'), tr('Đăng xuất', 'Log out'))
    if (result.isConfirmed) {
      dispatch(logoutUserApi())
    }
  }
  const open = Boolean(anchorEl)
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget)
  }
  const handleClose = () => {
    setAnchorEl(null)
  }
  return (
    <React.Fragment>
      <Box sx={{ display: 'flex', alignItems: 'center', textAlign: 'center' }}>
        <Tooltip title={tr('Cài đặt tài khoản', 'Account settings')}>

          <IconButton
            onClick={handleClick}
            size="small"
            sx={{ padding: 0 }}
            aria-controls={open ? 'basic-menu-profiles' : undefined}
            aria-haspopup="true"
            aria-expanded={open ? 'true' : undefined}
          >
            <Avatar src={currentUser?.avatar} sx={{ width: 30, height: 30 }}>M</Avatar>
          </IconButton>

        </Tooltip>
      </Box>
      <Menu
        anchorEl={anchorEl}
        id="basic-menu-profiles"
        open={open}
        onClose={handleClose}
        PaperProps={{
          elevation: 0,
          sx: {
            width: 230,
            overflow: 'visible',
            mt: 1.5,
            borderRadius: '16px',
            backgroundColor: (theme) => theme.palette.obsidian.card,
            color: 'text.primary',
            border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
            boxShadow: (theme) => theme.palette.obsidian.shadowModal,

            '& .MuiDivider-root': {
              borderColor: (theme) => theme.palette.obsidian.border,
              my: 0.5
            },

            '&::before': {
              content: '""',
              display: 'block',
              position: 'absolute',
              top: 0,
              right: 14,
              width: 10,
              height: 10,
              backgroundColor: (theme) => theme.palette.obsidian.card,
              borderTop: (theme) => `1px solid ${theme.palette.obsidian.border}`,
              borderLeft: (theme) => `1px solid ${theme.palette.obsidian.border}`,
              transform: 'translateY(-50%) rotate(45deg)',
              zIndex: 0
            }
          }
        }}
        transformOrigin={{
          horizontal: 'right',
          vertical: 'top'
        }}
        anchorOrigin={{
          horizontal: 'right',
          vertical: 'bottom'
        }}
      >
        <MenuItem onClick={handleClose}>
          <Avatar
            src={currentUser?.avatar}
            sx={{ mr: 1.5, width: 28, height: 28 }}
          />
          {tr('Hồ sơ', 'Profile')}
        </MenuItem>

        <Divider />
        <Link to='/settings/account' style={{ textDecoration: 'none', color: 'inherit' }}>
          <MenuItem onClick={handleClose}>
            <ListItemIcon>
              <Settings fontSize="small" />
            </ListItemIcon>
            {tr('Cài đặt', 'Settings')}
          </MenuItem>
        </Link>

        <MenuItem
          onClick={handleLogout}
          onClose={handleClose}
          sx={{
            '&.MuiMenuItem-root:hover': {
              backgroundColor: (theme) => alpha(theme.palette.error.main, 0.1),
              color: 'error.main',
              '& .MuiListItemIcon-root': {
                color: 'error.main'
              }
            }
          }}
        >
          <ListItemIcon>
            <Logout fontSize="small" />
          </ListItemIcon>
          {tr('Đăng xuất', 'Logout')}
        </MenuItem>
      </Menu>
    </React.Fragment>
  )
}
