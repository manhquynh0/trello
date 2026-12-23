import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import HomeRoundedIcon from '@mui/icons-material/HomeRounded'
import { Link } from 'react-router-dom'

import page404 from '~/assets/test404.gif'
import { useLanguage } from '~/i18n'

export default function NotFound() {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  return (
    <Box
      sx={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden'
      }}
    >
      <Box
        component="img"
        src={page404}
        alt={tr('Không tìm thấy trang 404', '404 Not Found')}
        sx={{
          width: '100%',
          height: '100%',
          objectFit: 'cover'
        }}
      />

      <Button
        component={Link}
        to="/"
        variant="contained"
        startIcon={<HomeRoundedIcon />}
        sx={{
          position: 'absolute',
          bottom: 50,
          left: '50%',
          transform: 'translateX(-50%)',
          px: 4,
          py: 1.5,
          borderRadius: '999px',
          textTransform: 'none',
          fontSize: '1rem',
          fontWeight: 600,
          boxShadow: 4,
          '&:hover': {
            transform: 'translateX(-50%) scale(1.05)'
          }
        }}
      >
        {tr('Quay về trang chủ', 'Back to Home')}
      </Button>
    </Box>
  )
}