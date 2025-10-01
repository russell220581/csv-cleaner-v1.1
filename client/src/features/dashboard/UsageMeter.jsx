import { Link } from 'react-router-dom';
import { useAuth } from '@/features/auth/useAuth';

const FREE_PLAN_JOB_LIMIT = 10;

const UsageMeter = () => {
  const { user } = useAuth();

  if (!user || user.plan !== 'free') {
    // Don't show the meter for paid users or if user data isn't loaded
    return null;
  }

  const jobsUsed = user.monthlyJobCount || 0;
  const jobsLeft = FREE_PLAN_JOB_LIMIT - jobsUsed;
  const percentageUsed = (jobsUsed / FREE_PLAN_JOB_LIMIT) * 100;

  return (
    <div className="card bg-base-200 shadow-xl mb-8">
      <div className="card-body">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h3 className="card-title">Your Monthly Usage</h3>
            <p className="text-base-content/70 mt-1">
              You've used <span className="font-bold">{jobsUsed}</span> of your{' '}
              <span className="font-bold">{FREE_PLAN_JOB_LIMIT}</span> free jobs
              this month.
            </p>
          </div>
          <div className="w-full sm:w-1/2 lg:w-1/3">
            <progress
              className="progress progress-primary w-full"
              value={percentageUsed}
              max="100"
            ></progress>
            <p className="text-sm text-right mt-1">{jobsLeft} jobs remaining</p>
          </div>
          {jobsLeft <= 3 && ( // Show a stronger CTA when they are running low
            <Link to="/pricing" className="btn btn-primary">
              Upgrade to Pro
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default UsageMeter;
