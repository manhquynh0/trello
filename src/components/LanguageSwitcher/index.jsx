import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Tooltip from '@mui/material/Tooltip'
import { useLanguage } from '~/i18n'

function LanguageSwitcher() {
  const { lang, setLang } = useLanguage()

  return (
    <Tooltip title={lang === 'vi' ? 'Chuyển ngôn ngữ (VI / EN)' : 'Switch language (VI / EN)'}>
      <Box
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          p: '2px',
          borderRadius: '999px',
          bgcolor: 'obsidian.chip',
          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
          gap: '2px',
          flexShrink: 0
        }}
      >
        {['vi', 'en'].map((code) => {
          const active = lang === code
          return (
            <ButtonBase
              key={code}
              onClick={() => setLang(code)}
              aria-label={code === 'vi' ? 'Tiếng Việt' : 'English'}
              sx={{
                px: 1.1,
                py: 0.35,
                borderRadius: '999px',
                fontSize: '0.6875rem',
                fontWeight: active ? 700 : 500,
                letterSpacing: '0.02em',
                lineHeight: 1.2,
                color: active ? 'primary.contrastText' : 'text.secondary',
                bgcolor: active ? 'primary.main' : 'transparent',
                transition: 'background-color 0.15s ease, color 0.15s ease',
                '&:hover': {
                  color: active ? 'primary.contrastText' : 'text.primary',
                  bgcolor: active ? 'primary.main' : 'obsidian.chipHover'
                }
              }}
            >
              {code.toUpperCase()}
            </ButtonBase>
          )
        })}
      </Box>
    </Tooltip>
  )
}

export default LanguageSwitcher
