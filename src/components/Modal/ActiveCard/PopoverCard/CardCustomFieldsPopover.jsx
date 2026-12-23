import Box from '@mui/material/Box'
import Popover from '@mui/material/Popover'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import CloseIcon from '@mui/icons-material/Close'
import Button from '@mui/material/Button'
import AutoFixHighOutlinedIcon from '@mui/icons-material/AutoFixHighOutlined'
import DragIndicatorIcon from '@mui/icons-material/DragIndicator'
import EditIcon from '@mui/icons-material/Edit'
import MoreHorizIcon from '@mui/icons-material/MoreHoriz'
import AddIcon from '@mui/icons-material/Add'
import TextField from '@mui/material/TextField'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import Avatar from '@mui/material/Avatar'

// Icons for fields
import TextFieldsIcon from '@mui/icons-material/TextFields'
import NumbersIcon from '@mui/icons-material/Numbers'
import TaskAltIcon from '@mui/icons-material/TaskAlt'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import PersonOutlineIcon from '@mui/icons-material/PersonOutline'
import CheckBoxOutlinedIcon from '@mui/icons-material/CheckBoxOutlined'
import LinkIcon from '@mui/icons-material/Link'
import AttachMoneyIcon from '@mui/icons-material/AttachMoney'
import Checkbox from '@mui/material/Checkbox'
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import { useLanguage } from '~/i18n'

function CardCustomFieldsPopover({ anchorEl, isOpen, onClose }) {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)

  const fields = [
    { icon: <TextFieldsIcon fontSize="small" sx={{ color: 'text.secondary' }} />, label: tr('Khách hàng', 'Client'), type: 'text', value: 'Acme Inc.' },
    { icon: <NumbersIcon fontSize="small" sx={{ color: 'text.secondary' }} />, label: tr('Ước tính (Giờ)', 'Estimate (Hours)'), type: 'number', value: '8' },
    { icon: <TaskAltIcon fontSize="small" sx={{ color: 'text.secondary' }} />, label: tr('Độ ưu tiên', 'Priority'), type: 'select', value: <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'error.main' }}/> {tr('Cao', 'High')}</Box> },
    { icon: <CalendarMonthIcon fontSize="small" sx={{ color: 'text.secondary' }} />, label: 'Sprint', type: 'select', value: <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}><CalendarMonthIcon fontSize="small" /> {tr('Sprint 3 (1/9 - 14/9)', 'Sprint 3 (Sep 1 - Sep 14)')}</Box> },
    { icon: <PersonOutlineIcon fontSize="small" sx={{ color: 'text.secondary' }} />, label: tr('Người phụ trách (Tùy chỉnh)', 'Assignee (Custom)'), type: 'select', value: <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Avatar src="https://i.pravatar.cc/150?img=11" sx={{ width: 18, height: 18 }}/> {tr('Bạn', 'You')}</Box> },
    { icon: <CheckBoxOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} />, label: tr('Cần duyệt', 'Needs Review'), type: 'checkbox', value: true },
    { icon: <LinkIcon fontSize="small" sx={{ color: 'text.secondary' }} />, label: tr('Liên kết tham chiếu', 'Reference Link'), type: 'text', value: 'https://www.figma.com/file/abc123' },
    { icon: <AttachMoneyIcon fontSize="small" sx={{ color: 'text.secondary' }} />, label: tr('Ngân sách', 'Budget'), type: 'number', value: '500' }
  ]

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
          width: '560px',
          maxWidth: 'calc(100vw - 24px)',
          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
          boxShadow: (theme) => theme.palette.obsidian.shadowModal,
          padding: '16px'
        }
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography sx={{ fontWeight: 600, fontSize: '18px', display: 'flex', alignItems: 'center', gap: 1, color: 'text.primary' }}>
          <AutoFixHighOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} /> {tr('Trường tùy chỉnh', 'Custom Fields')}
        </Typography>
        <IconButton size="small" onClick={onClose} sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>
      <Typography sx={{ color: 'text.secondary', fontSize: '13.5px', mb: 3 }}>
        {tr('Thêm trường tùy chỉnh để lưu trữ thông tin quan trọng.', 'Add custom fields to store important information.')}
      </Typography>

      <Typography sx={{ fontWeight: 600, fontSize: '14px', mb: 1, color: 'text.primary' }}>{tr('Thêm trường mới', 'Add a new field')}</Typography>
      <Box sx={{ display: 'flex', gap: 1.5, mb: 4 }}>
        <Select
          value="text"
          size="small"
          sx={{
            width: '130px',
            backgroundColor: 'obsidian.soft',
            color: 'text.primary',
            borderRadius: '12px',
            '& .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.border' },
            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'obsidian.borderStrong' },
            '& .MuiSvgIcon-root': { color: 'text.secondary' }
          }}
        >
          <MenuItem value="text"><Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><TextFieldsIcon fontSize="small" /> {tr('Văn bản', 'Text')}</Box></MenuItem>
        </Select>
        <TextField
          fullWidth
          placeholder={tr('Tên trường (VD: Khách hàng, Sprint, Ước tính...)', 'Field name (e.g. Client, Sprint, Estimate...)')}
          variant="outlined"
          size="small"
          sx={{
            flex: 1,
            '& .MuiOutlinedInput-root': {
              backgroundColor: 'obsidian.soft',
              color: 'text.primary',
              borderRadius: '12px'
            },
            '& .MuiInputBase-input::placeholder': { color: 'text.disabled', opacity: 1 }
          }}
        />
        <Button variant="contained" sx={{ px: 3, whiteSpace: 'nowrap' }}>
          {tr('Thêm trường', 'Add field')}
        </Button>
      </Box>

      <Typography sx={{ fontWeight: 600, fontSize: '14px', mb: 2, color: 'text.primary' }}>{tr('Các trường tùy chỉnh của bạn', 'Your custom fields')}</Typography>
      
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 3 }}>
        {fields.map((f, idx) => (
          <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <DragIndicatorIcon sx={{ color: 'text.disabled', cursor: 'grab', fontSize: '20px' }} />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '160px' }}>
              {f.icon}
              <Typography sx={{ fontSize: '14px', color: 'text.primary' }}>{f.label}</Typography>
            </Box>
            
            {f.type === 'text' || f.type === 'number' ? (
              <Box sx={{
                flex: 1,
                backgroundColor: 'obsidian.soft',
                borderRadius: '12px',
                border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                p: '6px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <Typography sx={{ fontSize: '14px', color: f.type === 'text' && f.value.startsWith('http') ? 'text.secondary' : 'text.primary' }}>{f.value}</Typography>
                {f.type === 'number' && (
                  <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <KeyboardArrowUpIcon sx={{ fontSize: '14px', color: 'text.secondary', cursor: 'pointer', '&:hover': { color: 'text.primary' } }} />
                    <KeyboardArrowDownIcon sx={{ fontSize: '14px', color: 'text.secondary', cursor: 'pointer', '&:hover': { color: 'text.primary' } }} />
                  </Box>
                )}
              </Box>
            ) : f.type === 'select' ? (
              <Box sx={{
                flex: 1,
                backgroundColor: 'obsidian.soft',
                borderRadius: '12px',
                border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                p: '6px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer'
              }}>
                <Box sx={{ fontSize: '14px', color: 'text.primary' }}>{f.value}</Box>
                <KeyboardArrowDownIcon sx={{ color: 'text.secondary', fontSize: '18px' }} />
              </Box>
            ) : f.type === 'checkbox' ? (
              <Box sx={{ flex: 1 }}>
                <Checkbox
                  checked={f.value}
                  size="small"
                  sx={{ color: 'text.secondary', '&.Mui-checked': { color: 'primary.main' }, p: 0, ml: 1 }}
                />
              </Box>
            ) : null}

            <IconButton size="small" sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}><EditIcon fontSize="small" /></IconButton>
            <IconButton size="small" sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}><MoreHorizIcon fontSize="small" /></IconButton>
          </Box>
        ))}
      </Box>

      <Button
        fullWidth
        startIcon={<AddIcon />}
        sx={{
          color: 'text.primary',
          border: (theme) => `1px dashed ${theme.palette.obsidian.borderStrong}`,
          p: 1.25,
          borderRadius: '999px',
          '&:hover': { backgroundColor: 'obsidian.soft', borderColor: (theme) => theme.palette.obsidian.borderStrong }
        }}
      >
        {tr('Thêm trường tùy chỉnh khác', 'Add another custom field')}
      </Button>
    </Popover>
  )
}

export default CardCustomFieldsPopover
