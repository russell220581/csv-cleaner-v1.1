import { useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { verifyEmail } from '@/features/auth/authSlice';
import Spinner from '@/components/shared/Spinner';

const EmailVerificationPage = () => {
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error, user } = useSelector((state) => state.auth);

  const token = searchParams.get('token');

  useEffect(() => {
    if (token) {
      // Pass the token and the navigate function to the thunk
      dispatch(verifyEmail({ token, navigate }));
    }
    // We only want this to run once when the token is available
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, dispatch]);

  let content;
  if (isLoading) {
    content = (
      <>
        <Spinner size="lg" />
        <p className="mt-4 text-lg">Verifying your email...</p>
      </>
    );
  } else if (error && !user) {
    content = (
      <>
        <h2 className="text-2xl font-bold text-error">Verification Failed</h2>
        <p className="mt-2">{error}</p>
        <p className="mt-4">Please try registering again or contact support.</p>
        <Link to="/register" className="btn btn-primary mt-6">
          Go to Registration
        </Link>
      </>
    );
  } else if (user) {
    // This state is now handled by the redirection inside the thunk,
    // but we can keep a message here for the brief period before redirect.
    content = (
      <>
        <h2 className="text-2xl font-bold text-success">Email Verified!</h2>
        <p className="mt-2">Your account has been successfully verified.</p>
        <p className="mt-4">Redirecting you to the dashboard...</p>
      </>
    );
  } else if (!token) {
    content = (
      <p className="text-lg text-error">
        No verification token found. Please check your email link.
      </p>
    );
  }

  return (
    <div className="flex justify-center items-center text-center">
      <div className="card w-full max-w-lg bg-base-200 shadow-xl">
        <div className="card-body items-center">{content}</div>
      </div>
    </div>
  );
};

export default EmailVerificationPage;
