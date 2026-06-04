export interface Role {
  id: string;
  name: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  enabled: boolean;
  emailVerified: boolean;
  roles: string[];
  profilePicturePath?: string;
}

export interface Author {
  id: string;
  name: string;
  biography?: string;
}

export interface Publisher {
  id: string;
  name: string;
  address?: string;
  phone?: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
}

export interface Book {
  id: string;
  title: string;
  isbn: string;
  description?: string;
  totalCopies: number;
  availableCopies: number;
  coverImagePath?: string;
  pdfFilePath?: string;
  isDigital: boolean;
  isDownloadable: boolean;
  category?: Category;
  publisher?: Publisher;
  authors: Author[];
  createdAt?: string;
  updatedAt?: string;
}

export interface BorrowRecord {
  id: string;
  user: User;
  book: Book;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'BORROWED' | 'RETURNED' | 'OVERDUE';
}

export interface Reservation {
  id: string;
  user: User;
  book: Book;
  reservationDate: string;
  expiryDate: string;
  status: 'PENDING' | 'COMPLETED' | 'EXPIRED' | 'CANCELLED';
}

export interface FineRecord {
  id: string;
  borrowRecord: BorrowRecord;
  fineAmount: number;
  paid: boolean;
  createdAt: string;
  paidAt?: string;
}

export interface BookReview {
  id: string;
  user: User;
  rating: number;
  reviewText?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  user?: User;
  action: string;
  details?: string;
  ipAddress?: string;
  createdAt: string;
}

export interface PopularBook {
  bookId: string;
  title: string;
  borrowCount: number;
}

export interface PopularCategory {
  category: string;
  borrowCount: number;
}

export interface DashboardStats {
  totalBooks: number;
  totalUsers: number;
  activeLoans: number;
  overdueLoans: number;
  collectedFines: number;
  pendingFines: number;
  popularBooks: PopularBook[];
  popularCategories: PopularCategory[];
}
