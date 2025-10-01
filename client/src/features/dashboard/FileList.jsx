import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  getDownloadUrl,
  getPreviewData,
  deleteFile,
  removeFileById,
} from './dashboardSlice';
import SkeletonLoader from '@/components/shared/SkeletonLoader';
import Spinner from '@/components/shared/Spinner';
import PreviewModal from './PreviewModal';
import { FaDownload, FaEye, FaTrashAlt } from 'react-icons/fa';

const FileListItem = ({ file }) => {
  const dispatch = useDispatch();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewData, setPreviewData] = useState(null);

  const getStatusBadge = (status) => {
    // ... (This function remains the same)
    switch (status) {
      case 'pending':
        return <div className="badge badge-info gap-2">Queued</div>;
      case 'processing':
        return <div className="badge badge-warning gap-2">Processing...</div>;
      case 'completed':
        return <div className="badge badge-success gap-2">Completed</div>;
      case 'failed':
        return <div className="badge badge-error gap-2">Failed</div>;
      default:
        return <div className="badge badge-ghost gap-2">Unknown</div>;
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const downloadUrl = await dispatch(getDownloadUrl(file._id)).unwrap();
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute(
        'download',
        `${file.originalName.replace('.csv', '')}-cleaned.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Failed to get download URL:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePreview = async () => {
    setIsPreviewing(true);
    try {
      const data = await dispatch(getPreviewData(file._id)).unwrap();
      setPreviewData(data);
      setIsModalOpen(true);
    } catch (error) {
      console.error('Failed to get preview data:', error);
    } finally {
      setIsPreviewing(false);
    }
  };

  const handleDelete = () => {
    const modal = document.getElementById(`delete_modal_${file._id}`);
    if (modal) modal.showModal();
  };

  const confirmDelete = async () => {
    setIsDeleting(true);
    dispatch(removeFileById(file._id));
    try {
      await dispatch(deleteFile(file._id)).unwrap();
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  return (
    <>
      <div className="card card-side bg-base-200 shadow-md mb-4">
        <div className="card-body flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div className="flex-grow">
            <h3 className="font-bold text-lg break-all">{file.originalName}</h3>
            <p className="text-sm text-base-content/70">
              Uploaded on: {new Date(file.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {getStatusBadge(file.status)}
            {file.status === 'completed' && (
              <>
                <button
                  className="btn btn-outline btn-sm btn-square"
                  onClick={handlePreview}
                  disabled={isPreviewing}
                >
                  {isPreviewing ? <Spinner size="sm" /> : <FaEye />}
                </button>
                <button
                  className="btn btn-primary btn-sm btn-square"
                  onClick={handleDownload}
                  disabled={isDownloading}
                >
                  {isDownloading ? <Spinner size="sm" /> : <FaDownload />}
                </button>
              </>
            )}
            <button
              className="btn btn-ghost btn-sm btn-square text-error/70 hover:text-error hover:bg-error/10"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? <Spinner size="sm" /> : <FaTrashAlt />}
            </button>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <PreviewModal
          data={previewData}
          onClose={() => setIsModalOpen(false)}
        />
      )}

      <dialog id={`delete_modal_${file._id}`} className="modal">
        <div className="modal-box">
          <h3 className="font-bold text-lg">Confirm Deletion</h3>
          <p className="py-4">
            Are you sure you want to delete the file "{file.originalName}"? This
            action cannot be undone.
          </p>
          <div className="modal-action">
            <form method="dialog">
              <button className="btn">Cancel</button>
            </form>
            <button
              className="btn btn-error"
              onClick={confirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? <Spinner size="sm" /> : 'Delete'}
            </button>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>
    </>
  );
};

const FileList = () => {
  // ... (keep the FileList component as is)
  const { files, isLoading } = useSelector((state) => state.dashboard);

  if (isLoading) {
    return <SkeletonLoader />;
  }

  if (files.length === 0) {
    return (
      <div className="text-center p-8 bg-base-200 rounded-lg">
        <h3 className="text-xl font-semibold">No files yet!</h3>
        <p className="mt-2 text-base-content/70">
          Upload your first CSV to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {files.map((file) => (
        <FileListItem key={file._id} file={file} />
      ))}
    </div>
  );
};

export default FileList;
