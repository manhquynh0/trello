import Box from '@mui/material/Box'
import Popover from '@mui/material/Popover'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import CloseIcon from '@mui/icons-material/Close'
import Button from '@mui/material/Button'
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined'
import SearchIcon from '@mui/icons-material/Search'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import PersonOutlineIcon from '@mui/icons-material/PersonOutline'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined'
import TaskAltOutlinedIcon from '@mui/icons-material/TaskAltOutlined'
import AttachFileOutlinedIcon from '@mui/icons-material/AttachFileOutlined'
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import BookmarkBorderOutlinedIcon from '@mui/icons-material/BookmarkBorderOutlined'
import { useEffect, useState } from 'react'
import { useLanguage } from '~/i18n'

function BoardBarFilterPopover({ board, filters, anchorEl, isOpen, onClose, onApply }) {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const [draftFilters, setDraftFilters] = useState(filters)

  useEffect(() => {
    setDraftFilters(filters)
  }, [filters, isOpen])

  const members = board?.FE_allUser || []
  const labels = (board?.columns || [])
    .flatMap(column => column.cards || [])
    .flatMap(card => card.labels || [])
    .filter(label => label.isActive !== false)
    .filter((label, index, allLabels) => allLabels.findIndex(item => item._id === label._id) === index)

  const updateFilter = (key, value) => {
    setDraftFilters(previous => ({ ...previous, [key]: value }))
  }

  const clearFilters = () => {
    onApply({ search: '', memberId: 'all', labelId: 'all', dueDate: 'any', checklist: 'any', attachments: 'any' })
  }

  return (
    <Popover
      open={isOpen}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      sx={{
        '& .MuiPaper-root': {
          backgroundColor: 'obsidian.card',
          color: 'text.primary',
          borderRadius: '18px',
          width: '640px',
          maxWidth: 'calc(100vw - 24px)',
          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
          boxShadow: (theme) => theme.palette.obsidian.shadowModal,
          padding: '16px'
        }
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
        <Box>
          <Typography sx={{ fontWeight: 600, fontSize: '20px', display: 'flex', alignItems: 'center', gap: 1, color: 'text.primary' }}>
            <FilterAltOutlinedIcon sx={{ color: 'text.secondary' }} /> {tr('Lọc thẻ', 'Filter cards')}
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: '14px', mt: 0.5 }}>
            {tr('Tìm các thẻ phù hợp với điều kiện bạn chọn.', 'Find cards matching your selected filters.')}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Button variant="outlined" onClick={clearFilters}>
            {tr('Xóa tất cả', 'Clear all')}
          </Button>
          <IconButton size="small" onClick={onClose} sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      {/* Search */}
      <Box sx={{ mb: 3 }}>
        <Typography sx={{ fontWeight: 600, fontSize: '14px', mb: 1, color: 'text.primary' }}>{tr('Tìm kiếm', 'Search')}</Typography>
        <TextField
          fullWidth
          placeholder={tr('Tìm thẻ...', 'Search cards...')}
          value={draftFilters.search}
          onChange={event => updateFilter('search', event.target.value)}
          variant="outlined"
          size="small"
          sx={{
            mb: 0.5,
            '& .MuiOutlinedInput-root': {
              backgroundColor: 'obsidian.soft',
              color: 'text.primary',
              borderRadius: '12px'
            },
            '& .MuiInputBase-input::placeholder': { color: 'text.disabled', opacity: 1 }
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: 'text.secondary' }} fontSize="small" />
              </InputAdornment>
            )
          }}
        />
        <Typography sx={{ color: 'text.secondary', fontSize: '12px' }}>{tr('Tìm theo tiêu đề hoặc mô tả.', 'Search by title or description.')}</Typography>
      </Box>

      {/* Grid of filters */}
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
        {/* Column 1 */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Members */}
          <Box sx={{ backgroundColor: 'obsidian.soft', border: (theme) => `1px solid ${theme.palette.obsidian.border}`, borderRadius: '14px', p: 2 }}>
            <Typography sx={{ fontWeight: 600, fontSize: '14px', display: 'flex', alignItems: 'center', gap: 1, mb: 1, color: 'text.primary' }}>
              <PersonOutlineIcon fontSize="small" sx={{ color: 'text.secondary' }} /> {tr('Thành viên', 'Members')}
            </Typography>
            <Select
              value={draftFilters.memberId}
              onChange={event => updateFilter('memberId', event.target.value)}
              size="small"
              fullWidth
              sx={{
                backgroundColor: 'obsidian.card',
                color: 'text.primary',
                borderRadius: '12px',
                mb: 0.5,
                '& .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.border' },
                '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.borderStrong' },
                '& .MuiSvgIcon-root': { color: 'text.secondary' }
              }}
            >
              <MenuItem value="all">{tr('Tất cả thành viên', 'All members')}</MenuItem>
              {members.map(member => <MenuItem key={member._id} value={member._id}>{member.displayName || member.username || member.email}</MenuItem>)}
            </Select>
          </Box>

          {/* Due date */}
          <Box sx={{ backgroundColor: 'obsidian.soft', border: (theme) => `1px solid ${theme.palette.obsidian.border}`, borderRadius: '14px', p: 2 }}>
            <Typography sx={{ fontWeight: 600, fontSize: '14px', display: 'flex', alignItems: 'center', gap: 1, mb: 1, color: 'text.primary' }}>
              <CalendarMonthIcon fontSize="small" sx={{ color: 'text.secondary' }} /> {tr('Ngày hết hạn', 'Due date')}
            </Typography>
            <Select
              value={draftFilters.dueDate}
              onChange={event => updateFilter('dueDate', event.target.value)}
              size="small"
              fullWidth
              sx={{
                backgroundColor: 'obsidian.card',
                color: 'text.primary',
                borderRadius: '12px',
                '& .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.border' },
                '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.borderStrong' },
                '& .MuiSvgIcon-root': { color: 'text.secondary' }
              }}
            >
              <MenuItem value="any">{tr('Bất kỳ thời điểm nào', 'Any time')}</MenuItem>
              <MenuItem value="none">{tr('Chưa có ngày hạn', 'No due date')}</MenuItem>
              <MenuItem value="overdue">{tr('Đã quá hạn', 'Overdue')}</MenuItem>
              <MenuItem value="today">{tr('Hết hạn hôm nay', 'Due today')}</MenuItem>
              <MenuItem value="next7">{tr('Trong 7 ngày tới', 'Next 7 days')}</MenuItem>
            </Select>
          </Box>

          {/* Card content */}
          <Box sx={{ backgroundColor: 'obsidian.soft', border: (theme) => `1px solid ${theme.palette.obsidian.border}`, borderRadius: '14px', p: 2 }}>
            <Typography sx={{ fontWeight: 600, fontSize: '14px', display: 'flex', alignItems: 'center', gap: 1, mb: 1, color: 'text.primary' }}>
              <DescriptionOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} /> {tr('Nội dung thẻ', 'Card content')}
            </Typography>
            <TextField
              fullWidth
              placeholder={tr('Nhập từ khóa...', 'Enter keyword...')}
              value={draftFilters.search}
              onChange={event => updateFilter('search', event.target.value)}
              variant="outlined"
              size="small"
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'obsidian.card',
                  color: 'text.primary',
                  borderRadius: '12px'
                },
                '& .MuiInputBase-input::placeholder': { color: 'text.disabled', opacity: 1, fontSize: '13px' }
              }}
            />
          </Box>
        </Box>

        {/* Column 2 */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Labels */}
          <Box sx={{ backgroundColor: 'obsidian.soft', border: (theme) => `1px solid ${theme.palette.obsidian.border}`, borderRadius: '14px', p: 2 }}>
            <Typography sx={{ fontWeight: 600, fontSize: '14px', display: 'flex', alignItems: 'center', gap: 1, mb: 1, color: 'text.primary' }}>
              <LocalOfferOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} /> {tr('Nhãn', 'Labels')}
            </Typography>
            <Select
              value={draftFilters.labelId}
              onChange={event => updateFilter('labelId', event.target.value)}
              size="small"
              fullWidth
              sx={{
                backgroundColor: 'obsidian.card',
                color: 'text.primary',
                borderRadius: '12px',
                mb: 0.5,
                '& .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.border' },
                '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.borderStrong' },
                '& .MuiSvgIcon-root': { color: 'text.secondary' }
              }}
            >
              <MenuItem value="all">{tr('Tất cả nhãn', 'All labels')}</MenuItem>
              {labels.map(label => <MenuItem key={label._id} value={label._id}>{label.name}</MenuItem>)}
            </Select>
          </Box>

          {/* Checklist */}
          <Box sx={{ backgroundColor: 'obsidian.soft', border: (theme) => `1px solid ${theme.palette.obsidian.border}`, borderRadius: '14px', p: 2 }}>
            <Typography sx={{ fontWeight: 600, fontSize: '14px', display: 'flex', alignItems: 'center', gap: 1, mb: 1, color: 'text.primary' }}>
              <TaskAltOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} /> {tr('Checklist', 'Checklist')}
            </Typography>
            <Select
              value={draftFilters.checklist}
              onChange={event => updateFilter('checklist', event.target.value)}
              size="small"
              fullWidth
              sx={{
                backgroundColor: 'obsidian.card',
                color: 'text.primary',
                borderRadius: '12px',
                '& .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.border' },
                '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.borderStrong' },
                '& .MuiSvgIcon-root': { color: 'text.secondary' }
              }}
            >
              <MenuItem value="any">{tr('Bất kỳ trạng thái nào', 'Any status')}</MenuItem>
              <MenuItem value="with">{tr('Có checklist', 'Has checklist')}</MenuItem>
              <MenuItem value="without">{tr('Không có checklist', 'No checklist')}</MenuItem>
              <MenuItem value="completed">{tr('Checklist đã hoàn tất', 'Checklist completed')}</MenuItem>
              <MenuItem value="incomplete">{tr('Checklist chưa hoàn tất', 'Checklist incomplete')}</MenuItem>
            </Select>
          </Box>

          {/* Attachments */}
          <Box sx={{ backgroundColor: 'obsidian.soft', border: (theme) => `1px solid ${theme.palette.obsidian.border}`, borderRadius: '14px', p: 2 }}>
            <Typography sx={{ fontWeight: 600, fontSize: '14px', display: 'flex', alignItems: 'center', gap: 1, mb: 1, color: 'text.primary' }}>
              <AttachFileOutlinedIcon fontSize="small" sx={{ color: 'text.secondary', transform: 'rotate(45deg)' }} /> {tr('Tệp đính kèm', 'Attachments')}
            </Typography>
            <Select
              value={draftFilters.attachments}
              onChange={event => updateFilter('attachments', event.target.value)}
              size="small"
              fullWidth
              sx={{
                backgroundColor: 'obsidian.card',
                color: 'text.primary',
                borderRadius: '12px',
                '& .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.border' },
                '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.borderStrong' },
                '& .MuiSvgIcon-root': { color: 'text.secondary' }
              }}
            >
              <MenuItem value="any">{tr('Bất kỳ', 'Any')}</MenuItem>
              <MenuItem value="with">{tr('Có tệp đính kèm', 'Has attachments')}</MenuItem>
              <MenuItem value="without">{tr('Không có tệp đính kèm', 'No attachments')}</MenuItem>
            </Select>
          </Box>
        </Box>
      </Box>

      {/* Custom fields */}
      <Box sx={{ backgroundColor: 'obsidian.soft', border: (theme) => `1px solid ${theme.palette.obsidian.border}`, borderRadius: '14px', p: 2, mb: 3 }}>
        <Typography sx={{ fontWeight: 600, fontSize: '14px', display: 'flex', alignItems: 'center', gap: 1, mb: 1, color: 'text.primary' }}>
          <TuneOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} /> {tr('Trường tùy chỉnh', 'Custom fields')}
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Select
            value="any"
            size="small"
            sx={{
              flex: 1,
              backgroundColor: 'obsidian.card',
              color: 'text.primary',
              borderRadius: '12px',
              '& .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.border' },
              '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.borderStrong' },
              '& .MuiSvgIcon-root': { color: 'text.secondary' }
            }}
          >
            <MenuItem value="any">{tr('Bất kỳ trường nào', 'Any field')}</MenuItem>
          </Select>
          <Select
            value="any"
            size="small"
            sx={{
              flex: 1,
              backgroundColor: 'obsidian.card',
              color: 'text.primary',
              borderRadius: '12px',
              '& .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.border' },
              '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.borderStrong' },
              '& .MuiSvgIcon-root': { color: 'text.secondary' }
            }}
          >
            <MenuItem value="any">{tr('Bất kỳ giá trị nào', 'Any value')}</MenuItem>
          </Select>
          <TextField
            placeholder={tr('Nhập giá trị...', 'Enter value...')}
            variant="outlined"
            size="small"
            sx={{
              flex: 1.5,
              '& .MuiOutlinedInput-root': {
                backgroundColor: 'obsidian.card',
                color: 'text.primary',
                borderRadius: '12px'
              },
              '& .MuiInputBase-input::placeholder': { color: 'text.disabled', opacity: 1, fontSize: '13px' }
            }}
          />
        </Box>
      </Box>

      {/* Footer */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pt: 2, borderTop: (theme) => `1px solid ${theme.palette.obsidian.border}` }}>
        <Button variant="outlined" startIcon={<BookmarkBorderOutlinedIcon />}>
          {tr('Lưu bộ lọc', 'Save filter')}
        </Button>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" onClick={onClose}>
            {tr('Hủy', 'Cancel')}
          </Button>
          <Button variant="contained" onClick={() => { onApply(draftFilters); onClose() }} startIcon={<FilterAltOutlinedIcon />}>
            {tr('Áp dụng', 'Apply')}
          </Button>
        </Box>
      </Box>
    </Popover>
  )
}

export default BoardBarFilterPopover
