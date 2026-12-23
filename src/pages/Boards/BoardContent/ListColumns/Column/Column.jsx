import React from 'react'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Divider from '@mui/material/Divider'
import ListItemText from '@mui/material/ListItemText'
import ListItemIcon from '@mui/material/ListItemIcon'
import ContentCopy from '@mui/icons-material/ContentCopy'
import ContentPaste from '@mui/icons-material/ContentPaste'
import Tooltip from '@mui/material/Tooltip'
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import ListCards from './ListCards/ListCards'
const COLUMN_HEADER_HEIGHT = '48px'
const COLUMN_FOOTER_HEIGHT = '48px'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import TextField from '@mui/material/TextField'
import CloseIcon from '@mui/icons-material/Close'
import InputAdornment from '@mui/material/InputAdornment'
import QueueIcon from '@mui/icons-material/Queue'
import { appToast as toast } from '~/utils/toast'
import MoreHorizIcon from '@mui/icons-material/MoreHoriz'
import { confirm } from '~/utils/ConfirmDialog'
import { cloneDeep } from 'lodash'
import { createdNewCardAPI, deleteColumnApi, updateColumnDetaislApi } from '~/apis'
import {
  updateCurrentActiveBoard,
  selectCurrentActiveBoard
} from '~/redux/activeBoard/activeBoardSlice'
import { useDispatch, useSelector } from 'react-redux'
import ToggleFocusInput from '~/components/Form/ToggleFocusInput'
import { usePermission } from '~/customHooks/usePermission'
import { permission } from '~/config/rabcConfig'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { useLanguage } from '~/i18n'
function Column({ column }) {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const board = useSelector(selectCurrentActiveBoard)
  const user = useSelector(selectCurrentUser)
  const dispatch = useDispatch()
  const { hasPermission } = usePermission({ board, user })

  const [anchorEl, setAnchorEl] = React.useState(null)
  const [openNewCardForm, setOpenNewCardFormmset] = React.useState(false)
  const toggleOpenNewCardForm = () => {
    setOpenNewCardFormmset(!openNewCardForm)
  }
  const [newCardTitle, setNewCardTitle] = React.useState('')
  const MAX_CARDS_PER_COLUMN = 10
  const realCardCount = column.cards?.filter(card => !card.FE_PlaceholderCard).length || 0
  const isColumnFull = realCardCount >= MAX_CARDS_PER_COLUMN

  const addNewCard = async () => {
    if (isColumnFull) {
      toast.warning(tr(`Mỗi cột chỉ được tối đa ${MAX_CARDS_PER_COLUMN} thẻ!`, `Maximum ${MAX_CARDS_PER_COLUMN} cards per column!`))
      return
    }
    if (!newCardTitle.trim()) return
    const newBoard = cloneDeep(board)
    const newCard = {
      title: newCardTitle,
      columnId: column._id
    }
    const createdCard = await createdNewCardAPI({
      ...newCard,
      boardId: board?._id
    })
    const targetColumn = newBoard.columns.find(c => c._id === createdCard.columnId)
    if (
      targetColumn.cards.length === 1 &&
      targetColumn.cards[0].FE_PlaceholderCard
    ) {
      targetColumn.cards = []
      targetColumn.cardOrderIds = []
    }
    targetColumn.cards.push(createdCard)
    targetColumn.cardOrderIds.push(createdCard._id)
    toast.success(tr('Tạo thẻ thành công', 'Created Successfully'))
    dispatch(updateCurrentActiveBoard(newBoard))
    toggleOpenNewCardForm()
    setNewCardTitle('')
  }

  const deleteItem = async () => {
    handleClose()
    const result = await confirm(
      tr('Bạn có chắc muốn xóa cột này?', 'Are you sure you want to delete this column?'),
      tr('Xóa', 'Delete')
    )

    if (result.isConfirmed) {
      const newBoard = { ...board }
      newBoard.columns = newBoard.columns.filter(tagetColumn =>
        tagetColumn._id !== column._id
      )
      newBoard.columnOrderIds = newBoard.columnOrderIds.filter(id =>
        id !== column._id
      )
      await deleteColumnApi(column._id)
      dispatch(updateCurrentActiveBoard(newBoard))
      toast.success(tr('Xóa cột thành công', 'Deleted Successfully'))
    }

  }

  const open = Boolean(anchorEl)

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: column._id,
    data: { ...column }
  })
  const dndKitColumnStyles = {
    // touchAction : 'none',
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : undefined
  }
  const onUpdateColumnTitle = (newTitle) => {
    updateColumnDetaislApi(column._id, {
      title: newTitle
    }).then(() => {
      const newBoard = cloneDeep(board)
      newBoard.columns = newBoard.columns.map(c => {
        if (c._id !== column._id) return c
        return {
          ...c,
          title: newTitle
        }
      })
      dispatch(updateCurrentActiveBoard(newBoard))
    })
  }
  return (
    <div ref={setNodeRef}
      style={dndKitColumnStyles}
      {...attributes}
    >
      <Box
        sx={{
          minWidth: '282px',
          maxWidth: '282px',
          ml: 0.5,
          borderRadius: '22px',
          bgcolor: 'obsidian.column',
          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
          boxShadow: 'none',
          display: 'flex',
          flexDirection: 'column',
          height: 'fit-content',
          maxHeight: (theme) => `calc(${theme.trello.boardContentHeight} - ${theme.spacing(5)})`
        }} >
        {/* Header */}
        <Box {...listeners}
          sx={{
            px: 1.5,
            pt: 1.25,
            pb: 0.75,
            minHeight: COLUMN_HEADER_HEIGHT
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 0.5
            }}
          >
            {/* <Typography variant='h6' sx={{
              fontWeight: 'bold',
              cursor: 'pointer'
            }}>
              {column.title}
            </Typography> */}
            <ToggleFocusInput
              value={column.title}
              onChangedValue={onUpdateColumnTitle}
              data-no-dnd='true'
              inputFontSize="14px"
              sx={{ '& input': { color: 'text.primary', fontWeight: 600 }, '& .MuiOutlinedInput-root': { minHeight: 30 } }}

            />
            <Typography
              sx={{
                color: isColumnFull ? 'warning.main' : 'text.secondary',
                bgcolor: 'obsidian.chip',
                border: (theme) => `1px solid ${isColumnFull ? theme.palette.warning.main : theme.palette.obsidian.border}`,
                borderRadius: '999px',
                px: 1,
                py: 0.25,
                fontSize: '0.75rem',
                fontWeight: 500,
                lineHeight: 1.2,
                flexShrink: 0
              }}
            >
              {realCardCount}/{MAX_CARDS_PER_COLUMN}
            </Typography>
            <Box>
              <Tooltip title={tr('Tùy chọn', 'More')} placement="top">
                <IconButton
                  size="small"
                  onClick={handleClick}
                  aria-label={tr('Xem thêm', 'Show more')}
                  sx={{
                    color: 'text.secondary',
                    '&:hover': {
                      bgcolor: 'action.hover',
                      color: 'text.primary'
                    }
                  }}
                >
                  <MoreHorizIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              <Menu
                id="basic-menu"
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                MenuListProps={{
                  'aria-labelledby': 'basic-button-workspaces'
                }}
              >

                <MenuItem>
                  <ListItemIcon>
                    <ContentCopy fontSize="small" />
                  </ListItemIcon>
                  <ListItemText>{tr('Sao chép', 'Copy')}</ListItemText>

                </MenuItem>
                <MenuItem>
                  <ListItemIcon>
                    <ContentPaste fontSize="small" />
                  </ListItemIcon>
                  <ListItemText>{tr('Dán', 'Paste')}</ListItemText>

                </MenuItem>
                <Divider />

                {hasPermission(permission.DELETE_COLUMN) && (
                  <MenuItem onClick={deleteItem} sx={{
                    transition: 'all 0.2s',

                    '&:hover': {
                      color: 'error.main',
                      bgcolor: 'action.hover',

                      '& .delete-item-icon': {
                        color: 'error.main'
                      },
                      '& .MuiListItemText-primary': {
                        fontWeight: 600
                      }
                    }
                  }}
                  >
                    <ListItemIcon>
                      <DeleteRoundedIcon className='delete-item-icon' fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>{tr('Xóa cột', 'Delete Column')}</ListItemText>
                  </MenuItem>
                )}
              </Menu>
            </Box>
          </Box>
        </Box>

        {/* End Header */}

        {/* Main */}
        <ListCards cards={column.cards} />
        {/* End Main */}

        {/* Footer */}
        <Box sx={{
          px: 1.25,
          py: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: COLUMN_FOOTER_HEIGHT,
          borderTop: (theme) => `1px solid ${theme.palette.obsidian.border}`
        }}>
          {!openNewCardForm
            ?
            hasPermission(permission.CREATE_CARD) && (
              isColumnFull ? (
                <Typography
                  sx={{
                    width: '100%',
                    textAlign: 'center',
                    py: 0.75,
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    color: 'warning.main'
                  }}
                >
                  {tr(`Đã đạt tối đa ${MAX_CARDS_PER_COLUMN} thẻ/cột`, `Maximum ${MAX_CARDS_PER_COLUMN} cards/column reached`)}
                </Typography>
              ) : (
                <Button
                  onClick={toggleOpenNewCardForm}
                  startIcon={<QueueIcon sx={{ color: 'inherit', fontSize: '16px !important' }} />}
                  variant="text"
                  fullWidth
                  sx={{
                    justifyContent: 'flex-start',
                    px: 1.5,
                    py: 0.75,
                    borderRadius: '999px',
                    color: 'text.secondary',
                    fontSize: '0.8125rem',
                    fontWeight: 500,
                    '&:hover': {
                      bgcolor: 'obsidian.chipHover',
                      color: 'text.primary'
                    }
                  }}
                >
                  {tr('Thêm thẻ', 'Add card')}
                </Button>
              )
            )
            :
            <Box sx={{
              overflow: 'unset',
              borderRadius: '14px',
              width: '100%',
              transition: 'all 0.2s ease-in-out'
            }}>
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                width: '100%',
                gap: 1
              }}>
                <TextField
                  data-no-dnd="true"
                  size="small"
                  id="outlined-basic"
                  label={tr('Nhập tiêu đề thẻ...', 'Enter Card Title')}
                  variant="outlined"
                  autoFocus
                  fullWidth
                  value={newCardTitle}
                  onChange={(e) => setNewCardTitle(e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      bgcolor: 'obsidian.card'
                    }
                  }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <CloseIcon
                          fontSize="small"
                          sx={{
                            cursor: 'pointer',
                            color: 'text.secondary',
                            '&:hover': { color: 'text.primary' }
                          }}
                          onClick={toggleOpenNewCardForm}
                        />
                      </InputAdornment>
                    )
                  }}
                />
                <Button
                  className='interceptor-loading'
                  size="small"
                  onClick={addNewCard}
                  startIcon={<QueueIcon sx={{ color: 'inherit' }} />}
                  variant="contained"
                  color="primary"
                  sx={{
                    flexShrink: 0,
                    borderRadius: '999px',
                    px: 1.75,
                    py: 0.85,
                    fontWeight: 600
                  }}
                >
                  {tr('Thêm', 'ADD')}
                </Button>
              </Box>


            </Box>}

        </Box>
        {/* End Footer */}

      </Box >
    </div>

  )

}


export default Column
