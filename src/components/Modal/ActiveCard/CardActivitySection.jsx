import { useState, useMemo } from 'react'
import moment from 'moment'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined'
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined'

import { useSelector } from 'react-redux'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { useLanguage } from '~/i18n'

const getItemTimestamp = (item) => item?.commentedAt || item?.commentAt || item?.createdAt || item?.timestamp || item?.updatedAt

function CardActivitySection({ comments = [], activities = [], onUpdateComment }) {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const currentUser = useSelector(selectCurrentUser)
  const [activeTab, setActiveTab] = useState('all')

  const filterTabs = [
    { key: 'all', label: tr('Tất cả', 'All') },
    { key: 'comments', label: tr('Bình luận', 'Comments') },
    { key: 'activities', label: tr('Nhật ký', 'Activity') }
  ]

  const handleAddCardComment = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      const content = event.target?.value.trim()
      if (!content) return

      const commentToAdd = {
        userAvatar: currentUser?.avatar,
        userDisplayName: currentUser?.displayName,
        content
      }
      onUpdateComment(commentToAdd)
      event.target.value = ''
    }
  }

  const timelineItems = useMemo(() => {
    const commentEntries = (comments || []).map((comment, idx) => ({
      ...comment,
      _kind: 'comment',
      _key: comment?._id || `comment-${idx}`,
      _ts: getItemTimestamp(comment)
    }))

    const activityEntries = (activities || []).map((activity, idx) => ({
      ...activity,
      _kind: 'activity',
      _key: activity?._id || `activity-${idx}`,
      _ts: getItemTimestamp(activity)
    }))

    let merged = []
    if (activeTab === 'comments') {
      merged = commentEntries
    } else if (activeTab === 'activities') {
      merged = activityEntries
    } else {
      merged = [...commentEntries, ...activityEntries]
    }

    return merged.sort((a, b) => {
      const timeA = a._ts ? new Date(a._ts).getTime() : 0
      const timeB = b._ts ? new Date(b._ts).getTime() : 0
      return timeB - timeA
    })
  }, [comments, activities, activeTab])

  return (
    <Box sx={{ mt: 2 }}>
      {/* Xử lý thêm comment vào Card */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 2 }}>
        <Avatar
          sx={{ width: 36, height: 36, cursor: 'pointer', border: (theme) => `1px solid ${theme.palette.obsidian.borderStrong}` }}
          alt={currentUser?.displayName || tr('người dùng', 'user')}
          src={currentUser?.avatar}
        />
        <TextField
          fullWidth
          placeholder={tr('Viết bình luận...', 'Write a comment...')}
          type="text"
          variant="outlined"
          multiline
          onKeyDown={handleAddCardComment}
          sx={{
            '& .MuiOutlinedInput-root': {
              color: 'text.primary',
              bgcolor: 'obsidian.card',
              borderRadius: '12px'
            },
            '& textarea::placeholder': { color: 'text.disabled', opacity: 1 }
          }}
        />
      </Box>

      {/* Pill filter tabs */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 2, flexWrap: 'wrap' }}>
        {filterTabs.map((tab) => {
          const isActive = activeTab === tab.key
          return (
            <Box
              key={tab.key}
              component="button"
              type="button"
              onClick={() => setActiveTab(tab.key)}
              sx={{
                px: 1.5,
                py: 0.5,
                borderRadius: '999px',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
                border: (theme) => `1px solid ${isActive ? theme.palette.primary.main : theme.palette.obsidian.border}`,
                bgcolor: isActive ? 'primary.main' : 'obsidian.chip',
                color: isActive ? 'primary.contrastText' : 'text.secondary',
                transition: 'background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease',
                '&:hover': {
                  bgcolor: isActive ? 'primary.main' : 'obsidian.chipHover',
                  color: isActive ? 'primary.contrastText' : 'text.primary'
                }
              }}
            >
              {tab.label}
            </Box>
          )
        })}
      </Box>

      {/* Hiển thị danh sách hoạt động & bình luận */}
      {timelineItems.length === 0 && (
        <Typography sx={{ pl: '45px', fontSize: '14px', fontWeight: 500, color: 'text.secondary' }}>
          {tr('Chưa có hoạt động nào!', 'No activity yet!')}
        </Typography>
      )}

      {timelineItems.map((entry) => {
        const formattedTime = entry._ts ? moment(entry._ts).format('DD/MM/YYYY HH:mm') : ''

        if (entry._kind === 'activity') {
          const isAutomation = entry?.type === 'AUTOMATION_EXECUTED'
          const actorName = entry?.userDisplayName || entry?.actor?.displayName || entry?.user?.displayName
          const activityText = entry?.message || entry?.content || entry?.description || entry?.action || tr('Cập nhật hoạt động thẻ', 'Card activity updated')

          return (
            <Box
              key={entry._key}
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1.25,
                py: 1,
                px: 1.25,
                mb: 1,
                borderRadius: '12px',
                bgcolor: 'obsidian.card',
                border: (theme) => `1px solid ${theme.palette.obsidian.border}`
              }}
            >
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: '999px',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                  bgcolor: 'obsidian.chip',
                  color: isAutomation ? 'warning.main' : 'text.secondary'
                }}
              >
                {isAutomation
                  ? <AutoAwesomeOutlinedIcon sx={{ fontSize: '16px !important' }} />
                  : <HistoryOutlinedIcon sx={{ fontSize: '16px !important' }} />
                }
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontSize: '13px', color: 'text.primary', lineHeight: 1.45, wordBreak: 'break-word' }}>
                  {actorName && <Box component="strong" sx={{ mr: 0.5 }}>{actorName}</Box>}
                  {activityText}
                </Typography>
                {formattedTime && (
                  <Typography sx={{ fontSize: '11.5px', color: 'text.secondary', mt: 0.25 }}>
                    {formattedTime}
                  </Typography>
                )}
              </Box>
            </Box>
          )
        }

        return (
          <Box sx={{ display: 'flex', gap: 1, width: '100%', mb: 1.5 }} key={entry._key}>
            <Tooltip title={entry?.userDisplayName || ''}>
              <Avatar
                sx={{ width: 32, height: 32, cursor: 'pointer', border: (theme) => `1px solid ${theme.palette.obsidian.borderStrong}` }}
                alt={entry?.userDisplayName}
                src={entry?.userAvatar}
              />
            </Tooltip>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: 1 }}>
                <Typography variant="span" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  {entry?.userDisplayName}
                </Typography>
                {formattedTime && (
                  <Typography variant="span" sx={{ fontSize: '12px', color: 'text.secondary' }}>
                    {formattedTime}
                  </Typography>
                )}
              </Box>

              <Box sx={{
                display: 'block',
                bgcolor: 'obsidian.card',
                color: 'text.primary',
                p: '10px 14px',
                mt: '4px',
                border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                borderRadius: '14px',
                wordBreak: 'break-word'
              }}>
                {entry?.content}
              </Box>
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}

export default CardActivitySection
