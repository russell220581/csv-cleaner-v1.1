import { Link } from 'react-router-dom';

const HomePage = () => {
  return (
    <div className="hero min-h-[70vh] bg-base-200 rounded-lg">
      <div className="hero-content text-center">
        <div className="max-w-md">
          <h1 className="text-5xl font-bold">Tidy Your Data in Seconds</h1>
          <p className="py-6">
            Stop wasting time on messy CSV files. Our powerful and intuitive
            tools help you clean, format, and transform your data effortlessly.
            Get started for free today.
          </p>
          <Link to="/register" className="btn btn-primary">
            Clean My CSV
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
