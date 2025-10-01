import { useEffect, useRef } from 'react';

const PreviewModal = ({ data, onClose }) => {
  const modalRef = useRef();

  useEffect(() => {
    // DaisyUI's way of showing a modal programmatically
    modalRef.current?.showModal();
  }, []);

  if (!data || data.length === 0) {
    return null;
  }

  const headers = Object.keys(data[0]);

  return (
    <dialog ref={modalRef} id="preview_modal" className="modal">
      <div className="modal-box w-11/12 max-w-5xl">
        <h3 className="font-bold text-lg">
          Cleaned Data Preview (First 50 Rows)
        </h3>

        <div className="overflow-x-auto my-4 max-h-[60vh]">
          <table className="table table-zebra table-pin-rows table-sm">
            <thead>
              <tr>
                {headers.map((header) => (
                  <th key={header}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {headers.map((header) => (
                    <td key={`${rowIndex}-${header}`}>{String(row[header])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="modal-action">
          <form method="dialog">
            <button className="btn" onClick={onClose}>
              Close
            </button>
          </form>
        </div>
      </div>
      {/* Optional: Close modal when clicking outside */}
      <form method="dialog" className="modal-backdrop">
        <button onClick={onClose}>close</button>
      </form>
    </dialog>
  );
};

export default PreviewModal;
