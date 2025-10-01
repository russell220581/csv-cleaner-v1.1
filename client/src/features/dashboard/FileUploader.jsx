import { useForm, FormProvider } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { uploadFile } from './dashboardSlice';
import Spinner from '@/components/shared/Spinner';
import ColumnOpsBuilder from './builders/ColumnOpsBuilder';
import FilterBuilder from './builders/FilterBuilder';
import DataTypeBuilder from './builders/DataTypeBuilder';

const FileUploader = () => {
  const dispatch = useDispatch();
  const { isUploading } = useSelector((state) => state.dashboard);

  const methods = useForm({
    defaultValues: {
      removeDuplicates: false,
      handleMissing: 'none',
      renameRules: [],
      removeRules: [],
      filters: [],
      dataTypeConversions: [],
    },
  });
  const { register, handleSubmit, reset, watch } = methods;

  const watchHandleMissing = watch('handleMissing');
  const watchRemoveDuplicates = watch('removeDuplicates');

  const onSubmit = (data) => {
    // Construct the cleaningRules object from the form data
    const cleaningRules = {
      dataCleaning: {
        removeDuplicates: {
          enabled: data.removeDuplicates,
          columns:
            data.duplicateColumns
              ?.split(',')
              .map((c) => c.trim())
              .filter(Boolean) || [],
        },
        handleMissing: {
          method: data.handleMissing,
          columns:
            data.missingColumns
              ?.split(',')
              .map((c) => c.trim())
              .filter(Boolean) || [],
          fillValue: data.missingFillValue || '',
        },
      },
      textProcessing: {
        trimWhitespace:
          data.trimColumns
            ?.split(',')
            .map((c) => c.trim())
            .filter(Boolean) || [],
        changeCase: {
          column: data.caseChangeColumn,
          case: data.changeCase,
        },
      },
      dataTypeConversions: data.dataTypeConversions.filter((r) => r.column),
      filters: data.filters.filter((r) => r.column && r.value),
      columnOps: {
        remove: data.removeRules.map((r) => r.column).filter(Boolean),
        rename: data.renameRules.reduce((acc, rule) => {
          if (rule.oldName && rule.newName) acc[rule.oldName] = rule.newName;
          return acc;
        }, {}),
        reorder:
          data.reorderColumns
            ?.split(',')
            .map((c) => c.trim())
            .filter(Boolean) || [],
      },
    };

    const formData = new FormData();
    formData.append('file', data.file[0]);
    // THIS LINE IS CORRECT: We stringify the object before sending.
    formData.append('rules', JSON.stringify(cleaningRules));

    dispatch(uploadFile(formData)).then(() => {
      reset();
    });
  };

  return (
    <div className="card bg-base-200 shadow-xl mb-8">
      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="card-body">
            <h2 className="card-title text-2xl">Upload & Clean CSV File</h2>
            <div className="form-control mt-4">
              <label className="label">
                <span className="label-text font-bold">
                  Step 1: Select your CSV file
                </span>
              </label>
              <input
                type="file"
                className="file-input file-input-bordered file-input-primary w-full"
                accept=".csv"
                {...register('file', { required: 'A CSV file is required.' })}
              />
            </div>

            <div className="form-control mt-4">
              <label className="label">
                <span className="label-text font-bold">
                  Step 2: Choose your cleaning options
                </span>
              </label>
              <div className="join join-vertical w-full">
                <div className="collapse collapse-arrow join-item border border-base-300">
                  <input type="radio" name="rules-accordion" />
                  <div className="collapse-title text-lg font-medium">
                    Data Cleaning
                  </div>
                  <div className="collapse-content space-y-4">
                    <div className="form-control">
                      <label className="label cursor-pointer justify-start gap-4">
                        <input
                          type="checkbox"
                          className="checkbox checkbox-primary"
                          {...register('removeDuplicates')}
                        />
                        <span className="label-text">
                          Remove Duplicate Rows based on columns:
                        </span>
                      </label>
                      {watchRemoveDuplicates && (
                        <input
                          type="text"
                          placeholder="e.g., email,id"
                          className="input input-sm input-bordered w-full mt-2"
                          {...register('duplicateColumns')}
                        />
                      )}
                    </div>
                    <div className="form-control">
                      <label className="label">
                        <span className="label-text">
                          Handle Missing Values
                        </span>
                      </label>
                      <select
                        className="select select-bordered select-sm"
                        {...register('handleMissing')}
                      >
                        <option value="none">Do Nothing</option>
                        <option value="removeRow">Remove Entire Row</option>
                        <option value="fill">Fill with Value</option>
                      </select>
                      {watchHandleMissing !== 'none' && (
                        <input
                          type="text"
                          placeholder="Comma-separated columns to check"
                          className="input input-sm input-bordered w-full my-2"
                          {...register('missingColumns')}
                        />
                      )}
                      {watchHandleMissing === 'fill' && (
                        <input
                          type="text"
                          placeholder="Value to fill with (e.g., N/A)"
                          className="input input-sm input-bordered w-full"
                          {...register('missingFillValue')}
                        />
                      )}
                    </div>
                  </div>
                </div>

                <div className="collapse collapse-arrow join-item border border-base-300">
                  <input type="radio" name="rules-accordion" />
                  <div className="collapse-title text-lg font-medium">
                    Text Processing
                  </div>
                  <div className="collapse-content space-y-4">
                    <input
                      type="text"
                      placeholder="Comma-separated columns to trim whitespace"
                      className="input input-sm input-bordered w-full"
                      {...register('trimColumns')}
                    />
                    <div className="flex gap-2 items-center">
                      <input
                        type="text"
                        placeholder="Column for case change"
                        className="input input-sm input-bordered w-1/2"
                        {...register('caseChangeColumn')}
                      />
                      <select
                        className="select select-bordered select-sm w-1/2"
                        {...register('changeCase')}
                      >
                        <option value="none">Select Case</option>
                        <option value="uppercase">UPPERCASE</option>
                        <option value="lowercase">lowercase</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="collapse collapse-arrow join-item border border-base-300">
                  <input type="radio" name="rules-accordion" />
                  <div className="collapse-title text-lg font-medium">
                    Column Operations
                  </div>
                  <div className="collapse-content">
                    <ColumnOpsBuilder />
                  </div>
                </div>

                <div className="collapse collapse-arrow join-item border border-base-300">
                  <input type="radio" name="rules-accordion" />
                  <div className="collapse-title text-lg font-medium">
                    Data Type Conversions
                  </div>
                  <div className="collapse-content">
                    <DataTypeBuilder />
                  </div>
                </div>

                <div className="collapse collapse-arrow join-item border border-base-300">
                  <input type="radio" name="rules-accordion" />
                  <div className="collapse-title text-lg font-medium">
                    Filter Rows
                  </div>
                  <div className="collapse-content">
                    <FilterBuilder />
                  </div>
                </div>
              </div>
            </div>

            <div className="card-actions justify-end mt-6">
              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={isUploading}
              >
                {isUploading ? <Spinner /> : 'Upload & Clean File'}
              </button>
            </div>
          </div>
        </form>
      </FormProvider>
    </div>
  );
};

export default FileUploader;
