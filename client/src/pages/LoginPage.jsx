import { Link, useSearchParams } from 'react-router-dom';
import LoginForm from '@/features/auth/LoginForm';

const LoginPage = () => {
  const [searchParams] = useSearchParams();
  const registrationSuccess = searchParams.get('registration') === 'success';

  return (
    <div className="flex justify-center items-center">
      <div className="card w-full max-w-md bg-base-200 shadow-xl">
        <div className="card-body">
          <h2 className="card-title text-2xl justify-center">Welcome Back!</h2>

          {registrationSuccess && (
            <div role="alert" className="alert alert-success mt-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="stroke-current shrink-0 h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>
                Registration successful! Please check your email to verify your
                account.
              </span>
            </div>
          )}

          <LoginForm />
          <div className="text-center mt-4">
            <p className="text-sm">
              Don't have an account?{' '}
              <Link to="/register" className="link link-primary">
                Sign Up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
