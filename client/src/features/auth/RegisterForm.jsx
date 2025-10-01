import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from './authSchemas';
import Spinner from '@/components/shared/Spinner';
import { useDispatch } from 'react-redux';
import { register } from './authSlice'; // Import the thunk
import { useAuth } from './useAuth'; // Import the hook
import { useNavigate } from 'react-router-dom';

const RegisterForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading } = useAuth(); // Get the loading state from Redux

  const {
    register: formRegister, // Rename to avoid conflict with the thunk
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (data) => {
    dispatch(register(data))
      .unwrap() // .unwrap() allows us to use .then() and .catch() on the thunk
      .then(() => {
        // On success, we can show a message or redirect
        navigate('/login?registration=success'); // Redirect to login with a success message
      })
      .catch((err) => {
        // The error toast is already handled in the slice, so we just log here
        console.error('Registration failed:', err);
      });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="form-control">
        <label className="label">
          <span className="label-text">Name</span>
        </label>
        <input
          type="text"
          placeholder="Your Name"
          className={`input input-bordered w-full ${
            errors.name ? 'input-error' : ''
          }`}
          {...formRegister('name')}
        />
        {errors.name && (
          <span className="text-error text-sm mt-1">{errors.name.message}</span>
        )}
      </div>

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
          {...formRegister('email')}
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
          {...formRegister('password')}
        />
        {errors.password && (
          <span className="text-error text-sm mt-1">
            {errors.password.message}
          </span>
        )}
      </div>

      <div className="form-control mt-6">
        <button type="submit" className="btn btn-primary" disabled={isLoading}>
          {isLoading ? <Spinner size="sm" /> : 'Create Account'}
        </button>
      </div>
    </form>
  );
};

export default RegisterForm;
