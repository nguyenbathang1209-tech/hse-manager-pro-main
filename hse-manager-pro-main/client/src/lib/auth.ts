/**
 * Auth Module - HSE Manager Pro
 * Quản lý xác thực và phân quyền RBAC
 * Roles: Admin (Full), HSE Officer (Edit), Worker (View/Report)
 */

export type UserRole = 'admin' | 'hse_officer' | 'worker' | 'guest';

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: UserRole;
  department?: string;
  avatar?: string;
  lastLogin?: string;
  createdAt: string;
}

export interface Permission {
  resource: string; // 'incidents', 'risks', 'legal', 'training', etc.
  action: 'view' | 'create' | 'edit' | 'delete' | 'export' | 'admin';
}

/**
 * Định nghĩa quyền cho từng role
 */
const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    // Admin có toàn bộ quyền
    { resource: '*', action: 'admin' },
  ],
  hse_officer: [
    // HSE Officer có thể xem, tạo, sửa, xuất báo cáo
    { resource: 'incidents', action: 'view' },
    { resource: 'incidents', action: 'create' },
    { resource: 'incidents', action: 'edit' },
    { resource: 'incidents', action: 'export' },
    { resource: 'risks', action: 'view' },
    { resource: 'risks', action: 'create' },
    { resource: 'risks', action: 'edit' },
    { resource: 'risks', action: 'export' },
    { resource: 'legal', action: 'view' },
    { resource: 'legal', action: 'create' },
    { resource: 'legal', action: 'edit' },
    { resource: 'training', action: 'view' },
    { resource: 'training', action: 'create' },
    { resource: 'training', action: 'edit' },
    { resource: 'training', action: 'export' },
    { resource: 'documents', action: 'view' },
    { resource: 'documents', action: 'create' },
    { resource: 'documents', action: 'edit' },
    { resource: 'inspections', action: 'view' },
    { resource: 'inspections', action: 'create' },
    { resource: 'inspections', action: 'edit' },
    { resource: 'actions', action: 'view' },
    { resource: 'actions', action: 'create' },
    { resource: 'actions', action: 'edit' },
    { resource: 'reports', action: 'view' },
    { resource: 'reports', action: 'export' },
  ],
  worker: [
    // Worker chỉ có thể xem và báo cáo sự cố
    { resource: 'incidents', action: 'view' },
    { resource: 'incidents', action: 'create' }, // Báo cáo sự cố
    { resource: 'risks', action: 'view' },
    { resource: 'legal', action: 'view' },
    { resource: 'training', action: 'view' },
    { resource: 'documents', action: 'view' },
    { resource: 'reports', action: 'view' },
  ],
  guest: [
    // Guest chỉ có thể xem
    { resource: 'incidents', action: 'view' },
    { resource: 'risks', action: 'view' },
    { resource: 'legal', action: 'view' },
    { resource: 'reports', action: 'view' },
  ],
};

/**
 * Dữ liệu mẫu người dùng
 */
export const SAMPLE_USERS: User[] = [
  {
    id: 'USER001',
    username: 'admin',
    email: 'admin@hse.com',
    fullName: 'Nguyễn Văn Admin',
    role: 'admin',
    department: 'HSE',
    lastLogin: new Date().toISOString(),
    createdAt: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'USER002',
    username: 'hse_officer',
    email: 'officer@hse.com',
    fullName: 'Trần Thị HSE Officer',
    role: 'hse_officer',
    department: 'HSE',
    lastLogin: new Date().toISOString(),
    createdAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'USER003',
    username: 'worker',
    email: 'worker@company.com',
    fullName: 'Lê Văn Worker',
    role: 'worker',
    department: 'Production',
    lastLogin: new Date().toISOString(),
    createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

/**
 * Auth Service Class
 */
export class AuthService {
  private currentUser: User | null = null;
  private users: User[] = [];

  constructor() {
    // Load từ localStorage (giả lập)
    const stored = localStorage.getItem('hse_users');
    this.users = stored ? JSON.parse(stored) : SAMPLE_USERS;

    const currentUserStored = localStorage.getItem('hse_current_user');
    if (currentUserStored) {
      this.currentUser = JSON.parse(currentUserStored);
    }
  }

  /**
   * Đăng nhập
   */
  login(username: string, password: string): { success: boolean; user?: User; error?: string } {
    // Giả lập: Mật khẩu đơn giản (trong thực tế phải hash)
    const user = this.users.find(u => u.username === username);

    if (!user) {
      return { success: false, error: 'Người dùng không tồn tại' };
    }

    // Giả lập: Tất cả mật khẩu đều là "password"
    if (password !== 'password') {
      return { success: false, error: 'Mật khẩu không chính xác' };
    }

    this.currentUser = {
      ...user,
      lastLogin: new Date().toISOString(),
    };

    // Lưu vào localStorage
    localStorage.setItem('hse_current_user', JSON.stringify(this.currentUser));

    return { success: true, user: this.currentUser };
  }

  /**
   * Đăng xuất
   */
  logout(): void {
    this.currentUser = null;
    localStorage.removeItem('hse_current_user');
  }

  /**
   * Lấy người dùng hiện tại
   */
  getCurrentUser(): User | null {
    return this.currentUser;
  }

  /**
   * Kiểm tra quyền
   */
  hasPermission(resource: string, action: string): boolean {
    if (!this.currentUser) return false;

    const permissions = ROLE_PERMISSIONS[this.currentUser.role];

    // Admin có toàn bộ quyền
    if (permissions.some(p => p.resource === '*' && p.action === 'admin')) {
      return true;
    }

    // Kiểm tra quyền cụ thể
    return permissions.some(p => p.resource === resource && p.action === action);
  }

  /**
   * Lấy danh sách quyền của người dùng
   */
  getPermissions(): Permission[] {
    if (!this.currentUser) return [];
    return ROLE_PERMISSIONS[this.currentUser.role];
  }

  /**
   * Lấy tất cả người dùng (Admin only)
   */
  getAllUsers(): User[] {
    if (this.currentUser?.role !== 'admin') {
      throw new Error('Unauthorized: Only admin can view all users');
    }
    return this.users;
  }

  /**
   * Tạo người dùng mới (Admin only)
   */
  createUser(user: Omit<User, 'id' | 'createdAt'>): User {
    if (this.currentUser?.role !== 'admin') {
      throw new Error('Unauthorized: Only admin can create users');
    }

    const newUser: User = {
      ...user,
      id: `USER_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    this.users.push(newUser);
    localStorage.setItem('hse_users', JSON.stringify(this.users));

    return newUser;
  }

  /**
   * Cập nhật người dùng (Admin only hoặc chính người dùng đó)
   */
  updateUser(userId: string, updates: Partial<User>): User {
    if (this.currentUser?.role !== 'admin' && this.currentUser?.id !== userId) {
      throw new Error('Unauthorized: Can only update own profile or admin');
    }

    const index = this.users.findIndex(u => u.id === userId);
    if (index === -1) {
      throw new Error('User not found');
    }

    this.users[index] = { ...this.users[index], ...updates };
    localStorage.setItem('hse_users', JSON.stringify(this.users));

    // Cập nhật current user nếu là chính người dùng đó
    if (this.currentUser?.id === userId) {
      this.currentUser = this.users[index];
      localStorage.setItem('hse_current_user', JSON.stringify(this.currentUser));
    }

    return this.users[index];
  }

  /**
   * Xóa người dùng (Admin only)
   */
  deleteUser(userId: string): void {
    if (this.currentUser?.role !== 'admin') {
      throw new Error('Unauthorized: Only admin can delete users');
    }

    this.users = this.users.filter(u => u.id !== userId);
    localStorage.setItem('hse_users', JSON.stringify(this.users));
  }

  /**
   * Thay đổi mật khẩu
   */
  changePassword(oldPassword: string, newPassword: string): { success: boolean; error?: string } {
    if (!this.currentUser) {
      return { success: false, error: 'Not logged in' };
    }

    // Giả lập: Kiểm tra mật khẩu cũ
    if (oldPassword !== 'password') {
      return { success: false, error: 'Mật khẩu cũ không chính xác' };
    }

    // Trong thực tế, phải hash mật khẩu mới
    console.log('Password changed (in real app, should be hashed)');

    return { success: true };
  }
}

/**
 * Singleton instance của AuthService
 */
let authService: AuthService | null = null;

export function getAuthService(): AuthService {
  if (!authService) {
    authService = new AuthService();
  }
  return authService;
}
