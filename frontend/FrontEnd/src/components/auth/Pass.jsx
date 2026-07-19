import { useState } from "react";

const Pass = ({
  label = "PASSWORD",
  name = "password",
  value,
  onChange,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="flex flex-col gap-2">

      <label
        htmlFor={name}
        className="text-[11px] font-bold tracking-[0.18em] text-neutral-800"
      >
        {label}
      </label>

      <div className="relative">

        <input
          id={name}
          type={showPassword ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          placeholder="••••••••••"
          className="
            w-full
            border border-black/20
            bg-white/25
            px-4 py-3.5
            pr-12
            text-sm
            text-neutral-900
            outline-none
            backdrop-blur-sm
            transition
            placeholder:text-neutral-500
            focus:border-black/60
            focus:bg-white/45
          "
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="
            absolute
            right-4
            top-1/2
            -translate-y-1/2
            text-lg
            text-neutral-500
            hover:text-black
          "
        >
          {showPassword ? "◉" : "◎"}
        </button>

      </div>

    </div>
  );
};

export default Pass;