const AuthButton = ({ children }) => {
  return (
    <button
      type="submit"
      className="
        group
        flex
        w-full
        items-center
        justify-center
        gap-4
        rounded-xl
        bg-[#7660c9]
        px-6
        py-4
        text-xs
        font-bold
        tracking-[0.22em]
        text-white
        transition-all
        duration-300
        hover:bg-[#8570d8]
      "
    >
      {children}

      <span className="transition-transform duration-300 group-hover:translate-x-2">
        →
      </span>
    </button>
  );
};

export default AuthButton;
