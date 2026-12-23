import { useState } from 'react'
import { useColorScheme, useTheme } from '@mui/material/styles'
import MDEditor from '@uiw/react-md-editor'
import rehypeSanitize from 'rehype-sanitize'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import EditNoteIcon from '@mui/icons-material/EditNote'
import { useLanguage } from '~/i18n'


/**
 * Vài ví dụ Markdown từ lib
 * https://codesandbox.io/embed/markdown-editor-for-react-izdd6?fontsize=14&hidenavigation=1&theme=dark
 */
function CardDescriptionMdEditor({ cardDescriptionProp, handleUpdateCardDes }) {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  // Lấy giá trị 'dark', 'light' hoặc 'system' mode từ MUI để support phần Markdown bên dưới: data-color-mode={mode}
  // https://www.npmjs.com/package/@uiw/react-md-editor#support-dark-modenight-mode
  const { mode } = useColorScheme()
  const theme = useTheme()

  // State xử lý chế độ Edit và chế độ View
  const [markdownEditMode, setMarkdownEditMode] = useState(false)
  // State xử lý giá trị markdown khi chỉnh sửa
  const [cardDescription, setCardDescription] = useState(cardDescriptionProp)

  const updateCardDescription = () => {
    setMarkdownEditMode(false)
    // console.log('cardDescription: ', cardDescription)
    handleUpdateCardDes(cardDescription)
  }

  return (
    <Box sx={{ mt: 1.5 }}>
      {markdownEditMode
        ? <Box sx={{ mt: 5, display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Box data-color-mode={mode}>
            <MDEditor
              value={cardDescription}
              onChange={setCardDescription}
              previewOptions={{ rehypePlugins: [[rehypeSanitize]] }} // https://www.npmjs.com/package/@uiw/react-md-editor#security
              height={400}
              preview="edit" // Có 3 giá trị để set tùy nhu cầu ['edit', 'live', 'preview']
              // hideToolbar={true}
            />
          </Box>
          <Button
            sx={{ alignSelf: 'flex-end' }}
            onClick={updateCardDescription}
            className="interceptor-loading"
            type="button"
            variant="contained"
            size="small">
            {tr('Lưu', 'Save')}
          </Button>
        </Box>
        : <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Button
            sx={{
              alignSelf: 'flex-end',
              color: 'text.primary',
              borderColor: 'obsidian.borderStrong',
              backgroundColor: 'obsidian.card',
              '&:hover': { backgroundColor: 'obsidian.chipHover', borderColor: 'obsidian.borderStrong' }
            }}
            onClick={() => setMarkdownEditMode(true)}
            type="button"
            variant="outlined"
            size="small"
            startIcon={<EditNoteIcon />}>
            {tr('Chỉnh sửa', 'Edit')}
          </Button>
          <Box data-color-mode={mode}>
            <MDEditor.Markdown
              source={cardDescription}
              style={{
                whiteSpace: 'pre-wrap',
                padding: cardDescription ? '14px 16px' : '0px',
                color: theme.palette.text.primary,
                backgroundColor: cardDescription ? theme.palette.obsidian.card : 'transparent',
                border: cardDescription ? `1px solid ${theme.palette.obsidian.border}` : 'none',
                borderRadius: '14px',
                lineHeight: 1.7
              }}
            />
          </Box>
        </Box>
      }
    </Box>
  )
}

export default CardDescriptionMdEditor
