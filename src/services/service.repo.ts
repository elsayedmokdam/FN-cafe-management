import { BASE_URL } from "./config";
import { httpClient, type HttpResult } from "./utils/http";
import { getAccessToken } from "./utils/helpers/getMyToken";
import { toQueryString } from "./utils/helpers/query";
import type { ApiResponse } from "./types/api.types";

const authed = async () => ({
  requiredAuthToken: true,
  token: await getAccessToken(),
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRes = Promise<HttpResult<ApiResponse<any>>>;

export const $SERVICE_REPOSITORY = {
  Auth: {
    login: (payload: { email: string; password: string }): AnyRes =>
      httpClient.post(`${BASE_URL}/auth/login`, payload),
    verifyOtp: (payload: { challengeId: string; otp: string }): AnyRes =>
      httpClient.post(`${BASE_URL}/auth/verify-otp`, payload),
    forgotPassword: (email: string): AnyRes =>
      httpClient.post(`${BASE_URL}/auth/forgot-password`, { email }),
    verifyResetOtp: (payload: { challengeId: string; otp: string }): AnyRes =>
      httpClient.post(`${BASE_URL}/auth/verify-password-reset-otp`, payload),
    resetPassword: (payload: {
      resetToken: string;
      newPassword: string;
      confirmPassword: string;
    }): AnyRes => httpClient.post(`${BASE_URL}/auth/reset-password`, payload),
    logout: async (): AnyRes =>
      httpClient.post(`${BASE_URL}/auth/logout`, undefined, await authed()),
    me: async (): AnyRes =>
      httpClient.get(`${BASE_URL}/auth/me`, await authed()),
    updateProfile: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.patch(`${BASE_URL}/auth/profile`, payload, await authed()),
    changePassword: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.patch(`${BASE_URL}/auth/change-password`, payload, await authed()),
    sessions: async (): AnyRes =>
      httpClient.get(`${BASE_URL}/auth/sessions`, await authed()),
    revokeSession: async (id: string): AnyRes =>
      httpClient.delete(`${BASE_URL}/auth/sessions/${id}`, await authed()),
  },

  Dashboard: {
    get: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/dashboard${toQueryString(params)}`, await authed()),
  },

  Categories: {
    list: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/categories${toQueryString(params)}`, await authed()),
    create: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/categories`, payload, await authed()),
    update: async (id: string, payload: Record<string, unknown>): AnyRes =>
      httpClient.patch(`${BASE_URL}/categories/${id}`, payload, await authed()),
    remove: async (id: string, reassignToCategoryId?: string): AnyRes =>
      httpClient.delete(
        `${BASE_URL}/categories/${id}${toQueryString({ reassignToCategoryId })}`,
        await authed(),
      ),
    uploadImage: async (id: string, form: FormData): AnyRes =>
      httpClient.postForm(`${BASE_URL}/categories/${id}/image`, form, await authed()),
  },

  Products: {
    list: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/products${toQueryString(params)}`, await authed()),
    get: async (id: string): AnyRes =>
      httpClient.get(`${BASE_URL}/products/${id}`, await authed()),
    byBarcode: async (code: string): AnyRes =>
      httpClient.get(`${BASE_URL}/products/barcode/${encodeURIComponent(code)}`, await authed()),
    create: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/products`, payload, await authed()),
    update: async (id: string, payload: Record<string, unknown>): AnyRes =>
      httpClient.patch(`${BASE_URL}/products/${id}`, payload, await authed()),
    deactivate: async (id: string): AnyRes =>
      httpClient.delete(`${BASE_URL}/products/${id}`, await authed()),
    uploadImage: async (id: string, form: FormData): AnyRes =>
      httpClient.postForm(`${BASE_URL}/products/${id}/image`, form, await authed()),
  },

  Ingredients: {
    list: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/ingredients${toQueryString(params)}`, await authed()),
    create: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/ingredients`, payload, await authed()),
    update: async (id: string, payload: Record<string, unknown>): AnyRes =>
      httpClient.patch(`${BASE_URL}/ingredients/${id}`, payload, await authed()),
  },

  Recipes: {
    list: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/recipes${toQueryString(params)}`, await authed()),
    upsert: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/recipes`, payload, await authed()),
    history: async (productId: string): AnyRes =>
      httpClient.get(`${BASE_URL}/recipes/product/${productId}/history`, await authed()),
  },

  Inventory: {
    overview: async (): AnyRes =>
      httpClient.get(`${BASE_URL}/inventory/overview`, await authed()),
    batches: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/inventory/batches${toQueryString(params)}`, await authed()),
    createBatch: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/inventory/batches`, payload, await authed()),
    movements: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/inventory/movements${toQueryString(params)}`, await authed()),
    adjustments: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/inventory/adjustments${toQueryString(params)}`, await authed()),
    createAdjustment: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/inventory/adjustments`, payload, await authed()),
  },

  Suppliers: {
    list: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/suppliers${toQueryString(params)}`, await authed()),
    get: async (id: string, params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/suppliers/${id}${toQueryString(params)}`, await authed()),
    create: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/suppliers`, payload, await authed()),
    update: async (id: string, payload: Record<string, unknown>): AnyRes =>
      httpClient.patch(`${BASE_URL}/suppliers/${id}`, payload, await authed()),
    addPayment: async (id: string, payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/suppliers/${id}/payments`, payload, await authed()),
  },

  Purchases: {
    list: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/purchases${toQueryString(params)}`, await authed()),
    get: async (id: string): AnyRes =>
      httpClient.get(`${BASE_URL}/purchases/${id}`, await authed()),
    create: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/purchases`, payload, await authed()),
    addPayment: async (id: string, payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/purchases/${id}/payments`, payload, await authed()),
    returnItems: async (id: string, payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/purchases/${id}/return`, payload, await authed()),
    cancel: async (id: string, reason: string): AnyRes =>
      httpClient.post(`${BASE_URL}/purchases/${id}/cancel`, { reason }, await authed()),
  },

  Sales: {
    list: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/sales${toQueryString(params)}`, await authed()),
    get: async (id: string): AnyRes =>
      httpClient.get(`${BASE_URL}/sales/${id}`, await authed()),
    create: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/sales`, payload, await authed()),
    cancel: async (id: string, reason: string): AnyRes =>
      httpClient.post(`${BASE_URL}/sales/${id}/cancel`, { reason }, await authed()),
    paymentSummary: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/sales/payment-summary${toQueryString(params)}`, await authed()),
    listReturns: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/sales/returns${toQueryString(params)}`, await authed()),
    createReturn: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/sales/returns`, payload, await authed()),
  },

  Tables: {
    list: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/tables${toQueryString(params)}`, await authed()),
    create: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/tables`, payload, await authed()),
    update: async (id: string, payload: Record<string, unknown>): AnyRes =>
      httpClient.patch(`${BASE_URL}/tables/${id}`, payload, await authed()),
    remove: async (id: string): AnyRes =>
      httpClient.delete(`${BASE_URL}/tables/${id}`, await authed()),
    qr: async (id: string): AnyRes =>
      httpClient.get(`${BASE_URL}/tables/${id}/qr`, await authed()),
    regenerateQr: async (id: string): AnyRes =>
      httpClient.post(`${BASE_URL}/tables/${id}/regenerate-qr`, {}, await authed()),
    moveOrder: async (payload: { fromTableId: string; toTableId: string }): AnyRes =>
      httpClient.post(`${BASE_URL}/tables/move-order`, payload, await authed()),
    mergeOrders: async (payload: { sourceTableId: string; targetTableId: string }): AnyRes =>
      httpClient.post(`${BASE_URL}/tables/merge-orders`, payload, await authed()),
  },

  Orders: {
    list: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/orders${toQueryString(params)}`, await authed()),
    kds: async (): AnyRes =>
      httpClient.get(`${BASE_URL}/orders/kds`, await authed()),
    get: async (id: string): AnyRes =>
      httpClient.get(`${BASE_URL}/orders/${id}`, await authed()),
    create: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/orders`, payload, await authed()),
    updateStatus: async (id: string, status: string, reason?: string): AnyRes =>
      httpClient.patch(`${BASE_URL}/orders/${id}/status`, { status, reason }, await authed()),
    cancel: async (id: string, reason: string): AnyRes =>
      httpClient.post(`${BASE_URL}/orders/${id}/cancel`, { reason }, await authed()),
    checkout: async (id: string, payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/orders/${id}/checkout`, payload, await authed()),
  },

  Offers: {
    list: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/offers${toQueryString(params)}`, await authed()),
    create: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/offers`, payload, await authed()),
    update: async (id: string, payload: Record<string, unknown>): AnyRes =>
      httpClient.patch(`${BASE_URL}/offers/${id}`, payload, await authed()),
    remove: async (id: string): AnyRes =>
      httpClient.delete(`${BASE_URL}/offers/${id}`, await authed()),
  },

  Customers: {
    list: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/customers${toQueryString(params)}`, await authed()),
    get: async (id: string): AnyRes =>
      httpClient.get(`${BASE_URL}/customers/${id}`, await authed()),
    create: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/customers`, payload, await authed()),
    update: async (id: string, payload: Record<string, unknown>): AnyRes =>
      httpClient.patch(`${BASE_URL}/customers/${id}`, payload, await authed()),
    adjustLoyalty: async (id: string, payload: { pointsChange: number; notes: string }): AnyRes =>
      httpClient.post(`${BASE_URL}/customers/${id}/loyalty`, payload, await authed()),
  },

  Expenses: {
    categories: async (): AnyRes =>
      httpClient.get(`${BASE_URL}/expenses/categories`, await authed()),
    list: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/expenses${toQueryString(params)}`, await authed()),
    create: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/expenses`, payload, await authed()),
    void: async (id: string, reason: string): AnyRes =>
      httpClient.post(`${BASE_URL}/expenses/${id}/void`, { reason }, await authed()),
  },

  Shifts: {
    active: async (): AnyRes =>
      httpClient.get(`${BASE_URL}/shifts/active`, await authed()),
    list: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/shifts${toQueryString(params)}`, await authed()),
    open: async (payload: { openingCashMinor: number; notes?: string }): AnyRes =>
      httpClient.post(`${BASE_URL}/shifts/open`, payload, await authed()),
    cashMovement: async (
      id: string,
      payload: { type: "deposit" | "withdrawal"; amountMinor: number; reason: string },
    ): AnyRes =>
      httpClient.post(`${BASE_URL}/shifts/${id}/cash-movement`, payload, await authed()),
    close: async (
      id: string,
      payload: { actualCashMinor: number; notes?: string },
    ): AnyRes =>
      httpClient.post(`${BASE_URL}/shifts/${id}/close`, payload, await authed()),
  },

  Employees: {
    list: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/employees${toQueryString(params)}`, await authed()),
    create: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/employees`, payload, await authed()),
    update: async (id: string, payload: Record<string, unknown>): AnyRes =>
      httpClient.patch(`${BASE_URL}/employees/${id}`, payload, await authed()),
    resetPassword: async (id: string, newPassword: string): AnyRes =>
      httpClient.post(`${BASE_URL}/employees/${id}/reset-password`, { newPassword }, await authed()),
  },

  Roles: {
    permissions: async (): AnyRes =>
      httpClient.get(`${BASE_URL}/roles/permissions`, await authed()),
    list: async (): AnyRes =>
      httpClient.get(`${BASE_URL}/roles`, await authed()),
    create: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/roles`, payload, await authed()),
    update: async (id: string, payload: Record<string, unknown>): AnyRes =>
      httpClient.patch(`${BASE_URL}/roles/${id}`, payload, await authed()),
    remove: async (id: string): AnyRes =>
      httpClient.delete(`${BASE_URL}/roles/${id}`, await authed()),
  },

  Reports: {
    get: async (kind: string, params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/reports/${kind}${toQueryString(params)}`, await authed()),
  },

  Notifications: {
    list: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/notifications${toQueryString(params)}`, await authed()),
    markRead: async (id: string): AnyRes =>
      httpClient.patch(`${BASE_URL}/notifications/${id}/read`, {}, await authed()),
    markAllRead: async (): AnyRes =>
      httpClient.patch(`${BASE_URL}/notifications/read-all`, {}, await authed()),
    runAlerts: async (): AnyRes =>
      httpClient.post(`${BASE_URL}/notifications/run-alerts`, {}, await authed()),
  },

  AuditLogs: {
    list: async (params?: Record<string, unknown>): AnyRes =>
      httpClient.get(`${BASE_URL}/audit-logs${toQueryString(params)}`, await authed()),
  },

  Settings: {
    getPublic: (): AnyRes => httpClient.get(`${BASE_URL}/settings/public`),
    get: async (): AnyRes =>
      httpClient.get(`${BASE_URL}/settings`, await authed()),
    update: async (payload: Record<string, unknown>): AnyRes =>
      httpClient.patch(`${BASE_URL}/settings`, payload, await authed()),
  },

  PublicMenu: {
    getMenu: (qrToken?: string): AnyRes =>
      httpClient.get(`${BASE_URL}/public/menu${toQueryString({ t: qrToken })}`),
    placeOrder: (payload: Record<string, unknown>): AnyRes =>
      httpClient.post(`${BASE_URL}/public/orders`, payload),
    trackOrder: (token: string): AnyRes =>
      httpClient.get(`${BASE_URL}/public/orders/${encodeURIComponent(token)}`),
    cancelOrder: (token: string, reason: string): AnyRes =>
      httpClient.post(`${BASE_URL}/public/orders/${encodeURIComponent(token)}/cancel`, {
        reason,
      }),
  },
};

export default $SERVICE_REPOSITORY;
