import { FaCheckCircle } from 'react-icons/fa';

const PricingPage = () => {
  const handleUpgrade = () => {
    // TODO: Dispatch a Redux thunk to create a Stripe checkout session
    console.log('Initiating upgrade process...');
    toast.success('Redirecting to secure checkout...');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold text-center mb-4">Choose Your Plan</h1>
      <p className="text-center text-lg text-base-content/70 mb-12">
        Start for free, and upgrade when you need more power.
      </p>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Free Plan Card */}
        <div className="card bg-base-200 shadow-xl border-2 border-transparent">
          <div className="card-body">
            <h2 className="card-title text-2xl">Free</h2>
            <p className="text-4xl font-bold my-4">
              $0{' '}
              <span className="text-xl font-normal text-base-content/70">
                /month
              </span>
            </p>
            <ul className="space-y-3 mb-6">
              <li className="flex items-center gap-2">
                <FaCheckCircle className="text-info" /> 10 Jobs per month
              </li>
              <li className="flex items-center gap-2">
                <FaCheckCircle className="text-info" /> 5MB file size limit
              </li>
              <li className="flex items-center gap-2">
                <FaCheckCircle className="text-info" /> 500 row output limit
              </li>
              <li className="flex items-center gap-2">
                <FaCheckCircle className="text-info" /> 5 core cleaning features
              </li>
            </ul>
            <div className="card-actions">
              <button className="btn btn-outline w-full" disabled>
                Your Current Plan
              </button>
            </div>
          </div>
        </div>

        {/* Paid Plan Card */}
        <div className="card bg-base-200 shadow-xl border-2 border-primary">
          <div className="card-body">
            <h2 className="card-title text-2xl">Pro</h2>
            <p className="text-4xl font-bold my-4">
              $15{' '}
              <span className="text-xl font-normal text-base-content/70">
                /month
              </span>
            </p>
            <ul className="space-y-3 mb-6">
              <li className="flex items-center gap-2">
                <FaCheckCircle className="text-primary" /> Unlimited Jobs
              </li>
              <li className="flex items-center gap-2">
                <FaCheckCircle className="text-primary" /> 100MB file size limit
              </li>
              <li className="flex items-center gap-2">
                <FaCheckCircle className="text-primary" /> Unlimited row output
              </li>
              <li className="flex items-center gap-2">
                <FaCheckCircle className="text-primary" /> All cleaning features
              </li>
              <li className="flex items-center gap-2">
                <FaCheckCircle className="text-primary" /> Priority support
              </li>
            </ul>
            <div className="card-actions">
              <button
                className="btn btn-primary w-full"
                onClick={handleUpgrade}
              >
                Upgrade to Pro
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingPage;
