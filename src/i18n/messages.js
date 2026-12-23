// Từ điển thông báo & lỗi song ngữ Việt (vi) / Anh (en)
// Giữ toàn bộ toast, lỗi API (FE & BE) và UI chính đồng nhất ngôn ngữ.

export const SUPPORTED_LANGUAGES = ['vi', 'en']
export const DEFAULT_LANGUAGE = 'vi'
export const LANGUAGE_STORAGE_KEY = 'qllo_lang'

// Cặp chuỗi cố định [tiếng Việt, tiếng Anh]
export const MESSAGE_PAIRS = [
  // Auth & User
  ['Đăng nhập', 'Sign in'],
  ['Đăng ký', 'Sign up'],
  ['Đăng xuất thành công', 'Signed out successfully'],
  ['Bạn có chắc muốn đăng xuất?', 'Are you sure you want to sign out?'],
  ['Đăng xuất', 'Sign out'],
  ['Đang đăng nhập...', 'Signing in...'],
  ['Đang đăng ký...', 'Signing up...'],
  ['Đăng kí thành công, vui lòng vào Email để xác thực tài khoản', 'Registration successful! Please check your email to verify your account.'],
  ['Đăng ký thành công, vui lòng vào Email để xác thực tài khoản', 'Registration successful! Please check your email to verify your account.'],
  ['Xác thực tài khoản thành công, hãy đăng nhập', 'Account verified successfully. Please sign in.'],
  ['Không tìm thấy tài khoản!', 'Account not found!'],
  ['Tài khoản chưa được kích hoạt', 'Account has not been activated yet.'],
  ['Tài khoản đã được kích hoạt !', 'Account is already activated!'],
  ['Email hoặc mật khẩu không đúng!', 'Invalid email or password!'],
  ['Token không hợp lệ!', 'Invalid token!'],
  ['Email đã tồn tại và được kích hoạt !', 'This email already exists and is activated!'],
  ['Please Sign In !', 'Please sign in!'],
  ['Updating...', 'Đang cập nhật...'],
  ['Logging in...', 'Đang đăng nhập...'],
  ['Registation is in progress...', 'Đang đăng ký...'],
  ['Cập nhật thành công', 'Updated successfully'],
  ['Cập nhật avatar thất bại', 'Failed to update avatar'],
  ['Tên hiển thị mới không được trùng với tên cũ', 'New display name must be different from the current one'],

  // General CRUD
  ['Created Successfully', 'Tạo thành công'],
  ['Updated Successfully', 'Cập nhật thành công'],
  ['Deleted Successfully', 'Xóa thành công'],
  ['Failed to update', 'Cập nhật thất bại'],
  ['Thêm thành công', 'Added successfully'],
  ['Xóa thành công', 'Deleted successfully'],
  ['Lưu trữ thành công!', 'Archived successfully!'],
  ['Lưu trữ thất bại!', 'Failed to archive!'],
  ['Đang lưu trữ...', 'Archiving...'],

  // Boards / Columns / Trash / Members
  ['Đã xóa vĩnh viễn', 'Permanently deleted'],
  ['Đã chuyển sang thùng rác', 'Moved to trash'],
  ['Đã khôi phục', 'Restored successfully'],
  ['Tạo thành công, hãy ấn vào để xem chi tiết', 'Created successfully! Click to view details.'],
  ['Gửi lời mời thành công', 'Invitation sent successfully'],
  ['Đã cập nhật bảng yêu thích!', 'Favorite board updated!'],
  ['Đã dọn sạch thùng rác!', 'Trash emptied!'],
  ['Không thể xóa Workspace Owner!', 'Cannot remove the Workspace Owner!'],
  ['Vui lòng nhập Email!', 'Please enter an email!'],
  ['Vui lòng nhập tên Board!', 'Please enter a board name!'],
  ['Tính năng đổi vai trò đang phát triển', 'Role changing is coming soon.'],
  ['Chức năng này đang được phát triển!', 'This feature is under development!'],
  ['Chức năng này đang được cập nhật', 'This feature is being updated.'],

  // Card / Attachments / Checklist / Dates / Labels
  ['Cập nhật trạng thái thẻ thất bại!', 'Failed to update card status!'],
  ['Cập nhật ngày thành công!', 'Dates updated successfully!'],
  ['Cập nhật ngày thất bại!', 'Failed to update dates!'],
  ['Ngày bắt đầu phải trước ngày kết thúc!', 'Start date must be before due date!'],
  ['Upload thành công!', 'Uploaded successfully!'],
  ['Upload thất bại!', 'Upload failed!'],
  ['Xóa tệp đính kèm thành công!', 'Attachment deleted successfully!'],
  ['Xóa tệp đính kèm thất bại!', 'Failed to delete attachment!'],
  ['Thêm liên kết thành công!', 'Link added successfully!'],
  ['Thêm liên kết thất bại!', 'Failed to add link!'],
  ['Không thể tạo danh sách kiểm tra', 'Could not create checklist'],
  ['Không thể cập nhật danh sách kiểm tra', 'Could not update checklist'],
  ['Không thể xóa danh sách kiểm tra', 'Could not delete checklist'],
  ['Không thể tạo công việc', 'Could not create checklist item'],
  ['Không thể cập nhật công việc', 'Could not update checklist item'],
  ['Không thể cập nhật trạng thái công việc', 'Could not update task status'],
  ['Không thể xóa công việc', 'Could not delete checklist item'],
  ['Đã xóa danh sách kiểm tra', 'Checklist deleted'],
  ['Đã xóa công việc', 'Checklist item deleted'],
  ['Checklist hoàn tất — thẻ đã tự động chuyển cột!', 'Checklist complete — card automatically moved!'],

  // Automation
  ['Vui lòng nhập tên quy tắc.', 'Please enter a rule name.'],
  ['Vui lòng chọn cột kích hoạt.', 'Please select a trigger column.'],
  ['Vui lòng chọn cột kích hoạt (X)!', 'Please select a trigger column (X)!'],
  ['Vui lòng chọn cột đích.', 'Please select a target column.'],
  ['Vui lòng chọn cột đích để chuyển thẻ!', 'Please select a target column!'],
  ['Đã tạo quy tắc tự động.', 'Automation rule created.'],
  ['Đã bật quy tắc.', 'Automation rule enabled.'],
  ['Đã tắt quy tắc.', 'Automation rule disabled.'],
  ['Đã xóa quy tắc tự động.', 'Automation rule deleted.'],
  ['Không tìm thấy quy tắc tự động hóa!', 'Automation rule not found!'],

  // Column card limit
  ['Mỗi cột chỉ được tối đa 10 thẻ!', 'Each column can have at most 10 cards!'],
  ['Cột đích đã đạt tối đa 10 thẻ!', 'The target column already has 10 cards!'],

  // RBAC & Backend errors
  ['Bạn không phải là thành viên của Board hoặc Thẻ này!', 'You are not a member of this board or card!'],
  ['Bạn không có quyền thực hiện hành động này!', 'You do not have permission to perform this action!'],
  ['Bạn không có quyền phản hồi lời mời này!', 'You are not allowed to respond to this invitation!'],
  ['boardId không hợp lệ!', 'Invalid boardId!'],
  ['cardId không hợp lệ!', 'Invalid cardId!'],
  ['columnId không hợp lệ!', 'Invalid columnId!'],
  ['ruleId không hợp lệ!', 'Invalid ruleId!'],
  ['Card Not Found!', 'Không tìm thấy thẻ!'],
  ['Cột gốc không còn tồn tại để khôi phục thẻ!', 'The original column no longer exists!'],
  ['Chỉ có thể xóa vĩnh viễn thẻ đã lưu trữ!', 'Only archived cards can be permanently deleted!'],
  ['Board Not Found', 'Không tìm thấy bảng!'],
  ['Board not Found!!!', 'Không tìm thấy bảng!'],
  ['Invitation not Found!!!', 'Không tìm thấy lời mời!'],
  ['Attachment Not Found!', 'Không tìm thấy tệp đính kèm!'],
  ['Network Error', 'Lỗi kết nối mạng'],

  // Confirmations
  ['Bạn có chắc muốn lưu trữ thẻ này?', 'Are you sure you want to archive this card?'],
  ['Bạn có chắc muốn xóa cột này?', 'Are you sure you want to delete this column?'],
  ['Bạn có chắc muốn xóa danh sách kiểm tra này?', 'Are you sure you want to delete this checklist?'],
  ['Bạn có chắc muốn xóa công việc này?', 'Are you sure you want to delete this item?']
]

// Các chuỗi UI phổ biến dùng qua t(key)
export const UI_TEXT = {
  vi: {
    searchPlaceholder: 'Tìm kiếm bảng...',
    notifications: 'Thông báo',
    noNotifications: 'Bạn chưa có thông báo mới.',
    accept: 'Chấp nhận',
    reject: 'Từ chối',
    accepted: 'Đã chấp nhận',
    rejected: 'Đã từ chối',
    invitedPrefix: 'đã mời bạn tham gia bảng',
    joinedCard: 'đã tham gia thẻ',
    leftCard: 'đã rời thẻ',
    themeLight: 'Chế độ sáng',
    themeDark: 'Chế độ tối',
    addCard: 'Thêm thẻ',
    maxCardsReached: 'Đã đạt tối đa 10 thẻ/cột',
    addColumn: 'Thêm cột',
    filter: 'Lọc',
    automation: 'Tự động hóa',
    invite: 'Mời',
    completed: 'Hoàn thành',
    incomplete: 'Chưa hoàn thành',
    markComplete: 'Đánh dấu hoàn thành',
    markIncomplete: 'Đánh dấu chưa hoàn thành',
    all: 'Tất cả',
    comments: 'Bình luận',
    activityLog: 'Nhật ký',
    noActivity: 'Chưa có hoạt động nào!',
    writeComment: 'Viết bình luận...',
    description: 'Mô tả',
    checklist: 'Checklist',
    createdAt: 'Ngày tạo',
    dueDate: 'Hạn chót',
    notSet: 'Chưa thiết lập',
    loginTitle: 'Đăng nhập',
    registerTitle: 'Đăng ký',
    forgotTitle: 'Quên mật khẩu'
  },
  en: {
    searchPlaceholder: 'Search boards...',
    notifications: 'Notifications',
    noNotifications: 'You do not have any new notifications.',
    accept: 'Accept',
    reject: 'Reject',
    accepted: 'Accepted',
    rejected: 'Rejected',
    invitedPrefix: 'invited you to join board',
    joinedCard: 'joined card',
    leftCard: 'left card',
    themeLight: 'Light mode',
    themeDark: 'Dark mode',
    addCard: 'Add card',
    maxCardsReached: 'Max 10 cards per column',
    addColumn: 'Add column',
    filter: 'Filter',
    automation: 'Automation',
    invite: 'Invite',
    completed: 'Completed',
    incomplete: 'Incomplete',
    markComplete: 'Mark as complete',
    markIncomplete: 'Mark as incomplete',
    all: 'All',
    comments: 'Comments',
    activityLog: 'Activity',
    noActivity: 'No activity yet!',
    writeComment: 'Write a comment...',
    description: 'Description',
    checklist: 'Checklist',
    createdAt: 'Created',
    dueDate: 'Due date',
    notSet: 'Not set',
    loginTitle: 'Sign in',
    registerTitle: 'Sign up',
    forgotTitle: 'Forgot password'
  }
}

// Mẫu chuỗi động (RegExp) để đồng bộ cả các thông báo có biến
export const DYNAMIC_PATTERNS = [
  {
    vi: /^Email đã được gửi đến (.+)$/,
    en: /^Email has been sent to (.+)$/,
    toEn: (m) => `Email has been sent to ${m[1]}`,
    toVi: (m) => `Email đã được gửi đến ${m[1]}`
  },
  {
    vi: /^Chào mừng (.+) đến với QLLO$/i,
    en: /^Welcome (.+) to QLLO$/i,
    toEn: (m) => `Welcome ${m[1]} to QLLO`,
    toVi: (m) => `Chào mừng ${m[1]} đến với QLLO`
  },
  {
    vi: /^Đã gửi lời mời tới (.+)$/,
    en: /^Invitation sent to (.+)$/,
    toEn: (m) => `Invitation sent to ${m[1]}`,
    toVi: (m) => `Đã gửi lời mời tới ${m[1]}`
  },
  {
    vi: /^Đã xóa (.+) khỏi workspace$/,
    en: /^Removed (.+) from workspace$/,
    toEn: (m) => `Removed ${m[1]} from workspace`,
    toVi: (m) => `Đã xóa ${m[1]} khỏi workspace`
  },
  {
    vi: /^Tự động hóa "(.+)": đã đánh dấu hoàn thành!$/,
    en: /^Automation "(.+)": marked as complete!$/,
    toEn: (m) => `Automation "${m[1]}": marked as complete!`,
    toVi: (m) => `Tự động hóa "${m[1]}": đã đánh dấu hoàn thành!`
  },
  {
    vi: /^Mỗi cột chỉ được tối đa (\d+) thẻ!$/,
    en: /^Each column can have at most (\d+) cards!$/,
    toEn: (m) => `Each column can have at most ${m[1]} cards!`,
    toVi: (m) => `Mỗi cột chỉ được tối đa ${m[1]} thẻ!`
  },
  {
    vi: /^(.+) đã tham gia thẻ!$/,
    en: /^(.+) joined (?:this|a) card!$/,
    toEn: (m) => `${m[1]} joined this card!`,
    toVi: (m) => `${m[1]} đã tham gia thẻ!`
  },
  {
    vi: /^(.+) đã rời thẻ!$/,
    en: /^(.+) left (?:this|a) card!$/,
    toEn: (m) => `${m[1]} left this card!`,
    toVi: (m) => `${m[1]} đã rời thẻ!`
  },
  {
    vi: /^"(.+)" không được phép theo chính sách CORS\.$/,
    en: /^(.+) not allowed by our CORS Policy\.$/,
    toEn: (m) => `${m[1]} not allowed by our CORS Policy.`,
    toVi: (m) => `"${m[1]}" không được phép theo chính sách CORS.`
  },
  {
    vi: /^Bạn có chắc muốn xóa quy tắc "(.+)"\?$/,
    en: /^Are you sure you want to delete rule "(.+)"\?$/,
    toEn: (m) => `Are you sure you want to delete rule "${m[1]}"?`,
    toVi: (m) => `Bạn có chắc muốn xóa quy tắc "${m[1]}"?`
  },
  {
    vi: /^Xóa quy tắc$/,
    en: /^Delete rule$/,
    toEn: () => 'Delete rule',
    toVi: () => 'Xóa quy tắc'
  },
  {
    vi: /^Lưu trữ$/,
    en: /^Archive$/,
    toEn: () => 'Archive',
    toVi: () => 'Lưu trữ'
  },
  {
    vi: /^Xóa$/,
    en: /^Delete$/,
    toEn: () => 'Delete',
    toVi: () => 'Xóa'
  },
  {
    vi: /^Email không hợp lệ.*$/i,
    en: /^Invalid email.*$/i,
    toEn: () => 'Invalid email (e.g. name@example.com)',
    toVi: () => 'Email không hợp lệ (ví dụ: name@example.com)'
  },
  {
    vi: /^Mật khẩu phải chứa ít nh[ẩấ]t 1 ký tự đặc biệt.*$/i,
    en: /^Password must contain at least.*$/i,
    toEn: () => 'Password must contain at least 8 characters, 1 uppercase letter, and 1 special character.',
    toVi: () => 'Mật khẩu phải chứa ít nhất 8 ký tự, 1 chữ cái in hoa và 1 ký tự đặc biệt.'
  },
  {
    vi: /^Bạn chưa nhập dữ liệu\s*!?$/i,
    en: /^This field is required!?$/i,
    toEn: () => 'This field is required!',
    toVi: () => 'Bạn chưa nhập dữ liệu!'
  },
  {
    vi: /^Tệp không được để trống$/i,
    en: /^File cannot be blank$/i,
    toEn: () => 'File cannot be blank',
    toVi: () => 'Tệp không được để trống'
  },
  {
    vi: /^Dung lượng tệp vượt quá giới hạn \(10MB\)$/i,
    en: /^Maximum file size excc?eded\.? \(10mb\)$/i,
    toEn: () => 'Maximum file size exceeded (10MB)',
    toVi: () => 'Dung lượng tệp vượt quá giới hạn (10MB)'
  },
  {
    vi: /^Định dạng tệp không hợp lệ.*jpg.*png.*jpeg$/i,
    en: /^File type is invalid, Only accept jpg, png or jpeg$/i,
    toEn: () => 'Invalid file type. Only jpg, png, or jpeg allowed.',
    toVi: () => 'Định dạng tệp không hợp lệ. Chỉ chấp nhận jpg, png hoặc jpeg.'
  },
  {
    vi: /^Định dạng tệp không hợp lệ.*pdf.*zip$/i,
    en: /^File type is invalid, Only accept jpg, png.*zip$/i,
    toEn: () => 'Invalid file type. Only jpg, png, jpeg, pdf, doc, docx, xls, xlsx, zip allowed.',
    toVi: () => 'Định dạng tệp không hợp lệ. Chỉ chấp nhận jpg, png, jpeg, pdf, doc, docx, xls, xlsx, zip.'
  }
]
