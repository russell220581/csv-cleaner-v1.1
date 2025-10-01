import { useFieldArray, useFormContext } from 'react-hook-form';
import { FaPlus, FaTrashAlt } from 'react-icons/fa';

const ColumnOpsBuilder = () => {
  const { control, register } = useFormContext();

  const {
    fields: renameFields,
    append: appendRename,
    remove: removeRename,
  } = useFieldArray({
    control,
    name: 'renameRules',
  });
  const {
    fields: removeFields,
    append: appendRemove,
    remove: removeRemove,
  } = useFieldArray({
    control,
    name: 'removeRules',
  });

  return (
    <div className="space-y-4">
      {/* --- RENAME COLUMNS --- */}
      <div>
        <label className="label">
          <span className="label-text font-semibold">Rename Columns</span>
        </label>
        <div className="space-y-2">
          {renameFields.map((field, index) => (
            <div key={field.id} className="flex items-center gap-2">
              <input
                {...register(`renameRules.${index}.oldName`)}
                placeholder="Old Name"
                className="input input-sm input-bordered w-full"
              />
              <span className="text-lg">→</span>
              <input
                {...register(`renameRules.${index}.newName`)}
                placeholder="New Name"
                className="input input-sm input-bordered w-full"
              />
              <button
                type="button"
                className="btn btn-sm btn-ghost btn-circle"
                onClick={() => removeRename(index)}
              >
                <FaTrashAlt />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-sm btn-outline mt-2"
          onClick={() => appendRename({ oldName: '', newName: '' })}
        >
          <FaPlus /> Add Rename Rule
        </button>
      </div>

      {/* --- REMOVE COLUMNS --- */}
      <div>
        <label className="label">
          <span className="label-text font-semibold">Remove Columns</span>
        </label>
        <div className="space-y-2">
          {removeFields.map((field, index) => (
            <div key={field.id} className="flex items-center gap-2">
              <input
                {...register(`removeRules.${index}.column`)}
                placeholder="Column to remove"
                className="input input-sm input-bordered w-full"
              />
              <button
                type="button"
                className="btn btn-sm btn-ghost btn-circle"
                onClick={() => removeRemove(index)}
              >
                <FaTrashAlt />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-sm btn-outline mt-2"
          onClick={() => appendRemove({ column: '' })}
        >
          <FaPlus /> Add Column to Remove
        </button>
      </div>

      {/* --- REORDER COLUMNS --- */}
      <div>
        <label className="label">
          <span className="label-text font-semibold">Reorder Columns</span>
        </label>
        <input
          type="text"
          placeholder="Comma-separated columns in desired order"
          className="input input-sm input-bordered w-full"
          {...register('reorderColumns')}
        />
        <div className="label-text-alt mt-1">
          The final file will only contain columns listed here, in this order.
        </div>
      </div>
    </div>
  );
};

export default ColumnOpsBuilder;
