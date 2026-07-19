import { useState } from "react";
import Form from "./Form";
import Pass from "./Pass";
import AuthButton from "./AuthButton";

import SpiderMan from "../../assets/spiderm-man.png";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
    gender: "",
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
    <section className="relative min-h-screen overflow-hidden bg-[#f7f5f0]">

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
            src={SpiderMan}
            alt="Spider-Man"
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
            NEW MEMBER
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
            JOIN CINEPAL
          </h1>

          <p className="mb-6 mt-2 text-sm text-[#77716a]">
            Create your profile and find your movie people.
          </p>

          <form
            onSubmit={handleSubmit}
            className="space-y-4"
          >

            {/* NAME */}
            <Form
              label="FULL NAME"
              type="text"
              name="name"
              placeholder="Your name"
              value={formData.name}
              onChange={handleChange}
            />

            {/* EMAIL */}
            <Form
              label="EMAIL"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
            />

            {/* AGE + GENDER */}
            <div className="grid grid-cols-2 gap-4">

              <Form
                label="AGE"
                type="number"
                name="age"
                placeholder="e.g. 24"
                value={formData.age}
                onChange={handleChange}
              />

              <div className="flex flex-col gap-2">

                <label
                  htmlFor="gender"
                  className="
                    text-[10px]
                    font-bold
                    tracking-[0.25em]
                    text-[#40382e]
                  "
                >
                  GENDER
                </label>

                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="
                    w-full
                    border
                    border-black/20
                    bg-white
                    px-4
                    py-3.5
                    text-sm
                    text-[#252019]
                    outline-none
                    transition
                    focus:border-[#9c3025]
                  "
                >
                  <option value="">
                    Select
                  </option>

                  <option value="male">
                    Male
                  </option>

                  <option value="female">
                    Female
                  </option>

                  <option value="other">
                    Other
                  </option>
                </select>

              </div>
            </div>

            {/* PASSWORD */}
            <Pass
              name="password"
              value={formData.password}
              onChange={handleChange}
            />

            {/* TERMS */}
            <label
              className="
                flex
                cursor-pointer
                items-start
                gap-3
                text-[10px]
                leading-5
                text-[#69645e]
              "
            >
              <input
                type="checkbox"
                required
                className="mt-1"
              />

              <span>
                I agree to the{" "}

                <span className="text-[#9c3025]">
                  Terms of Service
                </span>

                {" "}and{" "}

                <span className="text-[#9c3025]">
                  Privacy Policy
                </span>.
              </span>
            </label>

            <AuthButton>
              CREATE YOUR PROFILE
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
            Already a member?{" "}

            <button
              type="button"
              className="
                cursor-pointer
                text-[#9c3025]
                hover:underline
              "
            >
              Sign in
            </button>
          </p>

        </div>
      </div>
    </section>
  );
};

export default Register;