import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import QueueIcon from '@mui/icons-material/Queue'
import * as React from 'react'
import DashboardIcon from '@mui/icons-material/Dashboard'
import GroupIcon from '@mui/icons-material/Group'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import DeleteIcon from '@mui/icons-material/Delete'
import CollectionsBookmarkIcon from '@mui/icons-material/CollectionsBookmark'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import Tab from '@mui/material/Tab'
import TabContext from '@mui/lab/TabContext'
import TabList from '@mui/lab/TabList'
import BoardsTab from '~/components/BoardTab/Boards'
import PersonalCalendarTab from '~/components/BoardTab/PersonalCalendarTab'
import MembersTab from '~/components/BoardTab/MembersTab'
import RecentlyTab from '~/components/BoardTab/RecentlyTab'
import TemplatesTab from '~/components/BoardTab/TemplatesTab'
import TrashTab from '~/components/BoardTab/TrashTab'
import TabPanel from '@mui/lab/TabPanel'
import { Link, useLocation } from 'react-router-dom'
import Appbar from '~/components/AppBar'
import CreatedBoard from './created'
import Modal from '@mui/material/Modal'
import { fetchBoardsAPI } from '~/redux/activeBoard/activeBoardSlice'
import { useDispatch } from 'react-redux'
import { useLanguage } from '~/i18n'

const TABS = {
  BOARDS_TAB: 'boards',
  CALENDAR_TAB: 'calendar',
  MEMBER_TAB: 'members',
  RECENTLY_TAB: 'recently',
  TEMPLATE_TAB: 'templates',
  TRASH_TAB: 'trash'
}

const Boards = () => {
  const { lang } = useLanguage()
  const tr = (vi, en) => (lang === 'en' ? en : vi)
  const location = useLocation()
  const dispatch = useDispatch()
  const getDefaultURL = () => {
    if (location.pathname.includes(TABS.CALENDAR_TAB)) return TABS.CALENDAR_TAB
    if (location.pathname.includes(TABS.MEMBER_TAB)) return TABS.MEMBER_TAB
    if (location.pathname.includes(TABS.RECENTLY_TAB)) return TABS.RECENTLY_TAB
    if (location.pathname.includes(TABS.TEMPLATE_TAB)) return TABS.TEMPLATE_TAB
    if (location.pathname.includes(TABS.TRASH_TAB)) return TABS.TRASH_TAB
    return TABS.BOARDS_TAB
  }
  const [activeTab, setActiveTab] = React.useState(getDefaultURL)
  const [openCreateBoard, setOpenCreateBoard] = React.useState(false)
  // const [boardsRefreshKey, setBoardsRefreshKey] = React.useState(0)
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue)
  }
  const afterCreate = () => {
    dispatch(fetchBoardsAPI(location.search))
  }

  return (
    <Box sx={{ flexGrow: 1, width: '100%' }}>
      <Appbar />
      <TabContext value={activeTab}>
        <Box sx={{ display: 'flex', minHeight: (theme) => `calc(100vh - ${theme.trello.appBarHeight})`, bgcolor: 'background.default' }}>
          {/* SIDEBAR */}
          <Box
            sx={{
              width: 248,
              p: 2.5,
              borderRight: (theme) => `1px solid ${theme.palette.obsidian.border}`,
              overflowY: 'auto',
              backgroundColor: (theme) => theme.palette.obsidian.bar
            }}
          >
            {/* New Board Button */}
            <Button
              fullWidth
              onClick={() => setOpenCreateBoard(true)}
              startIcon={<QueueIcon />}
              variant="contained"
              color="primary"
              sx={{
                borderRadius: '999px',
                mb: 2.5,
                py: 1.1,
                fontSize: '0.9375rem',
                fontWeight: 500
              }}
            >
              {tr('Tạo bảng mới', 'New Board')}
            </Button>

            {/* Menu Items as Tabs */}

            <TabList
              orientation="vertical"
              onChange={handleTabChange}
              sx={{
                '& .MuiTab-root': {
                  justifyContent: 'flex-start',
                  textTransform: 'none',
                  fontSize: '0.925rem',
                  fontWeight: 500,
                  minHeight: 44,
                  px: 2,
                  py: 1,
                  mb: 0.5,
                  borderRadius: '999px',
                  color: 'text.secondary',
                  transition: 'background-color 0.2s ease, color 0.2s ease',
                  '&:hover': {
                    backgroundColor: 'action.hover',
                    color: 'text.primary'
                  },
                  '&.Mui-selected': {
                    backgroundColor: 'action.selected',
                    color: 'text.primary',
                    fontWeight: 600
                  }
                },
                '& .MuiTabs-indicator': {
                  display: 'none'
                }
              }}
            >
              <Tab
                icon={<DashboardIcon />}
                iconPosition="start"
                label={tr('Bảng', 'Boards')}
                value={TABS.BOARDS_TAB}
                component={Link} to='/boards'
              />

              <Tab
                icon={<CalendarMonthOutlinedIcon />}
                iconPosition="start"
                label={tr('Lịch cá nhân', 'My Calendar')}
                value={TABS.CALENDAR_TAB}
                component={Link} to='/boards/calendar'
              />

              <Tab
                icon={<GroupIcon />}
                iconPosition="start"
                label={tr('Thành viên', 'Members')}
                value={TABS.MEMBER_TAB}
                component={Link} to='/boards/members'
              />

              <Tab
                icon={<AccessTimeIcon />}
                iconPosition="start"
                label={tr('Gần đây', 'Recently')}
                value={TABS.RECENTLY_TAB}
                component={Link} to='/boards/recently'
              />

              <Tab
                icon={<CollectionsBookmarkIcon />}
                iconPosition="start"
                label={tr('Mẫu', 'Templates')}
                value={TABS.TEMPLATE_TAB}
                component={Link} to='/boards/templates'
              />

              <Tab
                icon={<DeleteIcon />}
                iconPosition="start"
                label={tr('Thùng rác', 'Trash')}
                value={TABS.TRASH_TAB}
                component={Link} to='/boards/trash'
              />
            </TabList>

          </Box>

          {/* MAIN CONTENT */}
          <Box sx={{ flex: 1 }}>
            <Modal
              open={openCreateBoard}
              onClose={() => setOpenCreateBoard(false)}
            >
              <CreatedBoard
                onClose={() => setOpenCreateBoard(false)}
                afterCreate={afterCreate}
              />
            </Modal>
            <TabPanel value={TABS.BOARDS_TAB}>
              <BoardsTab
              // refreshKey={boardsRefreshKey}
              />
            </TabPanel>

            <TabPanel value={TABS.CALENDAR_TAB} sx={{ p: { xs: 1.5, md: 2.5 } }}>
              <PersonalCalendarTab />
            </TabPanel>

            <TabPanel value={TABS.MEMBER_TAB}>
              <MembersTab />
            </TabPanel>

            <TabPanel value={TABS.RECENTLY_TAB}>
              <RecentlyTab />
            </TabPanel>

            <TabPanel value={TABS.TEMPLATE_TAB}>
              <TemplatesTab />
            </TabPanel>

            <TabPanel value={TABS.TRASH_TAB}>
              <TrashTab />
            </TabPanel>
          </Box>
        </Box>
      </TabContext>
    </Box>
  )
}

export default Boards