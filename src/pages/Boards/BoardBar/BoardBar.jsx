
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded'
import VpnLockIcon from '@mui/icons-material/VpnLock'
// import AddToDriveIcon from '@mui/icons-material/AddToDrive'
import FlashOnIcon from '@mui/icons-material/FlashOn'
import FilterAltRoundedIcon from '@mui/icons-material/FilterAltRounded'
import Tooltip from '@mui/material/Tooltip'
import { UpperCaseFirstLetter } from '~/utils/UpperCaseFirstLetter'
import BoardUserGroup from './BoardUserGroup'
import InviteBoardUser from './InviteBoardUser'
import { usePopover } from '~/customHooks/usePopover'
import BoardBarAutomationPopover from './BoardBarAutomationPopover'
import BoardBarFilterPopover from './BoardBarFilterPopover'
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
function BoardBar({ board, filters, onApplyFilters }) {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const { anchorPopoverElement: anchorAutomation, isOpenPopover: isOpenAutomation, handleTogglePopover: handleToggleAutomation } = usePopover()
  const { anchorPopoverElement: anchorFilter, isOpenPopover: isOpenFilter, handleTogglePopover: handleToggleFilter } = usePopover()
  const automationPopoverId = isOpenAutomation ? 'automation-popover' : undefined
  const filterPopoverId = isOpenFilter ? 'filter-popover' : undefined
 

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
        gap: 2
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

      </Box>
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2
      }}>
        <InviteBoardUser boardId={board._id} />
        <BoardUserGroup boardUsers={board?.FE_allUser} />
      </Box>
    </Box >
  )
}

export default BoardBar
