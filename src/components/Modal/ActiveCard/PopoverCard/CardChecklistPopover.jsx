import Box from '@mui/material/Box'
import Popover from '@mui/material/Popover'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import CloseIcon from '@mui/icons-material/Close'
import Button from '@mui/material/Button'
import AddIcon from '@mui/icons-material/Add'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Checkbox from '@mui/material/Checkbox'
import LinearProgress from '@mui/material/LinearProgress'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { useState, useRef } from 'react'
import TextField from '@mui/material/TextField'
import Stack from '@mui/material/Stack'
import {
  createChecklist,
  updateChecklist,
  deleteChecklist,
  createChecklistItem,
  updateChecklistItem,
  deleteChecklistItem
} from '~/apis'
import { appToast as toast } from '~/utils/toast'
import { useDispatch } from 'react-redux'
import { updateCurrentActiveCard } from '~/redux/activeCard/activeCardSlice'
import { fetchBoardDetailsAPI, updateCardInCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'
import { confirm } from '~/utils/ConfirmDialog'
import { useLanguage } from '~/i18n'

function CardChecklistPopover({ card, anchorEl, isOpen, onClose }) {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const dispatch = useDispatch()
  const [checkListName, setCheckListName] = useState('')
  const [checkListNameItem, setCheckListNameItem] = useState('')
  const [openNewCheckList, setOpenNewCheckList] = useState(false)
  const [openId, setOpenId] = useState(null)

  const [editingChecklistId, setEditingChecklistId] = useState(null)
  const [editingChecklistName, setEditingChecklistName] = useState('')
  const cancelChecklistEditRef = useRef(false)

  const [editingItemId, setEditingItemId] = useState(null)
  const [editingItemName, setEditingItemName] = useState('')
  const cancelItemEditRef = useRef(false)

  const toggleOpen = (value, setValue) => {
    setValue(!value)
  }
  const toggleOpenId = (id) => {
    setOpenId(prev => prev === id ? null : id)
  }

  const syncCardState = (updatedCard) => {
    const mergedCard = {
      ...card,
      ...updatedCard,
      labels: updatedCard?.labels ?? card?.labels,
      members: updatedCard?.members ?? card?.members,
      activities: updatedCard?.activities ?? card?.activities
    }
    dispatch(updateCurrentActiveCard(mergedCard))
    dispatch(updateCardInCurrentActiveBoard(mergedCard))
    return mergedCard
  }

  const handleCreateCheckList = async () => {
    const name = checkListName.trim()
    if (!name) return
    try {
      const updatedCard = await createChecklist(card._id, { name })
      syncCardState(updatedCard)
      toast.success(tr('Thêm thành công', 'Added successfully'))
      setCheckListName('')
      toggleOpen(openNewCheckList, setOpenNewCheckList)
    } catch {
      toast.error(tr('Không thể tạo danh sách kiểm tra', 'Could not create checklist'))
    }
  }

  const handleStartRenameChecklist = (item) => {
    cancelChecklistEditRef.current = false
    setEditingChecklistId(item._id)
    setEditingChecklistName(item.name || '')
  }

  const handleSaveRenameChecklist = async (item) => {
    if (cancelChecklistEditRef.current) {
      cancelChecklistEditRef.current = false
      setEditingChecklistId(null)
      return
    }
    const name = editingChecklistName.trim()
    setEditingChecklistId(null)
    if (!name || name === item.name) return
    try {
      const updatedCard = await updateChecklist(card._id, item._id, { name })
      syncCardState(updatedCard)
      toast.success(tr('Đã cập nhật tên danh sách', 'Checklist name updated'))
    } catch {
      toast.error(tr('Không thể đổi tên danh sách kiểm tra', 'Could not rename checklist'))
    }
  }

  const handleCreateCheckListItem = async (checkListId) => {
    const name = checkListNameItem.trim()
    if (!name) return
    try {
      const updatedCard = await createChecklistItem(card._id, checkListId, { name })
      syncCardState(updatedCard)
      toast.success(tr('Thêm thành công', 'Added successfully'))
      setCheckListNameItem('')
      setOpenId(null)
    } catch {
      toast.error(tr('Không thể thêm công việc', 'Could not add task'))
    }
  }

  const handleToggleCheckListItem = async (checkListId, checkListItemId, isSuccess) => {
    try {
      const updatedCard = await updateChecklistItem(card._id, checkListId, checkListItemId, { isSuccess })
      syncCardState(updatedCard)
      if (updatedCard?.columnId && updatedCard.columnId !== card.columnId) {
        if (card?.boardId) {
          dispatch(fetchBoardDetailsAPI(card.boardId))
        }
        toast.info(tr('Checklist hoàn tất — thẻ đã tự động chuyển cột!', 'Checklist completed — card automatically moved to another column!'))
      }
    } catch {
      toast.error(tr('Không thể cập nhật trạng thái công việc', 'Could not update task status'))
    }
  }

  const handleStartRenameItem = (subItem) => {
    cancelItemEditRef.current = false
    setEditingItemId(subItem._id)
    setEditingItemName(subItem.name || '')
  }

  const handleSaveRenameItem = async (checkListId, subItem) => {
    if (cancelItemEditRef.current) {
      cancelItemEditRef.current = false
      setEditingItemId(null)
      return
    }
    const name = editingItemName.trim()
    setEditingItemId(null)
    if (!name || name === subItem.name) return
    try {
      const updatedCard = await updateChecklistItem(card._id, checkListId, subItem._id, { name })
      syncCardState(updatedCard)
    } catch {
      toast.error(tr('Không thể đổi tên công việc', 'Could not rename task'))
    }
  }

  const handleDeleteCheckList = async (checkListId) => {
    const result = await confirm(
      tr('Bạn có chắc muốn xóa danh sách kiểm tra này?', 'Are you sure you want to delete this checklist?'),
      tr('Xóa', 'Delete')
    )
    if (!result.isConfirmed) return

    try {
      const updatedCard = await deleteChecklist(card._id, checkListId)
      syncCardState(updatedCard)
      toast.success(tr('Đã xóa danh sách kiểm tra', 'Checklist deleted'))
    } catch {
      toast.error(tr('Không thể xóa danh sách kiểm tra', 'Could not delete checklist'))
    }
  }

  const handleDeleteCheckListItem = async (checkListId, checkListItemId) => {
    const result = await confirm(
      tr('Bạn có chắc muốn xóa công việc này?', 'Are you sure you want to delete this task?'),
      tr('Xóa', 'Delete')
    )
    if (!result.isConfirmed) return

    try {
      const updatedCard = await deleteChecklistItem(card._id, checkListId, checkListItemId)
      syncCardState(updatedCard)
      toast.success(tr('Đã xóa công việc', 'Task deleted'))
    } catch {
      toast.error(tr('Không thể xóa công việc', 'Could not delete task'))
    }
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
          width: '380px',
          maxWidth: 'calc(100vw - 24px)',
          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
          boxShadow: (theme) => theme.palette.obsidian.shadowModal
        }
      }}
    >
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography sx={{ fontWeight: 600, fontSize: '18px', display: 'flex', alignItems: 'center', gap: 1, color: 'text.primary' }}>
            <CheckCircleIcon fontSize="small" sx={{ color: 'text.secondary' }} /> {tr('Danh sách công việc', 'Checklists')}
          </Typography>
          <IconButton size="small" onClick={onClose} sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
        <Typography sx={{ color: 'text.secondary', fontSize: '13.5px', mb: 2 }}>
          {tr('Chia nhỏ công việc thành các bước nhỏ hơn và theo dõi tiến độ.', 'Break work into smaller steps and track progress.')}
        </Typography>

        {card?.checkList?.map((item) => {
          const totalSub = item?.subItems?.length || 0
          const doneSub = item?.subItems?.filter(subItem => subItem.isSuccess).length || 0
          const pct = totalSub ? Math.round((doneSub / totalSub) * 100) : 0

          return (
            <Box key={item._id} sx={{
              backgroundColor: 'obsidian.soft',
              border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
              borderRadius: '14px',
              p: 2,
              mb: 2
            }}>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1 }}>
                  {editingChecklistId === item._id ? (
                    <TextField
                      autoFocus
                      fullWidth
                      size="small"
                      value={editingChecklistName}
                      onChange={(e) => setEditingChecklistName(e.target.value)}
                      onBlur={() => handleSaveRenameChecklist(item)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleSaveRenameChecklist(item)
                        }
                        if (e.key === 'Escape') {
                          cancelChecklistEditRef.current = true
                          setEditingChecklistId(null)
                        }
                      }}
                      sx={{
                        flex: 1,
                        '& .MuiOutlinedInput-root': {
                          fontSize: '14px',
                          fontWeight: 600,
                          backgroundColor: 'obsidian.card',
                          borderRadius: '10px'
                        },
                        '& .MuiOutlinedInput-input': {
                          py: 0.5,
                          px: 1
                        }
                      }}
                    />
                  ) : (
                    <Typography
                      onClick={() => handleStartRenameChecklist(item)}
                      sx={{
                        fontWeight: 600,
                        flex: 1,
                        color: 'text.primary',
                        cursor: 'pointer',
                        borderRadius: '8px',
                        px: 0.5,
                        py: 0.25,
                        '&:hover': { bgcolor: 'obsidian.chip' }
                      }}
                    >
                      {item.name}
                    </Typography>
                  )}
                  <Typography sx={{ color: 'text.secondary', fontSize: '12px', flexShrink: 0 }}>{doneSub}/{totalSub}</Typography>
                  <IconButton
                    size="small"
                    onClick={() => handleStartRenameChecklist(item)}
                    sx={{ color: 'text.secondary', p: 0.5, '&:hover': { color: 'text.primary' } }}
                    aria-label={tr('Đổi tên danh sách kiểm tra', 'Rename checklist')}
                  >
                    <EditOutlinedIcon sx={{ fontSize: '16px' }} />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => handleDeleteCheckList(item._id)}
                    sx={{ color: 'text.secondary', p: 0.5, '&:hover': { color: 'error.main' } }}
                    aria-label={tr('Xóa danh sách kiểm tra', 'Delete checklist')}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <LinearProgress
                    variant="determinate"
                    value={pct}
                    sx={{
                      flex: 1,
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: 'obsidian.chip',
                      '& .MuiLinearProgress-bar': { borderRadius: 3, backgroundColor: 'success.main' }
                    }}
                  />
                  <Typography sx={{ fontSize: '12px', color: 'text.secondary', minWidth: 34, textAlign: 'right' }}>{pct}%</Typography>
                </Box>

                <Box sx={{ display: 'flex', gap: 0.5, mb: 1, flexDirection: 'column' }}>
                  {totalSub > 0 && item?.subItems?.map((subItem) => (
                    <Box key={subItem._id} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <Checkbox
                        checked={Boolean(subItem.isSuccess)}
                        onChange={(event) => handleToggleCheckListItem(item._id, subItem._id, event.target.checked)}
                        sx={{ color: 'text.secondary', p: 0.5, '&.Mui-checked': { color: 'success.main' } }}
                      />
                      {editingItemId === subItem._id ? (
                        <TextField
                          autoFocus
                          fullWidth
                          size="small"
                          value={editingItemName}
                          onChange={(e) => setEditingItemName(e.target.value)}
                          onBlur={() => handleSaveRenameItem(item._id, subItem)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault()
                              handleSaveRenameItem(item._id, subItem)
                            }
                            if (e.key === 'Escape') {
                              cancelItemEditRef.current = true
                              setEditingItemId(null)
                            }
                          }}
                          sx={{
                            flex: 1,
                            '& .MuiOutlinedInput-root': {
                              fontSize: '13.5px',
                              backgroundColor: 'obsidian.card',
                              borderRadius: '10px'
                            },
                            '& .MuiOutlinedInput-input': {
                              py: 0.4,
                              px: 1
                            }
                          }}
                        />
                      ) : (
                        <Typography
                          onClick={() => handleStartRenameItem(subItem)}
                          sx={{
                            fontSize: '14px',
                            color: subItem.isSuccess ? 'text.secondary' : 'text.primary',
                            textDecoration: subItem.isSuccess ? 'line-through' : 'none',
                            flex: 1,
                            cursor: 'pointer',
                            borderRadius: '8px',
                            px: 0.5,
                            py: 0.25,
                            '&:hover': { bgcolor: 'obsidian.chip' }
                          }}
                        >
                          {subItem.name}
                        </Typography>
                      )}
                      <IconButton
                        size="small"
                        onClick={() => handleStartRenameItem(subItem)}
                        sx={{ color: 'text.secondary', p: 0.25, '&:hover': { color: 'text.primary' } }}
                        aria-label={tr('Đổi tên công việc', 'Rename task')}
                      >
                        <EditOutlinedIcon sx={{ fontSize: '15px' }} />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteCheckListItem(item._id, subItem._id)}
                        sx={{ color: 'text.secondary', p: 0.25, '&:hover': { color: 'error.main' } }}
                        aria-label={tr('Xóa công việc', 'Delete task')}
                      >
                        <DeleteOutlineIcon sx={{ fontSize: '16px' }} />
                      </IconButton>
                    </Box>
                  ))}
                </Box>
              </Box>

              {openId !== item._id ? (
                <Button
                  startIcon={<AddIcon />}
                  onClick={() => { toggleOpenId(item._id) }}
                  sx={{ color: 'text.primary', pl: 1.5, pr: 2, mt: 0.5, '&:hover': { backgroundColor: 'obsidian.chipHover' } }}
                >
                  {tr('Thêm nhiệm vụ', 'Add an item')}
                </Button>
              ) : (
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: '14px',
                    backgroundColor: 'obsidian.card',
                    border: (theme) => `1px solid ${theme.palette.obsidian.border}`
                  }}
                >
                  <Typography
                    sx={{
                      color: 'text.primary',
                      fontSize: 14,
                      fontWeight: 600,
                      mb: 1
                    }}
                  >
                    {tr('Tạo nhiệm vụ', 'Add item')}
                  </Typography>

                  <TextField
                    autoFocus
                    fullWidth
                    size="small"
                    placeholder={tr('Tên nhiệm vụ...', 'Item name...')}
                    value={checkListNameItem}
                    onChange={(e) => setCheckListNameItem(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleCreateCheckListItem(item._id)
                      }
                      if (e.key === 'Escape') {
                        toggleOpenId(item._id)
                      }
                    }}
                    sx={{
                      mb: 1.5,
                      '& .MuiOutlinedInput-root': {
                        color: 'text.primary',
                        backgroundColor: 'obsidian.soft',
                        borderRadius: '12px'
                      },
                      '& input::placeholder': {
                        color: 'text.disabled',
                        opacity: 1
                      }
                    }}
                  />

                  <Stack direction="row" spacing={1}>
                    <Button
                      className='interceptor-loading'
                      variant="contained"
                      size="small"
                      onClick={() => handleCreateCheckListItem(item._id)}
                      disabled={!checkListNameItem.trim()}
                    >
                      {tr('Tạo', 'Create')}
                    </Button>

                    <Button
                      size="small"
                      onClick={() => { toggleOpenId(item._id) }}
                      sx={{
                        color: 'text.secondary',
                        '&:hover': {
                          backgroundColor: 'obsidian.chipHover',
                          color: 'text.primary'
                        }
                      }}
                    >
                      {tr('Hủy', 'Cancel')}
                    </Button>
                  </Stack>
                </Box>
              )}
            </Box>
          )
        })}

        {!openNewCheckList ? (
          <Button
            fullWidth
            startIcon={<AddIcon />}
            onClick={() => { toggleOpen(openNewCheckList, setOpenNewCheckList) }}
            sx={{
              color: 'text.primary',
              backgroundColor: 'obsidian.soft',
              border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
              justifyContent: 'flex-start',
              px: 2,
              '&:hover': {
                backgroundColor: 'obsidian.chipHover'
              }
            }}
          >
            {tr('Thêm danh sách kiểm tra', 'Add checklist')}
          </Button>
        ) : (
          <Box
            sx={{
              p: 1.5,
              borderRadius: '14px',
              backgroundColor: 'obsidian.soft',
              border: (theme) => `1px solid ${theme.palette.obsidian.border}`
            }}
          >
            <Typography
              sx={{
                color: 'text.primary',
                fontSize: 14,
                fontWeight: 600,
                mb: 1
              }}
            >
              {tr('Tạo danh sách kiểm tra', 'Create checklist')}
            </Typography>

            <TextField
              autoFocus
              fullWidth
              size="small"
              placeholder={tr('Tên danh sách kiểm tra...', 'Checklist title...')}
              value={checkListName}
              onChange={(e) => setCheckListName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleCreateCheckList()
                }
                if (e.key === 'Escape') {
                  toggleOpen(openNewCheckList, setOpenNewCheckList)
                }
              }}
              sx={{
                mb: 1.5,
                '& .MuiOutlinedInput-root': {
                  color: 'text.primary',
                  backgroundColor: 'obsidian.card',
                  borderRadius: '12px'
                },
                '& input::placeholder': {
                  color: 'text.disabled',
                  opacity: 1
                }
              }}
            />

            <Stack direction="row" spacing={1}>
              <Button
                className='interceptor-loading'
                variant="contained"
                size="small"
                onClick={handleCreateCheckList}
                disabled={!checkListName.trim()}
              >
                {tr('Tạo', 'Create')}
              </Button>

              <Button
                size="small"
                onClick={() => { toggleOpen(openNewCheckList, setOpenNewCheckList) }}
                sx={{
                  color: 'text.secondary',
                  '&:hover': {
                    backgroundColor: 'obsidian.chipHover',
                    color: 'text.primary'
                  }
                }}
              >
                {tr('Hủy', 'Cancel')}
              </Button>
            </Stack>
          </Box>
        )}
      </Box>
    </Popover>
  )
}

export default CardChecklistPopover
