import { useFieldArray, useFormContext } from 'react-hook-form';
import { FaPlus, FaTrashAlt } from 'react-icons/fa';

const FilterBuilder = () => {
  const { control, register } = useFormContext();
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'filters',
  });

  return (
    <div>
      <div className="space-y-2">
        {fields.map((field, index) => (
          <div
            key={field.id}
            className="grid grid-cols-[1fr,1fr,1fr,auto] gap-2 items-center"
          >
            <input
              {...register(`filters.${index}.column`)}
              placeholder="Column Name"
              className="input input-sm input-bordered w-full"
            />
            <select
              {...register(`filters.${index}.operator`)}
              className="select select-sm select-bordered w-full"
            >
              <option value="eq">is equal to</option>
              <option value="neq">is not equal to</option>
              <option value="gt">is greater than</option>
              <option value="gte">is greater than or equal to</option>
              <option value="lt">is less than</option>
              <option value="lte">is less than or equal to</option>
              <option value="contains">contains</option>
              <option value="notContains">does not contain</option>
            </select>
            <input
              {...register(`filters.${index}.value`)}
              placeholder="Value"
              className="input input-sm input-bordered w-full"
            />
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
        onClick={() => append({ column: '', operator: 'eq', value: '' })}
      >
        <FaPlus /> Add Filter
      </button>
    </div>
  );
};

export default FilterBuilder;
