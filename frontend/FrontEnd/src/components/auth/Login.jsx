import { useState } from "react";
import Form from "./Form";
import Pass from "./Pass";
import AuthButton from "./AuthButton";

import Batman from "../../assets/Batman.png";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log(formData);
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-[#faf9f6]">

      {/* DOT PATTERN */}
      <div
        className="
          pointer-events-none
          absolute
          inset-0
          opacity-[0.12]
          [background-image:radial-gradient(#6b6258_0.7px,transparent_0.7px)]
          [background-size:5px_5px]
        "
      />

      {/* MAIN CONTENT */}
      <div
        className="
          relative
          z-10
          mx-auto
          flex
          min-h-screen
          w-full
          max-w-[430px]
          flex-col
          px-8
          pb-12
          pt-28
        "
      >

        {/* IMAGE AREA */}
        <div
          className="
            flex
            h-[270px]
            w-full
            items-center
            justify-center
            overflow-hidden
          "
        >
          <img
            src={Batman}
            alt="Batman"
            className="
              block
              h-[250px]
              w-[250px]
              object-contain
              [image-rendering:pixelated]
            "
          />
        </div>

        {/* FORM AREA */}
        <div className="relative z-20 mt-3">

          <p
            className="
              mb-2
              text-[9px]
              font-bold
              tracking-[0.35em]
              text-[#a33a2b]
            "
          >
            MEMBER ACCESS
          </p>

          <h1
            className="
              font-serif
              text-[30px]
              font-bold
              tracking-[0.08em]
              text-[#171717]
            "
          >
            WELCOME BACK
          </h1>

          <p className="mb-7 mt-2 text-sm text-[#77716a]">
            Sign in to continue your CinePal journey.
          </p>

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            <Form
              label="EMAIL"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
            />

            <Pass
              name="password"
              value={formData.password}
              onChange={handleChange}
            />

            <div className="text-right">
              <button
                type="button"
                className="
                  cursor-pointer
                  text-[11px]
                  text-[#9c3025]
                  hover:underline
                "
              >
                Forgot password?
              </button>
            </div>

            <AuthButton>
              ENTER THE CINEMA
            </AuthButton>
          </form>

          {/* DIVIDER */}
          <div className="my-5 flex items-center gap-4">
            <div className="h-px flex-1 bg-black/15" />

            <span className="text-[9px] font-bold">
              OR
            </span>

            <div className="h-px flex-1 bg-black/15" />
          </div>

          {/* GOOGLE */}
          <button
            type="button"
            className="
              flex
              w-full
              cursor-pointer
              items-center
              justify-center
              gap-4
              border
              border-black/20
              bg-white
              px-5
              py-4
              text-[10px]
              font-bold
              tracking-[0.2em]
              text-black
              transition
              hover:bg-[#f4f1eb]
            "
          >
            <span className="text-base">
              G
            </span>

            CONTINUE WITH GOOGLE
          </button>

          <p className="mt-6 text-center text-xs text-[#69645e]">
            New here?{" "}

            <button
              type="button"
              className="
                cursor-pointer
                text-[#9c3025]
                hover:underline
              "
            >
              Create an account
            </button>
          </p>

        </div>
      </div>
    </section>
  );
};

export default Login;