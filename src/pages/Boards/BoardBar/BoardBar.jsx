
import { useState } from 'react'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Chip from '@mui/material/Chip'
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded'
import VpnLockIcon from '@mui/icons-material/VpnLock'
// import AddToDriveIcon from '@mui/icons-material/AddToDrive'
import FlashOnIcon from '@mui/icons-material/FlashOn'
import FilterAltRoundedIcon from '@mui/icons-material/FilterAltRounded'
import ViewKanbanOutlinedIcon from '@mui/icons-material/ViewKanbanOutlined'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import ViewTimelineOutlinedIcon from '@mui/icons-material/ViewTimelineOutlined'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import Tooltip from '@mui/material/Tooltip'
import { UpperCaseFirstLetter } from '~/utils/UpperCaseFirstLetter'
import BoardUserGroup from './BoardUserGroup'
import InviteBoardUser from './InviteBoardUser'
import { usePopover } from '~/customHooks/usePopover'
import BoardBarAutomationPopover from './BoardBarAutomationPopover'
import BoardBarFilterPopover from './BoardBarFilterPopover'
import BoardArchiveDrawer from './BoardArchiveDrawer'
import { useLanguage } from '~/i18n'
const MENU_STYLES = {
  height: 34,
  px: 0.75,
  borderRadius: '999px',
  bgcolor: (theme) => theme.palette.obsidian.chip,
  color: 'text.primary',
  border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
  '& .MuiChip-icon': {
    color: 'text.secondary',
    fontSize: '1.05rem'
  },
  '&:hover': {
    bgcolor: (theme) => theme.palette.obsidian.chipHover
  }
}
function BoardBar({ board, filters, onApplyFilters, viewMode = 'board', onChangeViewMode, onCardRestored }) {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const [isArchiveOpen, setIsArchiveOpen] = useState(false)
  const { anchorPopoverElement: anchorAutomation, isOpenPopover: isOpenAutomation, handleTogglePopover: handleToggleAutomation } = usePopover()
  const { anchorPopoverElement: anchorFilter, isOpenPopover: isOpenFilter, handleTogglePopover: handleToggleFilter } = usePopover()
  const automationPopoverId = isOpenAutomation ? 'automation-popover' : undefined
  const filterPopoverId = isOpenFilter ? 'filter-popover' : undefined

  const viewOptions = [
    { id: 'board', label: 'Board', icon: <ViewKanbanOutlinedIcon sx={{ fontSize: 16 }} /> },
    { id: 'calendar', label: tr('Lịch', 'Calendar'), icon: <CalendarMonthOutlinedIcon sx={{ fontSize: 16 }} /> },
    { id: 'timeline', label: 'Timeline', icon: <ViewTimelineOutlinedIcon sx={{ fontSize: 16 }} /> }
  ]

  return (
    <Box sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: (theme) => theme.trello.boardBarHeight,
      bgcolor: (theme) => theme.palette.obsidian.bar,
      borderBottom: (theme) => `1px solid ${theme.palette.obsidian.border}`,
      px: 2.5,
      overflowX: 'auto',
      gap: 2
    }}>
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.5,
        flexShrink: 0
      }} >
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }} >
          <Tooltip title={board?.description} placement="top">
            <Chip
              icon={<GridViewRoundedIcon />}
              label={board?.title}
              clickable
              sx={MENU_STYLES}
            />
          </Tooltip>
        </Box>
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }} >
          <Tooltip title={board?.title} placement="top">
            <Chip
              icon={<VpnLockIcon />}
              label={
                board?.type === 'public'
                  ? tr('Công khai', 'Public')
                  : board?.type === 'private'
                    ? tr('Riêng tư', 'Private')
                    : UpperCaseFirstLetter(board?.type)
              }
              clickable
              sx={MENU_STYLES}
            />
          </Tooltip>
        </Box>
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }} >
          <Tooltip title={board?.title} placement="top">
            <Chip
              icon={<FlashOnIcon />}
              label={tr('Tự động hóa', 'Automation')}
              clickable
              sx={MENU_STYLES}
              aria-describedby={automationPopoverId}
              onClick={handleToggleAutomation}
            />
          </Tooltip>
          <BoardBarAutomationPopover anchorEl={anchorAutomation} isOpen={isOpenAutomation} onClose={handleToggleAutomation} />
        </Box>
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }} >
          <Tooltip title={board?.title} placement="top">
            <Chip
              icon={<FilterAltRoundedIcon />}
              label={tr('Bộ lọc', 'Filter')}
              clickable
              sx={MENU_STYLES}
              aria-describedby={filterPopoverId}
              onClick={handleToggleFilter}
            />
          </Tooltip>
          <BoardBarFilterPopover
            board={board}
            filters={filters}
            anchorEl={anchorFilter}
            isOpen={isOpenFilter}
            onClose={handleToggleFilter}
            onApply={onApplyFilters}
          />
        </Box>

        {/* View Mode Pill Segmented Control */}
        <Box
          role="tablist"
          aria-label={tr('Chế độ hiển thị', 'View mode')}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '2px',
            p: '3px',
            height: 34,
            borderRadius: '999px',
            bgcolor: (theme) => theme.palette.obsidian.chip,
            border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
            flexShrink: 0
          }}
        >
          {viewOptions.map((option) => {
            const isActive = viewMode === option.id
            return (
              <ButtonBase
                key={option.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => onChangeViewMode?.(option.id)}
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.65,
                  height: 26,
                  px: 1.35,
                  borderRadius: '999px',
                  fontSize: '0.8125rem',
                  fontWeight: isActive ? 600 : 500,
                  whiteSpace: 'nowrap',
                  color: isActive ? 'text.primary' : 'text.secondary',
                  bgcolor: isActive ? (theme) => theme.palette.obsidian.card : 'transparent',
                  boxShadow: isActive ? (theme) => theme.palette.obsidian.shadowCard : 'none',
                  border: (theme) => isActive ? `1px solid ${theme.palette.obsidian.border}` : '1px solid transparent',
                  transition: 'all 0.15s ease',
                  '&:hover': {
                    color: 'text.primary',
                    bgcolor: isActive
                      ? (theme) => theme.palette.obsidian.card
                      : (theme) => theme.palette.obsidian.chipHover
                  }
                }}
              >
                {option.icon}
                <span>{option.label}</span>
              </ButtonBase>
            )
          })}
        </Box>

        {/* Archive Drawer Trigger */}
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Chip
            icon={<Inventory2OutlinedIcon />}
            label={tr('Lưu trữ', 'Archive')}
            clickable
            sx={MENU_STYLES}
            onClick={() => setIsArchiveOpen(true)}
          />
        </Box>
      </Box>
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        flexShrink: 0
      }}>
        <InviteBoardUser boardId={board._id} />
        <BoardUserGroup boardUsers={board?.FE_allUser} />
      </Box>

      <BoardArchiveDrawer
        board={board}
        isOpen={isArchiveOpen}
        onClose={() => setIsArchiveOpen(false)}
        onCardRestored={onCardRestored}
      />
    </Box >
  )
}

export default BoardBar
