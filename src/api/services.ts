import api from "./client";
import type {
  ApiResponse,
  AuthResponse,
  Brand,
  Cart,
  Category,
  Comment,
  Favorite,
  Order,
  PagedResult,
  PerfumeCard,
  PerfumeDetails,
  RatingSummary,
  UserProfile
} from "../types";

const unwrap = async <T>(promise: Promise<{ data: ApiResponse<T> }>) => (await promise).data.data;

export const authApi = {
  login: (payload: { email: string; password: string }) =>
    unwrap<AuthResponse>(api.post("/api/auth/login", payload)),
  register: (payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phoneNumber: string;
    address: string;
  }) => unwrap<AuthResponse>(api.post("/api/auth/register", payload))
};

export const catalogApi = {
  getFeatured: () => unwrap<PerfumeCard[]>(api.get("/api/perfumes/featured")),
  getPerfumes: (params: Record<string, string | number | undefined>) =>
    unwrap<PagedResult<PerfumeCard>>(api.get("/api/perfumes", { params })),
  getPerfume: (slugOrId: string) => unwrap<PerfumeDetails>(api.get(`/api/perfumes/${slugOrId}`)),
  getBrands: () => unwrap<Brand[]>(api.get("/api/brands")),
  getCategories: () => unwrap<Category[]>(api.get("/api/categories"))
};

export const engagementApi = {
  getComments: (perfumeId: string, includePendingForOwner = true) =>
    unwrap<Comment[]>(api.get(`/api/comments/perfume/${perfumeId}`, { params: { includePendingForOwner } })),
  createComment: (payload: { perfumeId: string; text: string }) =>
    unwrap<Comment>(api.post("/api/comments", payload)),
  updateComment: (id: string, payload: { perfumeId: string; text: string }) =>
    unwrap<Comment>(api.put(`/api/comments/${id}`, payload)),
  deleteComment: (id: string) => unwrap<string>(api.delete(`/api/comments/${id}`)),
  rate: (payload: { perfumeId: string; value: number }) =>
    unwrap<RatingSummary>(api.post("/api/ratings", payload)),
  getRating: (perfumeId: string) => unwrap<RatingSummary>(api.get(`/api/ratings/perfume/${perfumeId}`)),
  getFavorites: () => unwrap<Favorite[]>(api.get("/api/favorites")),
  toggleFavorite: (perfumeId: string) => unwrap<string>(api.post(`/api/favorites/${perfumeId}`)),
  removeFavorite: (perfumeId: string) => unwrap<string>(api.delete(`/api/favorites/${perfumeId}`))
};

export const cartApi = {
  get: () => unwrap<Cart>(api.get("/api/cart")),
  addItem: (payload: { perfumeId: string; quantity: number }) =>
    unwrap<Cart>(api.post("/api/cart/items", payload)),
  updateItem: (id: string, payload: { perfumeId: string; quantity: number }) =>
    unwrap<Cart>(api.put(`/api/cart/items/${id}`, payload)),
  removeItem: (id: string) => unwrap<string>(api.delete(`/api/cart/items/${id}`)),
  clear: () => unwrap<string>(api.delete("/api/cart/clear"))
};

export const ordersApi = {
  create: (payload: {
    recipientName: string;
    recipientPhone: string;
    deliveryAddress: string;
    paymentMethod: string;
    paymentCardLabel: string;
    notes: string;
  }) => unwrap<Order>(api.post("/api/orders", payload)),
  history: () => unwrap<Order[]>(api.get("/api/orders/history"))
};

export const usersApi = {
  getById: (id: string) => unwrap<UserProfile>(api.get(`/api/users/${id}`)),
  updateProfile: (payload: { firstName: string; lastName: string; phoneNumber: string; address: string }) =>
    unwrap<UserProfile>(api.put("/api/users/profile", payload))
};
