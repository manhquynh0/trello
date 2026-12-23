import { useState, useEffect } from 'react'
import TextField from '@mui/material/TextField'
import Autocomplete from '@mui/material/Autocomplete'
import CircularProgress from '@mui/material/CircularProgress'
import InputAdornment from '@mui/material/InputAdornment'
import SearchIcon from '@mui/icons-material/Search'
import { createSearchParams, useNavigate } from 'react-router-dom'
import { fetchBoardsApi } from '~/apis'
import { useDebounceFn } from '~/customHooks/useDebounceFn'
import { useLanguage } from '~/i18n'
/**
 * Hướng dẫn & ví dụ cái Autocomplele của MUI ở đây:
 * https://mui.com/material-ui/react-autocomplete/#asynchronous-requests
 */
function AutoCompleteSearchBoard() {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const navigate = useNavigate()

  // State xử lý hiển thị kết quả fetch về từ API
  const [open, setOpen] = useState(false)
  // State lưu trữ danh sách board fetch về được
  const [boards, setBoards] = useState(null)
  // Sẽ hiện loading khi bắt đầu gọi api fetch boards
  const [loading, setLoading] = useState(false)
  // Lưu lại giá trị từ khóa đang nhập để dùng khi ấn Enter
  const [inputValue, setInputValue] = useState('')

  useEffect(() => {
    // Khi đóng cái phần list kết quả lại thì đồng thời clear cho boards về null
    if (!open) { setBoards(null) }
  }, [open])

  // Xử lý việc nhận data nhập vào từ input sau đó gọi API để lấy kết quả về (cần cho vào useDebounceFn như bên dưới)
  const handleInputSearchChange = (event) => {
    const searchValue = event.target?.value
    setInputValue(searchValue || '')
    if (!searchValue) return

    // Dùng createSearchParams của react-router-dom để tạo một cái searchPath chuẩn với q[title] để gọi lên API
    const searchPath = `?${createSearchParams({ 'q[title]': searchValue })}`

    // Gọi API...
    setLoading(true)
    fetchBoardsApi(searchPath)
      .then((res) => {
        setBoards(res.boards)
      })
      .finally(() => {
        setLoading(false)
      })
  }
  // Làm useDebounceFn...
  const debouncedHandleInputSearchChange = useDebounceFn(handleInputSearchChange)

  // Khi chúng ta select chọn một cái board cụ thể thì sẽ điều hướng tới board đó luôn
  const handleSelectedBoard = (event, selectedBoard) => {
    if (!selectedBoard) return
    if (selectedBoard) {
      navigate(`/boards/${selectedBoard._id}`)
    }
  }

  // Khi người dùng ấn Enter mà không select board nào -> navigate sang trang /boards với q[title] để hiển thị kết quả tìm kiếm
  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && inputValue.trim()) {
      navigate({
        pathname: '/boards',
        search: `?${createSearchParams({ 'q[title]': inputValue.trim() })}`
      })
      setOpen(false)
    }
  }

  return (
    <Autocomplete
      sx={{ width: 220 }}
      id="asynchronous-search-board"
      componentsProps={{
        paper: {
          sx: {
            mt: 1,
            borderRadius: '16px',
            backgroundColor: (theme) => theme.palette.obsidian.card,
            border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
            boxShadow: (theme) => theme.palette.obsidian.shadowModal
          }
        }
      }}
      // Cái text này hiện ra khi boards là null hoặc sau khi đã fetch boards nhưng rỗng - không có kết quả
      noOptionsText={!boards ? tr('Nhập để tìm kiếm bảng...', 'Type to search board...') : tr('Không tìm thấy bảng nào!', 'No board found!')}

      // Cụm này để handle việc đóng mở phần kết quả tìm kiếm
      open={open}
      onOpen={() => { setOpen(true) }}
      onClose={() => { setOpen(false) }}

      // getOptionLabel: để thằng Autocomplete nó lấy title của board và hiển thị ra
      getOptionLabel={(board) => board.title}

      // Options của Autocomplete nó cần đầu vào là 1 Array, mà boards của chúng ta ban đầu cần cho null để làm cái noOptionsText ở trên nên đoạn này cần thêm cái || [] vào
      options={boards || []}

      // Fix một cái warning của MUI, vì Autocomplete mặc định khi chúng ta chọn giá trị nó sẽ xảy ra sự so sánh object bên dưới, và mặc dù có 2 json objects trông như nhau trong JavaScript nhưng khi compare sẽ ra false. Vậy nên cần compare chuẩn với value dạng Primitive, ví dụ ở đây là dùng String _id thay vì compare toàn bộ cả cái json object board.
      // Link chi tiết: https://stackoverflow.com/a/65347275/8324172
      isOptionEqualToValue={(option, value) => option._id === value._id}

      // Loading thì đơn giản rồi nhé
      loading={loading}

      // onInputChange sẽ chạy khi gõ nội dung vào thẻ input, cần làm debounce để tránh việc bị spam gọi API
      onInputChange={debouncedHandleInputSearchChange}

      // onChange của cả cái Autocomplete sẽ chạy khi chúng ta select một cái kết quả (ở đây là board)
      onChange={handleSelectedBoard}

      // Render ra cái thẻ input để nhập nội dung tìm kiếm
      renderInput={(params) => (
        <TextField
          {...params}
          label={tr('Nhập để tìm kiếm...', 'Type to search...')}
          size="small"
          onKeyDown={handleKeyDown}
          InputProps={{
            ...params.InputProps,
            startAdornment: (
              <InputAdornment position="start" sx={{ pl: 0.5 }}>
                <SearchIcon sx={{ color: 'text.secondary', fontSize: '1.1rem' }} />
              </InputAdornment>
            ),
            endAdornment: (
              <>
                {loading ? <CircularProgress sx={{ color: 'text.secondary' }} size={18} /> : null}
                {params.InputProps.endAdornment}
              </>
            )
          }}
          sx={{
            '& label': { color: 'text.secondary', fontSize: '0.85rem' },
            '& input': { color: 'text.primary', fontSize: '0.875rem' },
            '& label.Mui-focused': { color: 'text.primary' },
            '& .MuiOutlinedInput-root': {
              borderRadius: '999px',
              backgroundColor: (theme) => theme.palette.obsidian.soft,
              '& fieldset': { borderColor: (theme) => theme.palette.obsidian.border },
              '&:hover fieldset': { borderColor: (theme) => theme.palette.obsidian.borderStrong },
              '&.Mui-focused fieldset': { borderColor: 'text.primary', borderWidth: '1px' }
            },
            '& .MuiSvgIcon-root': { color: 'text.secondary' }
          }}
        />
      )}
    />
  )
}

export default AutoCompleteSearchBoard
