import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { getFiles } from './dashboardSlice';
import { useFileStatusSocket } from './useFileStatusSocket';
import FileUploader from './FileUploader';
import FileList from './FileList';
import UsageMeter from './UsageMeter';

const DashboardPage = () => {
  const dispatch = useDispatch();

  // Activate the WebSocket listener when the dashboard is mounted
  useFileStatusSocket();

  useEffect(() => {
    // Fetch the initial list of files when the component mounts
    dispatch(getFiles());
  }, [dispatch]);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Your Dashboard</h1>
      <UsageMeter />
      <FileUploader />
      <div>
        <h2 className="text-2xl font-bold mb-4">File History</h2>
        <FileList />
      </div>
    </div>
  );
};

export default DashboardPage;
