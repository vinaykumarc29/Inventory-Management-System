import { Navigate, Route, Routes } from 'react-router-dom';
import { ComingSoon } from '../components/common/ComingSoon';
import { AdminPortal } from '../pages/admin/AdminPortal';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { RegistrationStatusPage } from '../pages/auth/RegistrationStatusPage';
import { SignInPage } from '../pages/auth/SignInPage';
import { LandingPage } from '../pages/public/LandingPage';
import { RetailerPortal } from '../pages/retailer/RetailerPortal';
import { GuestRoute, ProtectedRoute } from './ProtectedRoute';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />

      {/* Guest-only Auth */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<SignInPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Pending / Rejected / Suspended Retailers */}
      <Route element={<ProtectedRoute allowedRole="UNAPPROVED_RETAILER" />}>
        <Route
          path="/registration-status"
          element={<RegistrationStatusPage />}
        />
      </Route>

      {/* Admin Portal */}
      <Route element={<ProtectedRoute allowedRole="ADMIN" />}>
        <Route path="/admin" element={<AdminPortal />}>
          <Route
            index
            element={
              <ComingSoon
                icon="dashboard"
                title="Admin Dashboard"
                description="Platform-wide retailer counts, approval queue summaries, and recent registrations will appear here."
              />
            }
          />
          <Route
            path="retailers"
            element={
              <ComingSoon
                icon="store"
                title="All Retailers"
                description="Search, filter, inspect, suspend, and reactivate registered retail businesses from this view."
              />
            }
          />
          <Route
            path="approvals"
            element={
              <ComingSoon
                icon="pending_actions"
                title="Pending Approvals"
                description="Review incoming retailer applications and approve or reject them with a reason."
              />
            }
          />
          <Route
            path="settings"
            element={
              <ComingSoon
                icon="settings"
                title="Admin Profile & Settings"
                description="Update administrator account details and change your password."
              />
            }
          />
        </Route>
      </Route>

      {/* Approved Retailer Portal */}
      <Route element={<ProtectedRoute allowedRole="APPROVED_RETAILER" />}>
        <Route path="/retailer" element={<RetailerPortal />}>
          <Route
            index
            element={
              <ComingSoon
                icon="dashboard"
                title="Business Dashboard"
                description="Revenue, gross profit, inventory value, and sales trends will appear here once inventory and sales are live."
              />
            }
          />
          <Route
            path="inventory"
            element={
              <ComingSoon
                icon="inventory_2"
                title="Available Inventory"
                description="Manage products, categories, stock levels, restocks, adjustments, and bulk CSV imports."
              />
            }
          />
          <Route
            path="sales"
            element={
              <ComingSoon
                icon="point_of_sale"
                title="Register Sale"
                description="Create single or multi-item bills with automatic stock deduction and PDF invoice generation."
              />
            }
          />
          <Route
            path="transactions"
            element={
              <ComingSoon
                icon="receipt_long"
                title="Transaction History"
                description="Browse completed and cancelled sales, view invoices, and audit stock movement logs."
              />
            }
          />
          <Route
            path="settings"
            element={
              <ComingSoon
                icon="settings"
                title="Profile & Settings"
                description="Manage your business profile, invoice details, and account password."
              />
            }
          />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
