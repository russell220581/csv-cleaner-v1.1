import { createBrowserRouter } from 'react-router-dom';
import App from '@/App';
import Layout from '@/components/layout/Layout';
import ProtectedRoute from '@/components/shared/ProtectedRoute';
import HomePage from '@/pages/HomePage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import EmailVerificationPage from '@/pages/EmailVerificationPage';
import PasswordResetPage from '@/pages/PasswordResetPage';
import DashboardPage from '@/features/dashboard/DashboardPage';
import PricingPage from '@/features/payments/PricingPage';
import NotFoundPage from '@/pages/NotFoundPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />, // App component now handles global logic
    errorElement: <NotFoundPage />,
    children: [
      {
        element: <Layout />, // Layout provides Navbar/Footer
        children: [
          { index: true, element: <HomePage /> },
          { path: 'login', element: <LoginPage /> },
          { path: 'register', element: <RegisterPage /> },
          { path: 'pricing', element: <PricingPage /> },
          { path: 'verify-email', element: <EmailVerificationPage /> },
          { path: 'reset-password', element: <PasswordResetPage /> },
          {
            path: 'dashboard',
            element: (
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            ),
          },
        ],
      },
    ],
  },
]);

export default router;
