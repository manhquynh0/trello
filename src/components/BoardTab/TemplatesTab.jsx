import React, { useState } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import SearchIcon from '@mui/icons-material/Search'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import AccountTreeIcon from '@mui/icons-material/AccountTree'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import MapIcon from '@mui/icons-material/Map'
import SpeedIcon from '@mui/icons-material/Speed'
import BugReportIcon from '@mui/icons-material/BugReport'
import CampaignIcon from '@mui/icons-material/Campaign'
import EventIcon from '@mui/icons-material/Event'
import PersonIcon from '@mui/icons-material/Person'
import { appToast as toast } from '~/utils/toast'
import { useLanguage } from '~/i18n'

const CATEGORY_LABELS = {
  All: ['Tất cả', 'All'],
  Engineering: ['Kỹ thuật', 'Engineering'],
  Marketing: ['Tiếp thị', 'Marketing'],
  Product: ['Sản phẩm', 'Product'],
  Operations: ['Vận hành', 'Operations'],
  Personal: ['Cá nhân', 'Personal']
}

const initialTemplates = [
  {
    id: 'tpl_1',
    title: ['Quản lý dự án', 'Project Management'],
    category: 'Engineering',
    description: [
      'Chia nhỏ các dự án phức tạp thành các đầu việc, hạn chót và cột mốc dễ quản lý.',
      'Structure complex projects into manageable tasks, deadlines, and milestones.'
    ],
    icon: <AccountTreeIcon sx={{ fontSize: 26, color: 'text.primary' }} />,
    boardCount: ['1.4k nhóm', '1.4k teams']
  },
  {
    id: 'tpl_2',
    title: ['Lịch nội dung', 'Content Calendar'],
    category: 'Marketing',
    description: [
      'Lên kế hoạch, đặt lịch và duyệt nội dung mạng xã hội, blog một cách dễ dàng.',
      'Plan, schedule, and review social media and blog content effortlessly.'
    ],
    icon: <CalendarMonthIcon sx={{ fontSize: 26, color: 'text.primary' }} />,
    boardCount: ['980 nhóm', '980 teams']
  },
  {
    id: 'tpl_3',
    title: ['Lộ trình sản phẩm', 'Product Roadmap'],
    category: 'Product',
    description: [
      'Đồng bộ đội ngũ kỹ thuật về mục tiêu sản phẩm, tính năng và lịch phát hành.',
      'Align your engineering team on product goals, features, and release schedules.'
    ],
    icon: <MapIcon sx={{ fontSize: 26, color: 'text.primary' }} />,
    boardCount: ['2.1k nhóm', '2.1k teams']
  },
  {
    id: 'tpl_4',
    title: ['Lập kế hoạch Sprint', 'Sprint Planning'],
    category: 'Engineering',
    description: [
      'Thiết lập quy trình Agile với các cột Backlog, Đang làm, Đang duyệt và Hoàn thành.',
      'Agile framework setup with Backlog, In Progress, Review, and Done columns.'
    ],
    icon: <SpeedIcon sx={{ fontSize: 26, color: 'text.primary' }} />,
    boardCount: ['3.5k nhóm', '3.5k teams']
  },
  {
    id: 'tpl_5',
    title: ['Theo dõi lỗi', 'Bug Tracking'],
    category: 'Engineering',
    description: [
      'Ghi nhận, phân loại và xử lý các lỗi phần mềm một cách có hệ thống.',
      'Capture, categorize, and resolve software bugs systematically.'
    ],
    icon: <BugReportIcon sx={{ fontSize: 26, color: 'text.primary' }} />,
    boardCount: ['1.1k nhóm', '1.1k teams']
  },
  {
    id: 'tpl_6',
    title: ['Chiến dịch tiếp thị', 'Marketing Campaign'],
    category: 'Marketing',
    description: [
      'Điều phối các hạng mục chiến dịch, tài nguyên quảng cáo và hợp tác influencer.',
      'Coordinate campaign deliverables, ad assets, and influencer outreach.'
    ],
    icon: <CampaignIcon sx={{ fontSize: 26, color: 'text.primary' }} />,
    boardCount: ['870 nhóm', '870 teams']
  },
  {
    id: 'tpl_7',
    title: ['Tổ chức sự kiện', 'Event Planning'],
    category: 'Operations',
    description: [
      'Sắp xếp diễn giả, tiệc, địa điểm và lịch trình cho sự kiện tiếp theo của bạn.',
      'Organize speakers, catering, venues, and schedule for your next event.'
    ],
    icon: <EventIcon sx={{ fontSize: 26, color: 'text.primary' }} />,
    boardCount: ['650 nhóm', '650 teams']
  },
  {
    id: 'tpl_8',
    title: ['Sắp xếp cá nhân', 'Personal Organizer'],
    category: 'Personal',
    description: [
      'Quản lý thói quen hằng ngày, mục tiêu sức khỏe và ghi chú cá nhân.',
      'Manage daily routines, habits, fitness goals, and personal notes.'
    ],
    icon: <PersonIcon sx={{ fontSize: 26, color: 'text.primary' }} />,
    boardCount: ['4.2k người dùng', '4.2k users']
  }
]

const categories = ['All', 'Engineering', 'Marketing', 'Product', 'Operations', 'Personal']

const TemplatesTab = () => {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [newBoardName, setNewBoardName] = useState('')

  const getCategoryLabel = (cat) => {
    const pair = CATEGORY_LABELS[cat]
    return pair ? tr(pair[0], pair[1]) : cat
  }

  const filteredTemplates = initialTemplates.filter(template => {
    const matchesCategory = selectedCategory === 'All' || template.category === selectedCategory
    const titleText = tr(template.title[0], template.title[1])
    const descText = tr(template.description[0], template.description[1])
    const matchesSearch = titleText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      descText.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const handleUseTemplate = () => {
    if (!newBoardName.trim()) {
      toast.error(tr('Vui lòng nhập tên Board!', 'Please enter a board name!'))
      return
    }
    toast.warning(tr('Chức năng này đang được phát triển!', 'This feature is under development!'))
    setSelectedTemplate(null)
    setNewBoardName('')
  }

  return (
    <Box sx={{ flex: 1, padding: 4, overflowY: 'auto' }}>
      {/* Header Section */}
      <Box sx={{ marginBottom: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, marginBottom: 0.5 }}>
          {tr('Mẫu bảng', 'Templates')}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {tr('Sử dụng các mẫu dựng sẵn để đội ngũ của bạn bắt đầu nhanh chóng', 'Use pre-built templates to get your team started quickly')}
        </Typography>
      </Box>

      {/* Filter and Search Bar */}
      <Box sx={{ display: 'flex', gap: 2, marginBottom: 3, flexWrap: 'wrap', alignItems: 'center' }}>
        <TextField
          placeholder={tr('Tìm kiếm mẫu...', 'Search templates...')}
          size="small"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start" sx={{ pl: 0.5 }}>
                <SearchIcon sx={{ color: 'text.secondary', fontSize: '1.1rem' }} />
              </InputAdornment>
            )
          }}
          sx={{
            minWidth: 280,
            flex: 1,
            '& .MuiOutlinedInput-root': {
              borderRadius: '999px',
              bgcolor: (theme) => theme.palette.obsidian.soft
            }
          }}
        />

        {/* Category Chips */}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat
            return (
              <Chip
                key={cat}
                label={getCategoryLabel(cat)}
                clickable
                onClick={() => setSelectedCategory(cat)}
                variant={isSelected ? 'filled' : 'outlined'}
                sx={{
                  borderRadius: '999px',
                  fontWeight: 500,
                  bgcolor: isSelected ? 'primary.main' : (theme) => theme.palette.obsidian.chip,
                  color: isSelected ? 'primary.contrastText' : 'text.primary',
                  borderColor: (theme) => theme.palette.obsidian.border,
                  '&:hover': {
                    bgcolor: isSelected ? 'primary.main' : (theme) => theme.palette.obsidian.chipHover,
                    opacity: isSelected ? 0.9 : 1
                  }
                }}
              />
            )
          })}
        </Box>
      </Box>

      {/* Template Grid */}
      <Grid container spacing={3}>
        {filteredTemplates.map((tpl) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={tpl.id}>
            <Card
              sx={{
                height: '100%',
                borderRadius: '16px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                bgcolor: (theme) => theme.palette.obsidian.card,
                border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                boxShadow: (theme) => theme.palette.obsidian.shadowCard,
                transition: 'all 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: (theme) => theme.palette.obsidian.shadowCardHover,
                  borderColor: (theme) => theme.palette.obsidian.borderStrong
                }
              }}
            >
              {/* Flat Neutral Header & Icon */}
              <Box
                sx={{
                  bgcolor: (theme) => theme.palette.obsidian.soft,
                  borderBottom: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                  p: 2.5,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <Box
                  sx={{
                    p: 1.25,
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: (theme) => theme.palette.obsidian.card,
                    border: (theme) => `1px solid ${theme.palette.obsidian.border}`
                  }}
                >
                  {tpl.icon}
                </Box>
                <Chip
                  label={getCategoryLabel(tpl.category)}
                  size="small"
                  sx={{
                    bgcolor: (theme) => theme.palette.obsidian.chip,
                    border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                    color: 'text.secondary',
                    fontWeight: 500,
                    borderRadius: '999px'
                  }}
                />
              </Box>

              {/* Card Body */}
              <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pt: 2.5 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                    {tr(tpl.title[0], tpl.title[1])}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.875rem', mb: 2 }}>
                    {tr(tpl.description[0], tpl.description[1])}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1.5, borderTop: (theme) => `1px solid ${theme.palette.obsidian.border}` }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                    {tr(tpl.boardCount[0], tpl.boardCount[1])}
                  </Typography>
                  <Button
                    size="small"
                    variant="contained"
                    color="primary"
                    onClick={() => {
                      setSelectedTemplate(tpl)
                      setNewBoardName(tr(tpl.title[0], tpl.title[1]))
                    }}
                    sx={{ borderRadius: '999px', px: 2, fontWeight: 500 }}
                  >
                    {tr('Dùng mẫu', 'Use Template')}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Modal to Use Template */}
      <Dialog open={Boolean(selectedTemplate)} onClose={() => setSelectedTemplate(null)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {tr('Tạo bảng từ mẫu', 'Create Board from Template')}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {tr('Mẫu:', 'Template:')} <strong>{selectedTemplate ? tr(selectedTemplate.title[0], selectedTemplate.title[1]) : ''}</strong>
            </Typography>
            <TextField
              label={tr('Tên bảng', 'Board Name')}
              fullWidth
              size="small"
              value={newBoardName}
              onChange={(e) => setNewBoardName(e.target.value)}
              placeholder={tr('VD: Sprint mới của tôi', 'e.g. My New Sprint')}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setSelectedTemplate(null)} variant="outlined" size="small">
            {tr('Hủy', 'Cancel')}
          </Button>
          <Button onClick={handleUseTemplate} variant="contained" color="primary" size="small">
            {tr('Tạo bảng', 'Create Board')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default TemplatesTab
