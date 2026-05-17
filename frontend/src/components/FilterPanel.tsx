type Filters = {
  city: string;
  employmentType: string;
  minSalary: string;
  skill: string;
  internshipOnly: boolean;
};

type Props = {
  value: Filters;
  onChange: (next: Filters) => void;
};

export const FilterPanel = ({ value, onChange }: Props) => (
  <div className="panel p-5">
    <h3 className="text-lg font-bold">Фильтры</h3>
    <div className="mt-4 space-y-4">
      <input
        className="input"
        placeholder="Город"
        value={value.city}
        onChange={(event) => onChange({ ...value, city: event.target.value })}
      />
      <select
        className="input"
        value={value.employmentType}
        onChange={(event) => onChange({ ...value, employmentType: event.target.value })}
      >
        <option value="">Тип занятости</option>
        <option value="FULL_TIME">Полная занятость</option>
        <option value="PART_TIME">Частичная занятость</option>
        <option value="HYBRID">Гибрид</option>
        <option value="REMOTE">Удаленно</option>
        <option value="INTERNSHIP">Стажировка</option>
      </select>
      <input
        className="input"
        placeholder="Минимальная зарплата"
        value={value.minSalary}
        onChange={(event) => onChange({ ...value, minSalary: event.target.value })}
      />
      <input
        className="input"
        placeholder="Навык"
        value={value.skill}
        onChange={(event) => onChange({ ...value, skill: event.target.value })}
      />
      <label className="flex items-center gap-3 rounded-2xl border border-pine/10 px-4 py-3 text-sm dark:border-white/10">
        <input
          type="checkbox"
          checked={value.internshipOnly}
          onChange={(event) => onChange({ ...value, internshipOnly: event.target.checked })}
        />
        Только стажировки
      </label>
    </div>
  </div>
);
