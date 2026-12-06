"use server";

import $SERVICE_REPOSITORY from "../service.repo";

// Auth
export async function logoutAction() {
  return $SERVICE_REPOSITORY.Auth.logout();
}
export async function updateProfileAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Auth.updateProfile(payload);
}
export async function changePasswordAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Auth.changePassword(payload);
}
export async function forgotPasswordAction(email: string) {
  return $SERVICE_REPOSITORY.Auth.forgotPassword(email);
}
export async function verifyResetOtpAction(payload: { challengeId: string; otp: string }) {
  return $SERVICE_REPOSITORY.Auth.verifyResetOtp(payload);
}
export async function resetPasswordAction(payload: {
  resetToken: string;
  newPassword: string;
  confirmPassword: string;
}) {
  return $SERVICE_REPOSITORY.Auth.resetPassword(payload);
}
export async function getSessionsAction() {
  return $SERVICE_REPOSITORY.Auth.sessions();
}
export async function revokeSessionAction(id: string) {
  return $SERVICE_REPOSITORY.Auth.revokeSession(id);
}

// Dashboard
export async function getDashboardAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Dashboard.get(params);
}

// Categories & Products
export async function getCategoriesAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Categories.list(params);
}
export async function createCategoryAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Categories.create(payload);
}
export async function updateCategoryAction(id: string, payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Categories.update(id, payload);
}
export async function deleteCategoryAction(id: string, reassignToCategoryId?: string) {
  return $SERVICE_REPOSITORY.Categories.remove(id, reassignToCategoryId);
}
export async function getProductsAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Products.list(params);
}
export async function getProductByBarcodeAction(code: string) {
  return $SERVICE_REPOSITORY.Products.byBarcode(code);
}
export async function createProductAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Products.create(payload);
}
export async function updateProductAction(id: string, payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Products.update(id, payload);
}
export async function deactivateProductAction(id: string) {
  return $SERVICE_REPOSITORY.Products.deactivate(id);
}
export async function uploadProductImageAction(id: string, formData: FormData) {
  return $SERVICE_REPOSITORY.Products.uploadImage(id, formData);
}

// Ingredients & Recipes
export async function getIngredientsAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Ingredients.list(params);
}
export async function createIngredientAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Ingredients.create(payload);
}
export async function updateIngredientAction(id: string, payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Ingredients.update(id, payload);
}
export async function getRecipesAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Recipes.list(params);
}
export async function upsertRecipeAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Recipes.upsert(payload);
}

// Inventory
export async function getInventoryOverviewAction() {
  return $SERVICE_REPOSITORY.Inventory.overview();
}
export async function getBatchesAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Inventory.batches(params);
}
export async function createBatchAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Inventory.createBatch(payload);
}
export async function getStockMovementsAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Inventory.movements(params);
}
export async function createStockAdjustmentAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Inventory.createAdjustment(payload);
}

// Suppliers & Purchases
export async function getSuppliersAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Suppliers.list(params);
}
export async function getSupplierProfileAction(id: string, params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Suppliers.get(id, params);
}
export async function createSupplierAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Suppliers.create(payload);
}
export async function updateSupplierAction(id: string, payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Suppliers.update(id, payload);
}
export async function addSupplierPaymentAction(id: string, payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Suppliers.addPayment(id, payload);
}
export async function getPurchasesAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Purchases.list(params);
}
export async function getPurchaseAction(id: string) {
  return $SERVICE_REPOSITORY.Purchases.get(id);
}
export async function createPurchaseAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Purchases.create(payload);
}
export async function addPurchasePaymentAction(id: string, payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Purchases.addPayment(id, payload);
}
export async function cancelPurchaseAction(id: string, reason: string) {
  return $SERVICE_REPOSITORY.Purchases.cancel(id, reason);
}

// Sales & Returns
export async function getSalesAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Sales.list(params);
}
export async function getSaleAction(id: string) {
  return $SERVICE_REPOSITORY.Sales.get(id);
}
export async function createSaleAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Sales.create(payload);
}
export async function cancelSaleAction(id: string, reason: string) {
  return $SERVICE_REPOSITORY.Sales.cancel(id, reason);
}
export async function getPaymentSummaryAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Sales.paymentSummary(params);
}
export async function getReturnsAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Sales.listReturns(params);
}
export async function createReturnAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Sales.createReturn(payload);
}

// Tables, Orders & KDS
export async function getTablesAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Tables.list(params);
}
export async function createTableAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Tables.create(payload);
}
export async function updateTableAction(id: string, payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Tables.update(id, payload);
}
export async function deleteTableAction(id: string) {
  return $SERVICE_REPOSITORY.Tables.remove(id);
}
export async function getTableQrAction(id: string) {
  return $SERVICE_REPOSITORY.Tables.qr(id);
}
export async function regenerateTableQrAction(id: string) {
  return $SERVICE_REPOSITORY.Tables.regenerateQr(id);
}
export async function moveTableOrderAction(payload: { fromTableId: string; toTableId: string }) {
  return $SERVICE_REPOSITORY.Tables.moveOrder(payload);
}
export async function mergeTableOrdersAction(payload: { sourceTableId: string; targetTableId: string }) {
  return $SERVICE_REPOSITORY.Tables.mergeOrders(payload);
}
export async function getOrdersAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Orders.list(params);
}
export async function getKdsQueueAction() {
  return $SERVICE_REPOSITORY.Orders.kds();
}
export async function createOrderAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Orders.create(payload);
}
export async function updateOrderStatusAction(id: string, status: string, reason?: string) {
  return $SERVICE_REPOSITORY.Orders.updateStatus(id, status, reason);
}
export async function cancelOrderAction(id: string, reason: string) {
  return $SERVICE_REPOSITORY.Orders.cancel(id, reason);
}
export async function checkoutOrderAction(id: string, payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Orders.checkout(id, payload);
}

// Offers & Customers
export async function getOffersAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Offers.list(params);
}
export async function createOfferAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Offers.create(payload);
}
export async function updateOfferAction(id: string, payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Offers.update(id, payload);
}
export async function deleteOfferAction(id: string) {
  return $SERVICE_REPOSITORY.Offers.remove(id);
}
export async function getCustomersAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Customers.list(params);
}
export async function createCustomerAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Customers.create(payload);
}
export async function updateCustomerAction(id: string, payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Customers.update(id, payload);
}
export async function adjustCustomerLoyaltyAction(
  id: string,
  payload: { pointsChange: number; notes: string },
) {
  return $SERVICE_REPOSITORY.Customers.adjustLoyalty(id, payload);
}

// Expenses & Shifts
export async function getExpenseCategoriesAction() {
  return $SERVICE_REPOSITORY.Expenses.categories();
}
export async function getExpensesAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Expenses.list(params);
}
export async function createExpenseAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Expenses.create(payload);
}
export async function voidExpenseAction(id: string, reason: string) {
  return $SERVICE_REPOSITORY.Expenses.void(id, reason);
}
export async function getActiveShiftAction() {
  return $SERVICE_REPOSITORY.Shifts.active();
}
export async function getShiftsAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Shifts.list(params);
}
export async function openShiftAction(payload: { openingCashMinor: number; notes?: string }) {
  return $SERVICE_REPOSITORY.Shifts.open(payload);
}
export async function cashMovementAction(
  id: string,
  payload: { type: "deposit" | "withdrawal"; amountMinor: number; reason: string },
) {
  return $SERVICE_REPOSITORY.Shifts.cashMovement(id, payload);
}
export async function closeShiftAction(
  id: string,
  payload: { actualCashMinor: number; notes?: string },
) {
  return $SERVICE_REPOSITORY.Shifts.close(id, payload);
}

// Employees, Roles, Reports, Notifications, Audit, Settings
export async function getEmployeesAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Employees.list(params);
}
export async function createEmployeeAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Employees.create(payload);
}
export async function updateEmployeeAction(id: string, payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Employees.update(id, payload);
}
export async function getRolesAction() {
  return $SERVICE_REPOSITORY.Roles.list();
}
export async function getPermissionsCatalogAction() {
  return $SERVICE_REPOSITORY.Roles.permissions();
}
export async function createRoleAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Roles.create(payload);
}
export async function updateRoleAction(id: string, payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Roles.update(id, payload);
}
export async function deleteRoleAction(id: string) {
  return $SERVICE_REPOSITORY.Roles.remove(id);
}
export async function getReportAction(kind: string, params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Reports.get(kind, params);
}
export async function getNotificationsAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Notifications.list(params);
}
export async function markNotificationReadAction(id: string) {
  return $SERVICE_REPOSITORY.Notifications.markRead(id);
}
export async function markAllNotificationsReadAction() {
  return $SERVICE_REPOSITORY.Notifications.markAllRead();
}
export async function runAlertsAction() {
  return $SERVICE_REPOSITORY.Notifications.runAlerts();
}
export async function getAuditLogsAction(params?: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.AuditLogs.list(params);
}
export async function getSettingsAction() {
  return $SERVICE_REPOSITORY.Settings.get();
}
export async function updateSettingsAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.Settings.update(payload);
}

// Public Customer Website & QR Ordering
export async function getPublicMenuAction(qrToken?: string) {
  return $SERVICE_REPOSITORY.PublicMenu.getMenu(qrToken);
}
export async function placePublicOrderAction(payload: Record<string, unknown>) {
  return $SERVICE_REPOSITORY.PublicMenu.placeOrder(payload);
}
export async function trackPublicOrderAction(token: string) {
  return $SERVICE_REPOSITORY.PublicMenu.trackOrder(token);
}
export async function cancelPublicOrderAction(token: string, reason: string) {
  return $SERVICE_REPOSITORY.PublicMenu.cancelOrder(token, reason);
}
