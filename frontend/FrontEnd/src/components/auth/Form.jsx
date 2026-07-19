const Form = ({
  label,
  type = "text",
  name,
  placeholder,
  value,
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={name}
        className="text-[11px] font-bold tracking-[0.18em] text-neutral-800"
      >
        {label}
      </label>

      <input
        id={name}
        type={type}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="
          w-full
          border border-black/20
          bg-white/25
          px-4 py-3.5
          text-sm text-neutral-900
          outline-none
          backdrop-blur-sm
          transition
          placeholder:text-neutral-500
          focus:border-black/60
          focus:bg-white/45
        "
      />
    </div>
  );
};

export default Form;