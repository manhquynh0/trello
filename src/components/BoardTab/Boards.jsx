import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import FavoriteIcon from '@mui/icons-material/Favorite'
import React from 'react'
import InputLabel from '@mui/material/InputLabel'
import FormControl from '@mui/material/FormControl'
import Select from '@mui/material/Select'
import ListIcon from '@mui/icons-material/List'
import WidgetsRoundedIcon from '@mui/icons-material/WidgetsRounded'
import Card from '@mui/material/Card'
import CardMedia from '@mui/material/CardMedia'
import CardContent from '@mui/material/CardContent'
import CardActions from '@mui/material/CardActions'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import Divider from '@mui/material/Divider'
import ListItemText from '@mui/material/ListItemText'
import ListItemIcon from '@mui/material/ListItemIcon'
import ContentCopy from '@mui/icons-material/ContentCopy'
import DeleteRoundedIcon from '@mui/icons-material/DeleteRounded'
import MoreHorizIcon from '@mui/icons-material/MoreHoriz'
import Pagination from '@mui/material/Pagination'
import Stack from '@mui/material/Stack'
import Avatar from '@mui/material/Avatar'
import AvatarGroup from '@mui/material/AvatarGroup'
import { useLocation } from 'react-router-dom'
import { updateBoardDetaislApi, archiveBoardApi } from '~/apis/index'
import { useSearchParams, Link } from 'react-router-dom'
import { DEFAULT_ITEM_PERPAGE, DEFAULT_PAGE } from '~/utils/constants'
import PaginationItem from '@mui/material/PaginationItem'
import { confirm } from '~/utils/ConfirmDialog'
import { appToast as toast } from '~/utils/toast'
import { singleFileValidator } from '~/utils/validators'
import VisuallyHiddenInput from '~/components/Form/VisuallyHiddenInput'
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined'
import { fetchBoardsAPI, selectCurrentBoards, selectBoardsTotalMetadata } from '~/redux/activeBoard/activeBoardSlice'
import { useSelector, useDispatch } from 'react-redux'
import { useLanguage } from '~/i18n'
const BoardsTab = () => {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const [searchParams, setSearchParams] = useSearchParams()
  const dispatch = useDispatch()
  const boards = useSelector(selectCurrentBoards)
  const boardsTotalMetadata = useSelector(selectBoardsTotalMetadata) || {
    totalBoards: 0,
    totalFavoriteBoards: 0,
    totalPublicBoards: 0,
    totalPrivateBoards: 0
  }
  const page = parseInt(searchParams.get('page') || '1', 10)
  // Lấy từ khóa tìm kiếm từ URL (nếu có) để hiển thị lên tiêu đề
  const searchKeyword = searchParams.get('q[title]') || ''
  const [anchorEl, setAnchorEl] = React.useState(null)
  const [activeMenuBoardId, setActiveMenuBoardId] = React.useState(null)
  const location = useLocation()

  const handleClick = (event, boardId) => {
    setAnchorEl(event.currentTarget)
    setActiveMenuBoardId(boardId)
  }

  const handleClose = () => {
    setAnchorEl(null)
    setActiveMenuBoardId(null)
  }
  React.useEffect(() => {
    dispatch(fetchBoardsAPI(location.search))
  }, [location.search, dispatch])
  const handleFavorite = (board) => {
    updateBoardDetaislApi(board._id, { isFavorite: !board.isFavorite }).then(() => {
      dispatch(fetchBoardsAPI(location.search))
    })
  }
  const handleSort = (e) => {
    const select = e.target.value
    setSearchParams(prev => {
      const updated = new URLSearchParams(prev)
      updated.set('q[sort]', select)
      return updated
    })
  }
  const filterFavorite = () => {
    setSearchParams(prev => {
      const updated = new URLSearchParams(prev)
      updated.set('q[type]', 'favorite')
      return updated
    })
  }
  const filterPublic = () => {
    setSearchParams(prev => {
      const updated = new URLSearchParams(prev)
      updated.set('q[type]', 'public')
      return updated
    })
  }
  const filterPrivate = () => {
    setSearchParams(prev => {
      const updated = new URLSearchParams(prev)
      updated.set('q[type]', 'private')
      return updated
    })
  }
  const onHandleDelete = async (board) => {
    handleClose()
    const result = await confirm(
      tr(`Bạn có chắc muốn xóa board "${board.title}" này?`, `Are you sure you want to delete the board "${board.title}"?`),
      tr('Xóa board', 'Delete Board')
    )

    if (result.isConfirmed) {
      await archiveBoardApi(board._id).then((res) => {
        // setBoards(prev => prev.filter(b => b._id !== board._id))
        dispatch(fetchBoardsAPI(location.search))
      })
    }

  }
  const onUploadBoardCover = (board, event) => {
    const error = singleFileValidator(event.target?.files[0])
    if (error) {
      toast.error(error)
      return
    }
    let reqData = new FormData()
    reqData.append('boardCover', event.target?.files[0])

    toast.promise(
      updateBoardDetaislApi(board._id, reqData).finally(() => event.target.value = ''), {
        pending: tr('Đang cập nhật...', 'Updating...')
      }
    ).then(() => {
      dispatch(fetchBoardsAPI(location.search)).then(() => {
        toast.success(tr('Cập nhật thành công', 'Updated Successfully'))
      })
    }).catch(() => {
      toast.error(tr('Cập nhật thất bại', 'Failed to update'))
    })
  }

  return (
    <Box
      sx={{
        flex: 1,
        padding: 4,
        overflowY: 'auto'
      }}
    >

      {/* Header Section */}
      <Box sx={{ marginBottom: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, marginBottom: 1 }}>
          {searchKeyword
            ? tr(`Kết quả tìm kiếm: "${searchKeyword}"`, `Search results: "${searchKeyword}"`)
            : tr('Bảng của bạn', 'Your Boards')}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {searchKeyword
            ? tr(`Tìm thấy ${boardsTotalMetadata.totalBoards} board phù hợp`, `Found ${boardsTotalMetadata.totalBoards} matching board(s)`)
            : tr('Tạo, quản lý và theo dõi tất cả board của bạn', 'Create, manage, and track all your boards')
          }
        </Typography>
      </Box>

      {/* Filter and Sort Section */}
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 3,
        flexWrap: 'wrap',
        gap: 2
      }}>
        {/* Filter Chips */}
        <Box sx={{
          display: 'flex',
          gap: 1.5,
          flexWrap: 'wrap',
          paddingRight: 2
        }}>
          <Chip
            label={tr(`Tất cả (${boardsTotalMetadata.totalBoards})`, `All (${boardsTotalMetadata.totalBoards})`)}
            variant="filled"
            clickable
            onClick={() => {
              setSearchParams({})

            }}
            sx={{
              height: 36,
              borderRadius: '999px',
              backgroundColor: 'primary.main',
              color: 'primary.contrastText',
              fontWeight: 600,
              fontSize: '0.875rem',
              '&:hover': {
                backgroundColor: 'primary.main',
                opacity: 0.9
              },
              '& .MuiChip-label': {
                px: 2.25
              }
            }}
          />
          <Chip
            label={tr(`Yêu thích (${boardsTotalMetadata.totalFavoriteBoards})`, `Favorite (${boardsTotalMetadata.totalFavoriteBoards})`)}
            clickable
            onClick={filterFavorite}
            deleteIcon={
              <FavoriteIcon
                sx={{
                  color: 'warning.main',
                  fontSize: 18
                }}
              />
            }
            onDelete={() => { }}
            variant="outlined"
            sx={{
              height: 36,
              borderRadius: '999px',
              fontSize: '0.875rem',
              fontWeight: 500,
              bgcolor: (theme) => theme.palette.obsidian.chip,
              borderColor: (theme) => theme.palette.obsidian.border,
              color: 'text.primary',
              '& .MuiChip-label': {
                pl: 2.25,
                pr: 1.25
              },
              '& .MuiChip-deleteIcon': {
                color: 'warning.main',
                mr: 1,
                '&:hover': {
                  color: 'warning.main',
                  opacity: 0.8
                }
              },
              '&:hover': {
                backgroundColor: (theme) => theme.palette.obsidian.chipHover,
                borderColor: (theme) => theme.palette.obsidian.borderStrong
              }
            }}
          />
          <Chip
            label={tr(`Cá nhân (${boardsTotalMetadata.totalPrivateBoards})`, `Private (${boardsTotalMetadata.totalPrivateBoards})`)}
            clickable
            onClick={filterPrivate}
            variant="outlined"
            sx={{
              height: 36,
              borderRadius: '999px',
              fontSize: '0.875rem',
              fontWeight: 500,
              bgcolor: (theme) => theme.palette.obsidian.chip,
              borderColor: (theme) => theme.palette.obsidian.border,
              color: 'text.primary',
              '& .MuiChip-label': {
                px: 2.25
              },
              '&:hover': {
                backgroundColor: (theme) => theme.palette.obsidian.chipHover,
                borderColor: (theme) => theme.palette.obsidian.borderStrong
              }
            }}
          />
          <Chip
            clickable
            label={tr(`Nhóm (${boardsTotalMetadata.totalPublicBoards})`, `Public (${boardsTotalMetadata.totalPublicBoards})`)}
            onClick={filterPublic}
            variant="outlined"
            sx={{
              height: 36,
              borderRadius: '999px',
              fontSize: '0.875rem',
              fontWeight: 500,
              bgcolor: (theme) => theme.palette.obsidian.chip,
              borderColor: (theme) => theme.palette.obsidian.border,
              color: 'text.primary',
              '& .MuiChip-label': {
                px: 2.25
              },
              '&:hover': {
                backgroundColor: (theme) => theme.palette.obsidian.chipHover,
                borderColor: (theme) => theme.palette.obsidian.borderStrong
              }
            }}
          />
        </Box>

        {/* Sort and View Options */}
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>{tr('Sắp xếp', 'Sort by')}</InputLabel>
            <Select
              // value={sortBy}
              label={tr('Sắp xếp', 'Sort by')}
              onChange={handleSort}
            >
              <MenuItem value="newest">{tr('Mới nhất', 'Newest')}</MenuItem>
              <MenuItem value="oldest">{tr('Cũ nhất', 'Oldest')}</MenuItem>
              <MenuItem value="name">{tr('A-Z', 'A-Z')}</MenuItem>
            </Select>
          </FormControl>
          {/* <Tooltip title="Grid view">
            <IconButton size="small">
              <WidgetsRoundedIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="List view">
            <IconButton size="small">
              <ListIcon />
            </IconButton>
          </Tooltip> */}
        </Box>
      </Box>

      {/* Boards Grid */}
      {boards !== null && boards?.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" sx={{ color: 'text.secondary', mb: 1 }}>
            {tr('Không tìm thấy board nào', 'No boards found')}{searchKeyword ? tr(` với từ khóa "${searchKeyword}"`, ` for "${searchKeyword}"`) : ''}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.disabled' }}>
            {tr('Thử tìm kiếm với từ khóa khác hoặc tạo board mới', 'Try searching with a different keyword or create a new board')}
          </Typography>
        </Box>
      )}
      {boards?.length > 0 &&
        <Grid container spacing={3} sx={{ marginBottom: 4 }}>
          {boards.map((board) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={board._id}
            >
              <Card
                sx={{
                  height: '100%',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  bgcolor: (theme) => theme.palette.obsidian.card,
                  border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                  boxShadow: (theme) => theme.palette.obsidian.shadowCard,
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: (theme) => theme.palette.obsidian.shadowCardHover,
                    borderColor: (theme) => theme.palette.obsidian.borderStrong
                  }
                }}
              >
                {/* Card Image */}
                <Box sx={{ position: 'relative', overflow: 'hidden', height: 120 }}>
                  <CardMedia
                    component="img"
                    image={board.cover ? board.cover : 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=500&h=300&fit=crop'}
                    alt={board.title}
                    sx={{
                      objectFit: 'cover',
                      transition: 'transform 0.3s ease',
                      '&:hover': {
                        transform: 'scale(1.04)'
                      }
                    }}
                  />
                  {/* More Menu Button */}
                  <IconButton
                    size="small"
                    onClick={(e) => handleClick(e, board._id)}
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      backgroundColor: 'rgba(12, 12, 13, 0.55)',
                      color: '#FFFFFF',
                      backdropFilter: 'blur(6px)',
                      '&:hover': {
                        backgroundColor: 'rgba(12, 12, 13, 0.78)',
                        color: '#FFFFFF'
                      }
                    }}
                  >
                    <MoreHorizIcon fontSize="small" />
                  </IconButton>

                  {/* Menu Dropdown */}
                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl) && activeMenuBoardId === board._id}
                    onClose={handleClose}
                  >
                    <MenuItem>
                      <ListItemIcon>
                        <ContentCopy fontSize="small" />
                      </ListItemIcon>
                      <ListItemText>{tr('Sao chép', 'Copy')}</ListItemText>
                    </MenuItem>
                    <MenuItem component="label">
                      <ListItemIcon>
                        <ImageOutlinedIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText>{tr('Ảnh', 'Image')}</ListItemText>
                      <VisuallyHiddenInput type="file" onChange={(e) => onUploadBoardCover(board, e)} />
                    </MenuItem>
                    <Divider />
                    <MenuItem
                      onClick={() => onHandleDelete(board)}
                      sx={{
                        '&:hover': {
                          color: 'error.main',
                          '& .MuiListItemIcon-root': {
                            color: 'error.main'
                          }
                        }
                      }}
                    >
                      <ListItemIcon>
                        <DeleteRoundedIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText>{tr('Xóa', 'Delete')}</ListItemText>
                    </MenuItem>
                  </Menu>
                </Box>

                {/* Card Content */}
                <CardContent sx={{ paddingBottom: 1 }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 600,
                      marginBottom: 0.5
                    }}
                  >
                    {board.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'text.secondary'
                    }}
                  >
                    {board.description}
                  </Typography>
                  <Typography
                    component={Link}
                    to={`/boards/${board._id}`}
                    sx={{
                      display: 'block',
                      textAlign: 'right',
                      color: 'text.primary',
                      fontWeight: 600,
                      fontSize: '14px',
                      textDecoration: 'none',
                      marginBottom: 1,

                      '&:hover': {
                        color: 'text.secondary',
                        textDecoration: 'underline'
                      }
                    }}
                  >
                    {tr('Xem chi tiết →', 'View details →')}
                  </Typography>


                </CardContent>
                {/* Card Actions */}
                <CardActions sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <AvatarGroup max={3} sx={{ '& .MuiAvatar-root': { width: 32, height: 32, fontSize: '0.75rem' } }}>
                    {board?.members?.map((member, index) => (

                      <Tooltip
                        key={index}
                        title={member?.displayName}
                        placement="top"
                        arrow
                      >
                        <Avatar
                          key={index}
                          src={member?.avatar}
                          alt={member?.displayName}
                          sx={{ width: 32, height: 32 }}
                        />
                      </Tooltip>

                    ))}
                  </AvatarGroup>
                  <IconButton
                    size="small"
                    sx={{
                      color: board?.isFavorite ? 'warning.main' : 'text.secondary'
                    }}
                  >
                    <FavoriteIcon
                      onClick={() => handleFavorite(board)}
                      fontSize="small" />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      }

      {/* Pagination */}
      <Box sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 4
      }}>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {tr(
            `Hiển thị ${(page - 1) * DEFAULT_ITEM_PERPAGE + 1} tới ${Math.min(page * DEFAULT_ITEM_PERPAGE, boardsTotalMetadata.totalBoards)} của ${boardsTotalMetadata.totalBoards}`,
            `Showing ${(page - 1) * DEFAULT_ITEM_PERPAGE + 1} to ${Math.min(page * DEFAULT_ITEM_PERPAGE, boardsTotalMetadata.totalBoards)} of ${boardsTotalMetadata.totalBoards}`
          )}
        </Typography>
        <Stack spacing={2} direction="row">
          <Pagination

            count={Math.ceil(boardsTotalMetadata.totalBoards / DEFAULT_ITEM_PERPAGE)}
            page={page}
            color="primary"
            renderItem={(item) => (
              <PaginationItem
                {...item}
                component={Link}
                to={`/boards${item.page === DEFAULT_PAGE ? '' : `?page=${item.page}`}`}
              />
            )}
          />
        </Stack>
      </Box>

    </Box>
  )
}


export default BoardsTab