
import Box from '@mui/material/Box'
import Column from './Column/Column'
import Button from '@mui/material/Button'
import QueueIcon from '@mui/icons-material/Queue'
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable'
import { useState } from 'react'
import TextField from '@mui/material/TextField'
import CloseIcon from '@mui/icons-material/Close'
import InputAdornment from '@mui/material/InputAdornment'
import { appToast as toast } from '~/utils/toast'
import { isEmpty, cloneDeep } from 'lodash'
import { createdNewColumnAPI } from '~/apis'
import {
  generatePlaceholderCard
} from '~/utils/PlaceHolderCard'
import {
  updateCurrentActiveBoard,
  selectCurrentActiveBoard
} from '~/redux/activeBoard/activeBoardSlice'
import {
  selectCurrentUser
} from '~/redux/user/userSlice'
import { useDispatch, useSelector } from 'react-redux'
import { usePermission } from '~/customHooks/usePermission'
import { permission } from '~/config/rabcConfig'
import { useLanguage } from '~/i18n'
function ListColumns({ columns }) {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const board = useSelector(selectCurrentActiveBoard)
  const user = useSelector(selectCurrentUser)
  const dispatch = useDispatch()
  const [openNewColumnForm, setOpenNewColumnForm] = useState(false)
  const toggleOpenNewColumnForm = () => setOpenNewColumnForm(!openNewColumnForm)
  const [newColumnTitle, setNewColumnTitle] = useState('')
  const addNewColumn = async () => {
    const newColumn = {
      title: newColumnTitle
    }
    const createdColumn = await createdNewColumnAPI({
      ...newColumn,
      boardId: board._id
    })

    if (isEmpty(createdColumn.cards)) {
      const placeholderCard = generatePlaceholderCard(createdColumn)

      createdColumn.cards = [placeholderCard]
      createdColumn.cardOrderIds = [placeholderCard._id]
    }

    // Immutability
    // Nhưng khi chuyển sang Redux, board lấy từ useSelector() là state của Redux. State này được Redux Toolkit (thông qua Immer) bảo vệ trong môi trường phát triển, nên không nên sửa trực tiếp. Vì vậy nếu chỉ shallow copy object ngoài cùng rồi push vào mảng cũ, bạn sẽ gặp lỗi.
    const newBoard = cloneDeep(board)
    newBoard.columns.push(createdColumn)
    newBoard.columnOrderIds.push(createdColumn._id)

    // cách 2 :
    // const newBoard = { ...board }
    // newBoard.columns = newBoard.columns.concat([createdColumn])
    // newBoard.columnOrderIds = newBoard.columnOrderIds.concat([createdColumn._id])

    toast.success(tr('Tạo cột thành công', 'Created Successfully'))
    // setBoard(newBoard)
    dispatch(updateCurrentActiveBoard(newBoard))
    toggleOpenNewColumnForm()
    setNewColumnTitle('')
  }
  const { hasPermission } = usePermission({ board, user })


  return (
    <SortableContext items={columns?.map(c => c._id)} strategy={horizontalListSortingStrategy}>
      <Box sx={{
        bgcolor: 'inherit',
        width: '100%',
        height: '100%',
        overflowX: 'auto',
        overflowY: 'hidden',
        display: 'flex',
        gap: 1.5,
        '&::-webkit-scrollbar-track': {
          m: 2
        },
        p: 1.5,
        m: 0
      }}>
        {columns?.map(column => <Column key={column._id} column={column} />)}
        {!openNewColumnForm ?
          <Box onClick={toggleOpenNewColumnForm} sx={{
            minWidth: '272px',
            maxWidth: '272px',
            height: 'fit-content',
            flexShrink: 0
          }}>
            {hasPermission(permission.CREATE_COLUMN) && (
              <Button
                fullWidth
                startIcon={<QueueIcon sx={{ color: 'inherit', fontSize: '18px !important' }} />}
                variant="outlined"
                sx={{
                  justifyContent: 'flex-start',
                  py: 1.35,
                  px: 2,
                  borderRadius: '22px',
                  bgcolor: 'obsidian.column',
                  borderColor: 'obsidian.border',
                  color: 'text.secondary',
                  fontWeight: 500,
                  '&:hover': {
                    bgcolor: 'obsidian.chipHover',
                    borderColor: 'obsidian.borderStrong',
                    color: 'text.primary'
                  }
                }}
              >
                {tr('Thêm cột mới', 'Add new column')}
              </Button>
            )}
          </Box> :
          <Box sx={{
            minWidth: '282px',
            maxWidth: '282px',
            gap: 1.25,
            display: 'flex',
            flexDirection: 'column',
            bgcolor: 'obsidian.column',
            border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
            height: 'fit-content',
            borderRadius: '22px',
            p: 1.5,
            flexShrink: 0
          }}>
            <Box sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <TextField
                id="outlined-basic"
                size="small"
                fullWidth
                label={tr('Nhập tên cột...', 'Enter Column Title')}
                variant="outlined"
                autoFocus
                value={newColumnTitle}
                onChange={(e) => setNewColumnTitle(e.target.value)}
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
                        onClick={toggleOpenNewColumnForm}
                      />
                    </InputAdornment>
                  )
                }}
              />
            </Box>

            <Button
              className='interceptor-loading'
              onClick={addNewColumn}
              startIcon={<QueueIcon sx={{ color: 'inherit' }} />}
              variant="contained"
              color="primary"
              sx={{
                borderRadius: '999px',
                fontWeight: 600,
                py: 0.9
              }}
            >
              {tr('Thêm cột mới', 'Add new column')}
            </Button>
          </Box>}

      </Box>
    </SortableContext>
  )
}

export default ListColumns
