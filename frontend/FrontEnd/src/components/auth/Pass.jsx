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
        className="text-[11px] font-bold tracking-[0.18em] text-[#c8c6d2]"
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
            rounded-xl border border-white/10
            bg-black/25
            px-4 py-3.5
            pr-12
            text-sm
            text-white
            outline-none
            backdrop-blur-sm
            transition
            placeholder:text-[#777687]
            focus:border-violet-300/60
            focus:bg-white/[.06]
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
            text-[#9998a8]
            hover:text-white
          "
        >
          {showPassword ? "◉" : "◎"}
        </button>

      </div>

    </div>
  );
};

export default Pass;
