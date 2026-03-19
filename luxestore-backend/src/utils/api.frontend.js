// src/services/api.js
// Drop this file into your LuxeStore frontend's src/services/ folder

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// ─── Core fetch wrapper ───────────────────────────────────
const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('luxe_token')

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, config)
  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong')
  }
  return data
}

// ─── Auth ─────────────────────────────────────────────────
export const authAPI = {
  register:       (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login:          (body) => request('/auth/login',    { method: 'POST', body: JSON.stringify(body) }),
  getMe:          ()     => request('/auth/me'),
  forgotPassword: (email) => request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword:  (token, password) => request(`/auth/reset-password/${token}`, { method: 'POST', body: JSON.stringify({ password }) }),
  changePassword: (body) => request('/auth/change-password', { method: 'PUT', body: JSON.stringify(body) }),
}

// ─── Products ─────────────────────────────────────────────
export const productAPI = {
  getAll:      (params = {}) => request('/products?' + new URLSearchParams(params).toString()),
  getById:     (id)          => request(`/products/${id}`),
  getBySlug:   (slug)        => request(`/products/slug/${slug}`),
  getFeatured: ()            => request('/products/featured'),
  getCategories: ()          => request('/products/categories'),
  getRelated:  (id)          => request(`/products/${id}/related`),

  // Admin only
  create:  (body) => request('/products',    { method: 'POST',   body: JSON.stringify(body) }),
  update:  (id, body) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete:  (id)  => request(`/products/${id}`, { method: 'DELETE' }),
}

// ─── Cart ─────────────────────────────────────────────────
export const cartAPI = {
  get:       ()                        => request('/cart'),
  add:       (productId, quantity = 1) => request('/cart', { method: 'POST', body: JSON.stringify({ productId, quantity }) }),
  update:    (productId, quantity)     => request(`/cart/${productId}`, { method: 'PUT', body: JSON.stringify({ quantity }) }),
  remove:    (productId)               => request(`/cart/${productId}`, { method: 'DELETE' }),
  clear:     ()                        => request('/cart', { method: 'DELETE' }),
}

// ─── Orders ───────────────────────────────────────────────
export const orderAPI = {
  create:    (body)       => request('/orders',            { method: 'POST', body: JSON.stringify(body) }),
  getMyOrders: (params={}) => request('/orders/my-orders?' + new URLSearchParams(params).toString()),
  getById:   (id)         => request(`/orders/${id}`),
  markPaid:  (id, result) => request(`/orders/${id}/pay`,  { method: 'PUT', body: JSON.stringify({ paymentResult: result }) }),

  // Admin only
  getAll:       (params={}) => request('/orders?' + new URLSearchParams(params).toString()),
  updateStatus: (id, body)  => request(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify(body) }),
}

// ─── Reviews ──────────────────────────────────────────────
export const reviewAPI = {
  getByProduct: (productId, params={}) => request(`/reviews/product/${productId}?` + new URLSearchParams(params).toString()),
  create:  (body) => request('/reviews',       { method: 'POST',   body: JSON.stringify(body) }),
  update:  (id, body) => request(`/reviews/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete:  (id)  => request(`/reviews/${id}`,  { method: 'DELETE' }),
}

// ─── Users ────────────────────────────────────────────────
export const userAPI = {
  updateProfile:   (body)      => request('/users/profile',                 { method: 'PUT',    body: JSON.stringify(body) }),
  addAddress:      (body)      => request('/users/address',                 { method: 'POST',   body: JSON.stringify(body) }),
  deleteAddress:   (addressId) => request(`/users/address/${addressId}`,    { method: 'DELETE' }),
  toggleWishlist:  (productId) => request(`/users/wishlist/${productId}`,   { method: 'POST' }),

  // Admin only
  getAll:          (params={}) => request('/users?' + new URLSearchParams(params).toString()),
  delete:          (id)        => request(`/users/${id}`, { method: 'DELETE' }),
  updateRole:      (id, role)  => request(`/users/${id}/role`, { method: 'PUT', body: JSON.stringify({ role }) }),
}

// ─── Contact ──────────────────────────────────────────────
export const contactAPI = {
  send:      (body)  => request('/contact',            { method: 'POST', body: JSON.stringify(body) }),
  subscribe: (email) => request('/contact/newsletter', { method: 'POST', body: JSON.stringify({ email }) }),
}

// ─── Payment ──────────────────────────────────────────────
export const paymentAPI = {
  getConfig:      ()        => request('/payment/config'),
  createIntent:   (orderId) => request('/payment/create-intent', { method: 'POST', body: JSON.stringify({ orderId }) }),
}

// ─── Upload ───────────────────────────────────────────────
export const uploadAPI = {
  uploadProductImage: (file) => {
    const formData = new FormData()
    formData.append('image', file)
    const token = localStorage.getItem('luxe_token')
    return fetch(`${BASE_URL}/upload/product`, {
      method: 'POST',
      headers: { ...(token && { Authorization: `Bearer ${token}` }) },
      body: formData,
    }).then(r => r.json())
  },
  uploadAvatar: (file) => {
    const formData = new FormData()
    formData.append('image', file)
    const token = localStorage.getItem('luxe_token')
    return fetch(`${BASE_URL}/upload/avatar`, {
      method: 'POST',
      headers: { ...(token && { Authorization: `Bearer ${token}` }) },
      body: formData,
    }).then(r => r.json())
  },
}

export default { authAPI, productAPI, cartAPI, orderAPI, reviewAPI, userAPI, contactAPI, paymentAPI, uploadAPI }
