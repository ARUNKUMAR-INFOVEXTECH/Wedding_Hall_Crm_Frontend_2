import axios from 'axios';
import Cookies from 'js-cookie';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://wedex-crm-backend.onrender.com';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = Cookies.get('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      const refreshToken = Cookies.get('refresh_token');
      if (refreshToken) {
        try {
          const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { refresh_token: refreshToken });
          Cookies.set('token', data.token, { expires: 1 });
          Cookies.set('refresh_token', data.refresh_token, { expires: 7 });
          error.config.headers.Authorization = `Bearer ${data.token}`;
          return api(error.config);
        } catch {
          Cookies.remove('token');
          Cookies.remove('refresh_token');
          Cookies.remove('user');
          window.location.href = '/login';
        }
      } else {
        Cookies.remove('token');
        Cookies.remove('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ---- Auth ----
export const login = (email: string, password: string) =>
  api.post('/auth/login', { email, password });

export const getProfile = () => api.get('/auth/profile');

// ---- Dashboard ----
export const getDashboard = () => api.get('/dashboard');

// ---- Customers ----
export const getCustomers = (params?: Record<string, unknown>) => api.get('/customers', { params });
export const getCustomerById = (id: string) => api.get(`/customers/${id}`);
export const createCustomer = (data: Record<string, unknown>) => api.post('/customers', data);
export const updateCustomer = (id: string, data: Record<string, unknown>) => api.put(`/customers/${id}`, data);
export const deleteCustomer = (id: string) => api.delete(`/customers/${id}`);

// ---- Bookings ----
export const getBookings = (params?: Record<string, unknown>) => api.get('/bookings', { params });
export const getBookingById = (id: string) => api.get(`/bookings/${id}`);
export const createBooking = (data: Record<string, unknown>) => api.post('/bookings', data);
export const updateBooking = (id: string, data: Record<string, unknown>) => api.put(`/bookings/${id}`, data);
export const cancelBooking = (id: string) => api.patch(`/bookings/${id}/cancel`);
export const getBookingStats = () => api.get('/bookings/stats');
export const checkAvailability = (params: Record<string, unknown>) => api.get('/bookings/check-availability', { params });

// ---- Payments ----
export const getPayments = (params?: Record<string, unknown>) => api.get('/payments', { params });
export const createPayment = (data: Record<string, unknown>) => api.post('/payments', data);
export const deletePayment = (id: string) => api.delete(`/payments/${id}`);
export const getPaymentStats = (params?: Record<string, unknown>) => api.get('/payments/stats', { params });
export const getPaymentsByBooking = (bookingId: string) => api.get(`/payments/booking/${bookingId}`);

// ---- Vendors ----
export const getVendors = (params?: Record<string, unknown>) => api.get('/vendors', { params });
export const getVendorById = (id: string) => api.get(`/vendors/${id}`);
export const createVendor = (data: Record<string, unknown>) => api.post('/vendors', data);
export const updateVendor = (id: string, data: Record<string, unknown>) => api.put(`/vendors/${id}`, data);
export const deleteVendor = (id: string) => api.delete(`/vendors/${id}`);

// ---- Calendar ----
export const getEvents = (params?: Record<string, unknown>) => api.get('/calendar/events', { params });
export const getUpcomingEvents = (params?: Record<string, unknown>) => api.get('/calendar/upcoming', { params });
export const createEvent = (data: Record<string, unknown>) => api.post('/calendar/events', data);
export const updateEvent = (id: string, data: Record<string, unknown>) => api.put(`/calendar/events/${id}`, data);
export const deleteEvent = (id: string) => api.delete(`/calendar/events/${id}`);

// ---- Staff ----
export const getStaff = () => api.get('/staff');
export const createStaff = (data: Record<string, unknown>) => api.post('/staff', data);
export const updateStaff = (id: string, data: Record<string, unknown>) => api.patch(`/staff/${id}`, data);
export const deleteStaff = (id: string) => api.delete(`/staff/${id}`);

// ---- Admin ----
export const getAllHalls = () => api.get('/admin/halls');
export const getHallById = (id: string) => api.get(`/admin/halls/${id}`);
export const createHall = (data: Record<string, unknown>) => api.post('/admin/halls', data);
export const suspendHall = (id: string) => api.patch(`/admin/halls/${id}/suspend`);
export const activateHall = (id: string) => api.patch(`/admin/halls/${id}/activate`);
export const deleteHall = (id: string) => api.delete(`/admin/halls/${id}`);
export const getHallStats = () => api.get('/admin/stats');

// ---- Packages ----
export const getPackages = () => api.get('/packages');
export const createPackage = (data: Record<string, unknown>) => api.post('/packages', data);
export const updatePackage = (id: string, data: Record<string, unknown>) => api.put(`/packages/${id}`, data);
export const deletePackage = (id: string) => api.delete(`/packages/${id}`);

// ---- Subscriptions ----
export const getMySubscription = () => api.get('/subscriptions/my');
export const getHallSubscription = (hallId: string) => api.get(`/subscriptions/${hallId}`);
export const renewSubscription = (hallId: string, months: number) =>
  api.put(`/subscriptions/${hallId}/renew`, { months });
export const changePackage = (hallId: string, packageId: string) =>
  api.patch(`/subscriptions/${hallId}/change-package`, { package_id: packageId });

export default api;
