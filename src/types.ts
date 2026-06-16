export type UserSession = {
  id: string;
  fullName: string;
  email: string;
  role: string;
};

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  user: UserSession;
};

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type PagedResult<T> = {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

export type Brand = {
  id: string;
  name: string;
  description: string;
  logoUrl: string;
};

export type Category = {
  id: string;
  name: string;
  description: string;
};

export type PerfumeCard = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  volumeMl: number;
  gender: string;
  imageUrl: string;
  thumbnailUrl: string;
  verifiedImageUrl: string;
  brandLogoUrl: string;
  seasons: string[];
  averageRating: number;
  isFavorite: boolean;
};

export type PerfumeDetails = PerfumeCard & {
  brandId: string;
  categoryId: string;
  description: string;
  topNotes: string[];
  middleNotes: string[];
  baseNotes: string[];
  longevity: string;
  sillage: string;
  occasion: string;
  stockQuantity: number;
  createdAt: string;
};

export type Comment = {
  id: string;
  userId: string;
  userName: string;
  perfumeId: string;
  text: string;
  createdAt: string;
  isApproved: boolean;
};

export type RatingSummary = {
  perfumeId: string;
  averageRating: number;
  totalRatings: number;
};

export type Favorite = {
  id: string;
  perfumeId: string;
  slug: string;
  perfumeName: string;
  brandName: string;
  price: number;
  imageUrl: string;
  thumbnailUrl: string;
  verifiedImageUrl: string;
  brandLogoUrl: string;
};

export type CartItem = {
  id: string;
  perfumeId: string;
  slug: string;
  perfumeName: string;
  imageUrl: string;
  thumbnailUrl: string;
  verifiedImageUrl: string;
  brandLogoUrl: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
};

export type Cart = {
  id: string;
  userId: string;
  items: CartItem[];
  totalPrice: number;
};

export type OrderItem = {
  id: string;
  perfumeId: string;
  slug: string;
  perfumeName: string;
  quantity: number;
  price: number;
};

export type Order = {
  id: string;
  userId: string;
  userName: string;
  totalPrice: number;
  status: string;
  recipientName: string;
  recipientPhone: string;
  deliveryAddress: string;
  paymentMethod: string;
  paymentCardLabel: string;
  notes: string;
  createdAt: string;
  items: OrderItem[];
};

export type UserProfile = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  address: string;
  role: string;
  isBlocked: boolean;
  createdAt: string;
  ordersCount: number;
  favoritesCount: number;
};
