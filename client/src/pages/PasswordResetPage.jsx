import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useDispatch, useSelector } from 'react-redux';
import { resetPassword } from '@/features/auth/authSlice';
import { passwordResetSchema } from '@/features/auth/authSchemas';
import Spinner from '@/components/shared/Spinner';
import toast from 'react-hot-toast';

const PasswordResetPage = () => {
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading } = useSelector((state) => state.auth);

  const token = searchParams.get('token');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(passwordResetSchema),
  });

  const onSubmit = (data) => {
    if (!token) {
      toast.error('No reset token found.');
      return;
    }
    dispatch(resetPassword({ token, password: data.password }))
      .unwrap()
      .then(() => {
        toast.success('Password reset successfully! Redirecting to login...');
        setTimeout(() => navigate('/login'), 2000);
      });
  };

  if (!token) {
    return (
      <div className="text-center p-8 bg-base-200 rounded-lg">
        <h3 className="text-xl font-semibold text-error">Invalid Link</h3>
        <p className="mt-2 text-base-content/70">
          No password reset token was found in the URL. Please request a new
          link.
        </p>
        <Link to="/forgot-password" className="btn btn-primary mt-6">
          Request New Link
        </Link>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center">
      <div className="card w-full max-w-md bg-base-200 shadow-xl">
        <div className="card-body">
          <h2 className="card-title text-2xl justify-center">
            Reset Your Password
          </h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text">New Password</span>
              </label>
              <input
                type="password"
                placeholder="••••••••"
                className={`input input-bordered w-full ${
                  errors.password ? 'input-error' : ''
                }`}
                {...register('password')}
              />
              {errors.password && (
                <span className="text-error text-sm mt-1">
                  {errors.password.message}
                </span>
              )}
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Confirm New Password</span>
              </label>
              <input
                type="password"
                placeholder="••••••••"
                className={`input input-bordered w-full ${
                  errors.confirmPassword ? 'input-error' : ''
                }`}
                {...register('confirmPassword')}
              />
              {errors.confirmPassword && (
                <span className="text-error text-sm mt-1">
                  {errors.confirmPassword.message}
                </span>
              )}
            </div>

            <div className="form-control mt-6">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isLoading}
              >
                {isLoading ? <Spinner size="sm" /> : 'Reset Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PasswordResetPage;
