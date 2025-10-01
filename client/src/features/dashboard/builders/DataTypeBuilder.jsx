import { useFieldArray, useFormContext } from 'react-hook-form';
import { FaPlus, FaTrashAlt } from 'react-icons/fa';

const DataTypeBuilder = () => {
  const { control, register } = useFormContext();
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'dataTypeConversions',
  });

  return (
    <div>
      <div className="space-y-2">
        {fields.map((field, index) => (
          <div key={field.id} className="flex items-center gap-2">
            <input
              {...register(`dataTypeConversions.${index}.column`)}
              placeholder="Column Name"
              className="input input-sm input-bordered w-full"
            />
            <select
              {...register(`dataTypeConversions.${index}.type`)}
              className="select select-sm select-bordered w-full"
            >
              <option value="string">Text (String)</option>
              <option value="number">Number</option>
              <option value="date">Date (ISO Format)</option>
            </select>
            <button
              type="button"
              className="btn btn-sm btn-ghost btn-circle"
              onClick={() => remove(index)}
            >
              <FaTrashAlt />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="btn btn-sm btn-outline mt-2"
        onClick={() => append({ column: '', type: 'string' })}
      >
        <FaPlus /> Add Conversion Rule
      </button>
    </div>
  );
};

export default DataTypeBuilder;
