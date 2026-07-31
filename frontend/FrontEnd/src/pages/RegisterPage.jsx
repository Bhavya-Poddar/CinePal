import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Form from "../components/auth/Form";
import Pass from "../components/auth/Pass";
import AuthButton from "../components/auth/AuthButton";
import { registerUser } from "../services/authApi";
import SpiderMan from "../assets/spider.png";
import bg from "../assets/cinepal.jpg";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
    gender: "",
    password: "",
  });
const [message, setMessage] = useState("");
const [messageType, setMessageType] = useState("");
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

 const handleSubmit = async (e) => {
  e.preventDefault();

try {
  const data = await registerUser(formData);

  localStorage.setItem("token", data.token);

  setMessage("Registration Successful!");
  setMessageType("success");

  setTimeout(() => {
    navigate("/genres");
  }, 1500);

} catch (error) {
  setMessage(error.response?.data?.message || "Registration Failed");
  setMessageType("error");
}
}
  return (
    <section className="relative min-h-screen overflow-hidden bg-black">
   
   {message && (
  <div
    className={`mb-4 rounded-lg p-3 text-center font-medium ${
      messageType === "success"
        ? "bg-green-600 text-white"
        : "bg-red-600 text-white"
    }`}
  >
    {message}
  </div>
)}
   
      {/* curtain background image */}
      <img
        src={bg}
        alt="cinema background"
        className="absolute inset-0 h-full w-full object-cover opacity-80"
      />

      {/* dark overlay so form stays readable */}
      <div className="absolute inset-0 bg-black/50" />

      {/* dot grid */}
      <div className="absolute inset-0 opacity-[0.10] [background-image:radial-gradient(#6b6258_0.8px,transparent_0.8px)] [background-size:5px_5px]" />

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.05),transparent_65%)]" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[620px] flex-col items-center justify-center px-8 py-12">

        <img
          src={SpiderMan}
          alt="Spider-Man"
          className="mb-2 h-[360px] w-[360px] object-contain [image-rendering:pixelated]"
        />

        <div className="w-full rounded-[32px] border border-white/10 bg-white/80 p-10 shadow-2xl backdrop-blur-md">

          <p className="mb-3 text-center text-[11px] font-bold tracking-[0.4em] text-[#9c3025]">
            NEW MEMBER
          </p>

          <h1 className="text-center font-serif text-[48px] font-bold leading-none tracking-wide text-[#171717]">
            JOIN CINEPAL
          </h1>

          <p className="mt-4 mb-10 text-center text-base text-[#6d675f]">
            Meet people who share your movie taste.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">

            <Form
              label="FULL NAME"
              type="text"
              name="name"
              placeholder="Bruce Wayne"
              value={formData.name}
              onChange={handleChange}
            />

            <Form
              label="EMAIL"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
            />

            <div className="grid grid-cols-2 gap-5">

              <Form
                label="AGE"
                type="number"
                name="age"
                placeholder="21"
                value={formData.age}
                onChange={handleChange}
              />

              <div className="flex flex-col gap-2">

                <label
                  htmlFor="gender"
                  className="text-[11px] font-bold tracking-[0.25em] text-[#40382e]"
                >
                  GENDER
                </label>

                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="rounded-xl border border-black/15 bg-white px-5 py-4 text-base outline-none transition focus:border-[#9c3025]"
                >
                  <option value="">Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>

              </div>

            </div>

            <Pass
              name="password"
              value={formData.password}
              onChange={handleChange}
            />

            <label className="flex cursor-pointer items-start gap-3 text-xs leading-6 text-[#666]">

              <input
                type="checkbox"
                required
                className="mt-1 accent-[#9c3025]"
              />

              <span>
                I agree to the{" "}
                <span className="font-semibold text-[#9c3025]">
                  Terms of Service
                </span>{" "}
                and{" "}
                <span className="font-semibold text-[#9c3025]">
                  Privacy Policy
                </span>.
              </span>

            </label>

            <AuthButton>
              CREATE YOUR PROFILE →
            </AuthButton>

          </form>

          <div className="my-8 flex items-center gap-5">
            <div className="h-px flex-1 bg-black/15"></div>
            <span className="text-xs font-bold tracking-[0.3em] text-[#777]">
              OR
            </span>
            <div className="h-px flex-1 bg-black/15"></div>
          </div>

          <button
            type="button"
            className="flex w-full items-center justify-center gap-4 rounded-xl border border-black/15 bg-white py-5 text-sm font-bold tracking-[0.22em] transition duration-300 hover:-translate-y-1 hover:bg-[#f4f1eb] hover:shadow-xl"
          >
            <span className="text-lg">G</span>
            CONTINUE WITH GOOGLE
          </button>

          <p className="mt-8 text-center text-sm text-[#666]">
            Already a member?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#9c3025] hover:underline"
            >
              Sign in →
            </Link>
          </p>

        </div>

      </div>

    </section>
  );
};

export default Register;
