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
        className="text-[11px] font-bold tracking-[0.18em] text-[#c8c6d2]"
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
          rounded-xl border border-white/10
          bg-black/25
          px-4 py-3.5
          text-sm text-white
          outline-none
          backdrop-blur-sm
          transition
          placeholder:text-[#777687]
          focus:border-violet-300/60
          focus:bg-white/[.06]
        "
      />
    </div>
  );
};

export default Form;
