import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Form from "../components/auth/Form";
import Pass from "../components/auth/Pass";
import AuthButton from "../components/auth/AuthButton";
import Batman from "../assets/Batman.png";
import { loginUser } from "../services/authApi";

const Login = () => {
  const navigate = useNavigate();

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

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = await loginUser(formData);

      localStorage.setItem("token", data.token);

      navigate("/welcome");
    } catch (error) {
      alert(error.response?.data?.message || "Login Failed");
    }
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-[#f8f5ef]">

      <div className="absolute inset-0 opacity-[0.10] [background-image:radial-gradient(#6b6258_0.8px,transparent_0.8px)] [background-size:5px_5px]" />

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.9),transparent_65%)]" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[620px] flex-col items-center justify-center px-8 py-12">

        <img
          src={Batman}
          alt="Batman"
          className="mb-2 h-[360px] w-[360px] object-contain [image-rendering:pixelated]"
        />

        <div className="w-full rounded-[32px] border border-black/10 bg-white/80 p-10 shadow-2xl backdrop-blur-md">

          <p className="mb-3 text-center text-[11px] font-bold tracking-[0.4em] text-[#9c3025]">
            MEMBER ACCESS
          </p>

          <h1 className="text-center font-serif text-[48px] font-bold leading-none tracking-wide text-[#171717]">
            WELCOME BACK
          </h1>

          <p className="mt-4 mb-10 text-center text-base text-[#6d675f]">
            Find people who love the same movies you do.
          </p>

          <form onSubmit={handleSubmit} className="space-y-7">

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
                className="text-xs text-[#9c3025] transition hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            <AuthButton>
              ENTER THE CINEMA →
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
            <span className="text-lg font-normal">
              G
            </span>

            CONTINUE WITH GOOGLE
          </button>

          <p className="mt-8 text-center text-sm text-[#666]">
            New to CinePal?{" "}
            <Link
              to="/register"
              className="font-semibold text-[#9c3025] hover:underline"
            >
              Create your profile →
            </Link>
          </p>

        </div>

      </div>

    </section>
  );
};

export default Login;