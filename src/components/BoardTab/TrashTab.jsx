import React, { useState } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Paper from '@mui/material/Paper'
import Avatar from '@mui/material/Avatar'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import DeleteForeverIcon from '@mui/icons-material/DeleteForever'
import DeleteIcon from '@mui/icons-material/Delete'
import Tooltip from '@mui/material/Tooltip'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import { appToast as toast } from '~/utils/toast'
import { undoBoardApi, deleteBoardApi } from '~/apis'
import { useSelector, useDispatch } from 'react-redux'
import { selectCurrentBoards, fetchBoardsAPI } from '~/redux/activeBoard/activeBoardSlice'
import ReplayIcon from '@mui/icons-material/Replay'
import moment from 'moment'
import { alpha } from '@mui/material/styles'
import { confirm } from '~/utils/ConfirmDialog'
import { useLanguage } from '~/i18n'

const TrashTab = () => {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const dispatch = useDispatch()
  const boards = useSelector(selectCurrentBoards)
  const [openEmptyConfirm, setOpenEmptyConfirm] = useState(false)

  React.useEffect(() => {
    dispatch(fetchBoardsAPI('?q[type]=trash'))
  }, [dispatch])

  const handleRestore = (board) => {
    undoBoardApi(board._id).then(() => {
      dispatch(fetchBoardsAPI('?q[type]=trash'))
    })
  }

  const handleDeletePermanently = async (board) => {
    const result = await confirm(
      tr(`Bạn có chắc muốn xóa vĩnh viễn ${board.title} này?`, `Are you sure you want to permanently delete "${board.title}"?`),
      tr('Xóa vĩnh viễn board', 'Permanently delete board')
    )
    if (!result.isConfirmed) return

    await deleteBoardApi(board._id).then(() => {
      dispatch(fetchBoardsAPI('?q[type]=trash'))
    })
  }

  const handleEmptyTrash = () => {
    setOpenEmptyConfirm(false)
    toast.success(tr('Đã dọn sạch thùng rác!', 'Trash emptied!'))
  }


  return (
    <Box sx={{ flex: 1, padding: 4, overflowY: 'auto' }}>
      {/* Header Section */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, marginBottom: 0.5 }}>
            {tr('Thùng rác', 'Trash')}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {tr('Các board và mục trong thùng rác sẽ bị xóa vĩnh viễn sau 30 ngày', 'Boards and items in trash will be permanently deleted after 30 days')}
          </Typography>
        </Box>
        {boards.length > 0 && (
          <Button
            variant="outlined"
            startIcon={<DeleteForeverIcon />}
            onClick={() => setOpenEmptyConfirm(true)}
            sx={{
              borderRadius: '999px',
              fontWeight: 500,
              borderColor: (theme) => theme.palette.obsidian.borderStrong,
              color: 'text.primary',
              '&:hover': {
                borderColor: 'error.main',
                color: 'error.main',
                bgcolor: (theme) => alpha(theme.palette.error.main, 0.08)
              }
            }}
          >
            {tr('Xóa tất cả', 'Empty Trash')}
          </Button>
        )}
      </Box>

      {/* Trash Table */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          borderRadius: '16px',
          bgcolor: (theme) => theme.palette.obsidian.card,
          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
          boxShadow: (theme) => theme.palette.obsidian.shadowCard,
          overflow: 'hidden'
        }}
      >
        <Table sx={{ minWidth: 650 }}>
          <TableHead sx={{ backgroundColor: (theme) => theme.palette.obsidian.soft }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>{tr('Tên', 'Name')}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{tr('Loại', 'Type')}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{tr('Xóa bởi', 'Deleted By')}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{tr('Xóa lúc', 'Deleted At')}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>{tr('Hết hạn trong', 'Expires In')}</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>{tr('Hành động', 'Actions')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {boards.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                  <DeleteIcon sx={{ fontSize: 48, color: 'text.secondary', opacity: 0.4, mb: 1 }} />
                  <Typography variant="h6" sx={{ color: 'text.secondary' }}>
                    {tr('Thùng rác trống', 'Trash is empty')}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.disabled' }}>
                    {tr('Không có board hoặc mục nào bị xóa trong thùng rác.', 'There are no deleted boards or items in trash.')}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              boards.filter((board) => board._destroy === true).map((board) => (
                <TableRow key={board._id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  <TableCell>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {board.title}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={board.type === 'public' ? tr('Công khai', 'Public') : tr('Riêng tư', 'Private')}
                      size="small"
                      sx={{
                        borderRadius: '999px',
                        fontWeight: 500,
                        bgcolor: (theme) => theme.palette.obsidian.chip,
                        border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                        color: 'text.secondary'
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar src={board.avatar} alt={board.deletedBy} sx={{ width: 28, height: 28 }} />
                      <Typography variant="body2">{board.deletedBy}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>
                    {moment(board.deletedAt).format('DD/MM/YYYY')}
                  </TableCell>
                  <TableCell>
                    <Chip
                      icon={<Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'warning.main', ml: '10px !important' }} />}
                      label={tr(
                        `Còn ${moment(board.deletedAt).add(30, 'days').diff(moment(), 'days')} ngày`,
                        `${moment(board.deletedAt).add(30, 'days').diff(moment(), 'days')} days left`
                      )}
                      size="small"
                      sx={{
                        borderRadius: '999px',
                        fontWeight: 500,
                        bgcolor: (theme) => theme.palette.obsidian.chip,
                        border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                        color: 'text.primary'
                      }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title={tr('Khôi phục', 'Restore')}>
                      <IconButton
                        onClick={() => handleRestore(board)}
                        size="small"
                        sx={{
                          mr: 1,
                          color: 'text.secondary',
                          '&:hover': {
                            color: 'text.primary',
                            bgcolor: 'action.hover'
                          }
                        }}
                      >
                        <ReplayIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title={tr('Xóa vĩnh viễn', 'Delete permanently')}>
                      <IconButton
                        onClick={() => handleDeletePermanently(board)}
                        size="small"
                        sx={{
                          color: 'text.secondary',
                          '&:hover': {
                            color: 'error.main',
                            bgcolor: (theme) => alpha(theme.palette.error.main, 0.08)
                          }
                        }}
                      >
                        <DeleteForeverIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Confirmation Dialog for Empty Trash */}
      <Dialog open={openEmptyConfirm} onClose={() => setOpenEmptyConfirm(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: 'error.main' }}>
          {tr('Dọn sạch thùng rác?', 'Empty trash?')}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {tr(
              'Hành động này sẽ xóa vĩnh viễn tất cả các mục trong thùng rác và không thể hoàn tác. Bạn có chắc chắn muốn tiếp tục?',
              'This action will permanently delete all items in the trash and cannot be undone. Are you sure you want to continue?'
            )}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setOpenEmptyConfirm(false)} variant="outlined" size="small">
            {tr('Hủy', 'Cancel')}
          </Button>
          <Button onClick={handleEmptyTrash} variant="contained" color="error" size="small">
            {tr('Xóa vĩnh viễn tất cả', 'Delete all permanently')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default TrashTab
