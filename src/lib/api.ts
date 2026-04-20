/**
 * API Client
 * Centralized HTTP client for communicating with the RentKart backend.
 * Handles JWT token management and structured responses.
 */

const API_BASE = '/api';

// ---- Token Management ----
export const getToken = (): string | null => localStorage.getItem('token');
export const setToken = (token: string) => localStorage.setItem('token', token);
export const removeToken = () => localStorage.removeItem('token');

// ---- Base Fetch Wrapper ----
async function apiFetch<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ status: string; message: string; data: T }> {
  const token = getToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const json = await response.json();

  if (!response.ok) {
    throw new Error(json.message || 'Something went wrong');
  }

  return json;
}

// ---- Auth API ----
export const authAPI = {
  signup: (data: { name: string; email: string; phone: string; password: string; startAsRole: string }) =>
    apiFetch('/auth/signup', { method: 'POST', body: JSON.stringify(data) }),

  login: (data: { email: string; password: string }) =>
    apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(data) }),

  requestOTP: (phone: string) =>
    apiFetch('/auth/login/otp', { method: 'POST', body: JSON.stringify({ phone }) }),

  verifyOTP: (data: { phone?: string; email?: string; code: string; channel?: string }) =>
    apiFetch('/auth/verify-otp', { method: 'POST', body: JSON.stringify(data) }),
};

// ---- User API ----
export const userAPI = {
  getMe: () => apiFetch('/user/me'),

  updateProfile: (data: Partial<{ name: string; phone: string; location: string; avatar: string }>) =>
    apiFetch('/user/me', { method: 'PUT', body: JSON.stringify(data) }),

  switchMode: (mode: 'buyer' | 'seller') =>
    apiFetch('/user/switch-mode', { method: 'PUT', body: JSON.stringify({ mode }) }),

  registerSeller: (data: { bankAccountLinked?: boolean }) =>
    apiFetch('/user/register-seller', { method: 'POST', body: JSON.stringify(data) }),
};

// ---- Tools API ----
export const toolsAPI = {
  browse: (params: Record<string, string> = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiFetch(`/tools${query ? `?${query}` : ''}`);
  },

  getById: (id: string) => apiFetch(`/tools/${id}`),

  getMyListings: () => apiFetch('/tools/my-listings'),

  create: (data: any) =>
    apiFetch('/tools', { method: 'POST', body: JSON.stringify(data) }),

  update: (id: string, data: any) =>
    apiFetch(`/tools/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  delete: (id: string) =>
    apiFetch(`/tools/${id}`, { method: 'DELETE' }),

  togglePause: (id: string) =>
    apiFetch(`/tools/${id}/pause`, { method: 'PATCH' }),
};

// ---- Rentals API ----
export const rentalsAPI = {
  getMyRentals: () => apiFetch('/rentals/my-rentals'),
  getMyListingsRentals: () => apiFetch('/rentals/my-listings-rentals'),
  getById: (id: string) => apiFetch(`/rentals/${id}`),

  approve: (id: string) => apiFetch(`/rentals/${id}/approve`, { method: 'POST' }),
  reject: (id: string) => apiFetch(`/rentals/${id}/reject`, { method: 'POST' }),
  inspect: (id: string) => apiFetch(`/rentals/${id}/inspect`, { method: 'POST' }),
  acceptCondition: (id: string, data?: { conditionNotes?: string }) =>
    apiFetch(`/rentals/${id}/accept-condition`, { method: 'POST', body: JSON.stringify(data || {}) }),
  rejectCondition: (id: string, data?: { reason?: string }) =>
    apiFetch(`/rentals/${id}/reject-condition`, { method: 'POST', body: JSON.stringify(data || {}) }),
  returnTool: (id: string) => apiFetch(`/rentals/${id}/return`, { method: 'POST' }),
  complete: (id: string) => apiFetch(`/rentals/${id}/complete`, { method: 'POST' }),
  reportDamage: (id: string, data: { damageNotes: string; damageCost: number }) =>
    apiFetch(`/rentals/${id}/damage`, { method: 'POST', body: JSON.stringify(data) }),
  dispute: (id: string, reason: string) =>
    apiFetch(`/rentals/${id}/dispute`, { method: 'POST', body: JSON.stringify({ reason }) }),
};

// ---- Requests API ----
export const requestsAPI = {
  create: (data: { toolId: string; proposedPrice: number; startDate: string; endDate: string; message?: string }) =>
    apiFetch('/requests', { method: 'POST', body: JSON.stringify(data) }),

  getSent: () => apiFetch('/requests/sent'),
  getReceived: () => apiFetch('/requests/received'),

  accept: (id: string) => apiFetch(`/requests/${id}/accept`, { method: 'POST' }),
  reject: (id: string) => apiFetch(`/requests/${id}/reject`, { method: 'POST' }),
  cancel: (id: string) => apiFetch(`/requests/${id}/cancel`, { method: 'POST' }),
};

// ---- Wishlist API ----
export const wishlistAPI = {
  get: () => apiFetch('/wishlist'),
  add: (toolId: string) => apiFetch(`/wishlist/${toolId}`, { method: 'POST' }),
  remove: (toolId: string) => apiFetch(`/wishlist/${toolId}`, { method: 'DELETE' }),
};

// ---- Reviews API ----
export const reviewsAPI = {
  getForTool: (toolId: string) => apiFetch(`/reviews/tool/${toolId}`),
  create: (rentalId: string, data: { rating: number; comment?: string }) =>
    apiFetch(`/reviews/rental/${rentalId}`, { method: 'POST', body: JSON.stringify(data) }),
};

// ---- Chat API ----
export const chatAPI = {
  getMessages: (rentalId: string) => apiFetch(`/chat/rental/${rentalId}`),
  sendMessage: (rentalId: string, text: string) =>
    apiFetch(`/chat/rental/${rentalId}`, { method: 'POST', body: JSON.stringify({ text }) }),
};

// ---- Dashboard API ----
export const dashboardAPI = {
  getBuyer: () => apiFetch('/dashboard/buyer'),
  getSeller: () => apiFetch('/dashboard/seller'),
  getSellerAnalytics: () => apiFetch('/dashboard/seller/analytics'),
  getSellerEarnings: () => apiFetch('/dashboard/seller/earnings'),
};

// ---- Notifications API ----
export const notificationsAPI = {
  get: () => apiFetch('/notifications'),
  markRead: (id: string) => apiFetch(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllRead: () => apiFetch('/notifications/read-all', { method: 'PUT' }),
};
