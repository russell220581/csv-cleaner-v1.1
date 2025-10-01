import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from './authSchemas';
import Spinner from '@/components/shared/Spinner';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useAuth } from './useAuth';
import { login } from './authSlice';

const LoginForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading } = useAuth(); // Get loading state

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data) => {
    dispatch(login(data))
      .unwrap()
      .then(() => {
        navigate('/dashboard'); // Redirect to dashboard on successful login
      })
      .catch((err) => {
        console.error('Login failed:', err);
      });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="form-control">
        <label className="label">
          <span className="label-text">Email</span>
        </label>
        <input
          type="email"
          placeholder="your.email@example.com"
          className={`input input-bordered w-full ${
            errors.email ? 'input-error' : ''
          }`}
          {...register('email')}
        />
        {errors.email && (
          <span className="text-error text-sm mt-1">
            {errors.email.message}
          </span>
        )}
      </div>

      <div className="form-control">
        <label className="label">
          <span className="label-text">Password</span>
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

      <div className="text-right">
        <Link to="/forgot-password" className="text-sm link link-hover">
          Forgot password?
        </Link>
      </div>

      <div className="form-control mt-6">
        <button type="submit" className="btn btn-primary" disabled={isLoading}>
          {isLoading ? <Spinner size="sm" /> : 'Log In'}
        </button>
      </div>
    </form>
  );
};

export default LoginForm;
