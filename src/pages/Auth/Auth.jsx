import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useLocation, Navigate } from 'react-router-dom'
import LoginForm from './LoginForm'
import Register from './Register'
import ForgotPassword from './ForgotPassword'
import { useSelector } from 'react-redux'
import { selectCurrentUser } from '~/redux/user/userSlice'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import ViewKanbanOutlinedIcon from '@mui/icons-material/ViewKanbanOutlined'
import LanguageSwitcher from '~/components/LanguageSwitcher'
import { useLanguage } from '~/i18n'
const Auth = () => {
  const { lang } = useLanguage()
  const location = useLocation()
  const isLogin = location.pathname === '/login'
  const isRegister = location.pathname === '/register'
  const isForgotPassword = location.pathname === '/forgotPassword'

  const currentUser = useSelector(selectCurrentUser)
  if (currentUser) {
    return <Navigate to='/' replace='true' />
  }
  return (
    <Box sx={{
      position: 'relative',
      width: '100%',
      minHeight: '100vh',
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', md: 'minmax(360px, 0.9fr) minmax(420px, 1.1fr)' },
      alignItems: 'center',
      justifyContent: 'center',
      gap: { xs: 0, md: 5 },
      px: { xs: 2, md: 6 },
      py: { xs: 3, md: 4 },
      bgcolor: 'background.default',
      color: 'text.primary'
    }}>
      <Box sx={{ position: 'absolute', top: 20, right: 24 }}>
        <LanguageSwitcher />
      </Box>
      <Box sx={{
        display: { xs: 'none', md: 'flex' },
        width: '100%',
        maxWidth: 500,
        minHeight: 620,
        justifySelf: 'end',
        p: 5,
        borderRadius: '24px',
        flexDirection: 'column',
        bgcolor: 'obsidian.column',
        color: 'text.primary',
        border: (theme) => `1px solid ${theme.palette.obsidian.border}`
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em' }}>
          <Box sx={{
            display: 'grid',
            placeItems: 'center',
            width: 44,
            height: 44,
            borderRadius: '12px',
            bgcolor: 'primary.main',
            color: 'primary.contrastText'
          }}>
            <ViewKanbanOutlinedIcon />
          </Box>
          Qllo
        </Box>
        <Box sx={{ mt: 'auto', mb: 'auto' }}>
          <Typography variant="h4" sx={{ fontSize: 32, fontWeight: 700, mb: 1.5, lineHeight: 1.25 }}>
            {lang === 'en'
              ? (isLogin ? 'Teamwork, made simple.' : isRegister ? 'Create your workspace.' : 'Recover your access.')
              : (isLogin ? 'Làm việc nhóm, thật dễ dàng.' : isRegister ? 'Tạo không gian làm việc của bạn.' : 'Lấy lại quyền truy cập của bạn.')}
          </Typography>
          <Typography sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
            {lang === 'en'
              ? 'Organize tasks, collaborate with your team, and turn every plan into clear progress.'
              : 'Quản lý công việc, cộng tác với đội ngũ và biến mọi kế hoạch thành tiến độ rõ ràng.'}
          </Typography>
          <Box sx={{
            mt: 4,
            p: 2.5,
            borderRadius: '16px',
            bgcolor: 'obsidian.card',
            border: (theme) => `1px solid ${theme.palette.obsidian.border}`
          }}>
            <AutoAwesomeIcon sx={{ color: 'text.primary', mb: 1 }} />
            <Typography sx={{ fontWeight: 600 }}>Small steps, big progress.</Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: 13, mt: 0.5 }}>
              {lang === 'en'
                ? 'Focus on what matters most every day.'
                : 'Tập trung vào điều quan trọng nhất mỗi ngày.'}
            </Typography>
          </Box>
        </Box>
        <Typography sx={{ color: 'text.disabled', fontSize: 13 }}>
          {lang === 'en' ? '© 2026 Qllo · Modern workspace' : '© 2026 Qllo · Không gian làm việc hiện đại'}
        </Typography>
      </Box>
      <Box sx={{ width: '100%', maxWidth: 460, justifySelf: { xs: 'center', md: 'start' } }}>
        {isLogin && <LoginForm />}
        {isRegister && <Register />}
        {isForgotPassword && <ForgotPassword />}
      </Box>
    </Box>
  )
}
export default Auth
