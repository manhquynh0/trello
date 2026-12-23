import React, { useState } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import SearchIcon from '@mui/icons-material/Search'
import PersonAddIcon from '@mui/icons-material/PersonAdd'
import FormControl from '@mui/material/FormControl'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Paper from '@mui/material/Paper'
import Avatar from '@mui/material/Avatar'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import Menu from '@mui/material/Menu'
import Pagination from '@mui/material/Pagination'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import { toast } from 'react-toastify'

const initialMembers = [
  { id: 1, name: 'Quỳnh Mạnh', email: 'quynh.manh@qllo.com', role: 'Owner', joined: 'Jan 5, 2024', status: 'Active', avatar: 'https://i.pravatar.cc/150?img=11' },
  { id: 2, name: 'Anh Trân', email: 'anh.tran@qllo.com', role: 'Admin', joined: 'Feb 10, 2024', status: 'Active', avatar: 'https://i.pravatar.cc/150?img=32' },
  { id: 3, name: 'Minh Lê', email: 'minh.le@qllo.com', role: 'Member', joined: 'Mar 3, 2024', status: 'Active', avatar: 'https://i.pravatar.cc/150?img=13' },
  { id: 4, name: 'Phương Nguyễn', email: 'phuong.nguyen@qllo.com', role: 'Member', joined: 'Mar 15, 2024', status: 'Active', avatar: 'https://i.pravatar.cc/150?img=47' },
  { id: 5, name: 'Khoa Đỗ', email: 'khoa.do@qllo.com', role: 'Viewer', joined: 'Apr 2, 2024', status: 'Invited', avatar: 'https://i.pravatar.cc/150?img=60' }
]

const getRoleDotColor = (role) => {
  switch (role) {
  case 'Owner': return 'text.primary'
  case 'Admin': return 'text.secondary'
  default: return 'text.disabled'
  }
}

const MembersTab = () => {
  const [members, setMembers] = useState(initialMembers)
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [anchorEl, setAnchorEl] = useState(null)
  const [selectedMember, setSelectedMember] = useState(null)
  const [openInviteModal, setOpenInviteModal] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('Member')

  const handleMenuClick = (event, member) => {
    setAnchorEl(event.currentTarget)
    setSelectedMember(member)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedMember(null)
  }

  const handleRemoveMember = () => {
    if (selectedMember) {
      if (selectedMember.role === 'Owner') {
        toast.error('Không thể xóa Workspace Owner!')
      } else {
        setMembers(prev => prev.filter(m => m.id !== selectedMember.id))
        toast.success(`Đã xóa ${selectedMember.name} khỏi workspace`)
      }
    }
    handleMenuClose()
  }

  const handleInviteSubmit = () => {
    if (!inviteEmail.trim()) {
      toast.error('Vui lòng nhập Email!')
      return
    }
    const newMember = {
      id: Date.now(),
      name: inviteEmail.split('@')[0],
      email: inviteEmail,
      role: inviteRole,
      joined: 'Just now',
      status: 'Invited',
      avatar: `https://i.pravatar.cc/150?u=${inviteEmail}`
    }
    setMembers(prev => [newMember, ...prev])
    toast.success(`Đã gửi lời mời tới ${inviteEmail}`)
    setOpenInviteModal(false)
    setInviteEmail('')
  }

  const filteredMembers = members.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRole = roleFilter === 'All' || member.role === roleFilter
    return matchesSearch && matchesRole
  })

  return (
    <Box sx={{ flex: 1, padding: 4, overflowY: 'auto' }}>
      {/* Header Section */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, marginBottom: 0.5 }}>
            Members
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Manage members in your workspace and assign roles
          </Typography>
        </Box>
        {/* <Button
          variant="contained"
          color="primary"
          startIcon={<PersonAddIcon />}
          onClick={() => setOpenInviteModal(true)}
          sx={{
            borderRadius: '999px',
            fontWeight: 500,
            px: 3,
            py: 1
          }}
        >
          Invite Member
        </Button> */}
      </Box>

      {/* Filter and Search Bar */}
      <Box sx={{ display: 'flex', gap: 2, marginBottom: 3, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Search members by name or email..."
          size="small"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start" sx={{ pl: 0.5 }}>
                <SearchIcon sx={{ color: 'text.secondary', fontSize: '1.1rem' }} />
              </InputAdornment>
            )
          }}
          sx={{
            minWidth: 320,
            flex: 1,
            '& .MuiOutlinedInput-root': {
              borderRadius: '999px',
              bgcolor: (theme) => theme.palette.obsidian.soft
            }
          }}
        />

        <FormControl size="small" sx={{ minWidth: 160 }}>
          <Select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            sx={{ borderRadius: '999px', bgcolor: (theme) => theme.palette.obsidian.soft }}
          >
            <MenuItem value="All">All Roles</MenuItem>
            <MenuItem value="Owner">Owner</MenuItem>
            <MenuItem value="Admin">Admin</MenuItem>
            <MenuItem value="Member">Member</MenuItem>
            <MenuItem value="Viewer">Viewer</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Members Table */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          borderRadius: '16px',
          bgcolor: (theme) => theme.palette.obsidian.card,
          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
          boxShadow: (theme) => theme.palette.obsidian.shadowCard,
          overflow: 'hidden'
        }}
      >
        <Table sx={{ minWidth: 650 }}>
          <TableHead sx={{ backgroundColor: (theme) => theme.palette.obsidian.soft }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Member</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Role</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Joined Date</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredMembers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                  Không tìm thấy thành viên nào
                </TableCell>
              </TableRow>
            ) : (
              filteredMembers.map((member) => {
                const roleDotColor = getRoleDotColor(member.role)
                return (
                  <TableRow key={member.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar src={member.avatar} alt={member.name} sx={{ width: 36, height: 36 }} />
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                          {member.name}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>
                      {member.email}
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={<Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: roleDotColor, ml: '10px !important' }} />}
                        label={member.role}
                        size="small"
                        sx={{
                          bgcolor: (theme) => theme.palette.obsidian.chip,
                          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                          color: 'text.primary',
                          fontWeight: 500,
                          borderRadius: '999px'
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>
                      {member.joined}
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={
                          <Box
                            sx={{
                              width: 6,
                              height: 6,
                              borderRadius: '50%',
                              bgcolor: member.status === 'Active' ? 'success.main' : 'warning.main',
                              ml: '10px !important'
                            }}
                          />
                        }
                        label={member.status}
                        size="small"
                        sx={{
                          bgcolor: (theme) => theme.palette.obsidian.chip,
                          border: (theme) => `1px solid ${theme.palette.obsidian.border}`,
                          color: 'text.primary',
                          borderRadius: '999px',
                          fontWeight: 500
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={(e) => handleMenuClick(e, member)}>
                        <MoreVertIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => { toast.info('Tính năng đổi vai trò đang phát triển'); handleMenuClose() }}>
          Change Role
        </MenuItem>
        <MenuItem onClick={handleRemoveMember} sx={{ color: 'error.main' }}>
          Remove Member
        </MenuItem>
      </Menu>

      {/* Pagination */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', marginTop: 3 }}>
        <Pagination count={1} color="primary" />
      </Box>

      {/* Invite Member Modal */}
      <Dialog open={openInviteModal} onClose={() => setOpenInviteModal(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Invite Member to Workspace</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            <TextField
              label="Email Address"
              fullWidth
              variant="outlined"
              size="small"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="user@example.com"
            />
            <FormControl fullWidth size="small">
              <Typography variant="caption" sx={{ mb: 0.5, color: 'text.secondary' }}>Role</Typography>
              <Select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value)}
              >
                <MenuItem value="Admin">Admin</MenuItem>
                <MenuItem value="Member">Member</MenuItem>
                <MenuItem value="Viewer">Viewer</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setOpenInviteModal(false)} variant="outlined" size="small">
            Cancel
          </Button>
          <Button onClick={handleInviteSubmit} variant="contained" color="primary" size="small">
            Send Invitation
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default MembersTab
