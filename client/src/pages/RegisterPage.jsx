import { Link } from 'react-router-dom';
import RegisterForm from '@/features/auth/RegisterForm';

const RegisterPage = () => {
  return (
    <div className="flex justify-center items-center">
      <div className="card w-full max-w-md bg-base-200 shadow-xl">
        <div className="card-body">
          <h2 className="card-title text-2xl justify-center">
            Create Your Account
          </h2>
          <RegisterForm />
          <div className="text-center mt-4">
            <p className="text-sm">
              Already have an account?{' '}
              <Link to="/login" className="link link-primary">
                Log In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
