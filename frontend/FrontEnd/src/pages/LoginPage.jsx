import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Form from "../components/auth/Form";
import Pass from "../components/auth/Pass";
import AuthButton from "../components/auth/AuthButton";
import Batman from "../assets/pika.png";
import { loginUser } from "../services/authApi";
import bg from "../assets/cinepal.jpg";

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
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
      const data = await loginUser(formData);

      localStorage.setItem("token", data.token);

      setMessage("Login Successful!");
      setMessageType("success");

      setTimeout(() => {
        if (
          data.user.favouriteGenres?.length > 0 &&
          data.user.favouriteMovies?.length > 0 &&
          data.user.favouriteActors?.length > 0
        ) {
          navigate("/main");
        } else {
          navigate("/genres");
        }
      }, 1000);
    } catch (error) {
      setMessage(error.response?.data?.message || "Login Failed");
      setMessageType("error");
    }
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-black">
      {/* curtain background image */}
      <img
        src={bg}
        alt="cinema background"
        className="absolute inset-0 h-full w-full object-cover opacity-80"
      />

      {/* dark overlay */}
      <div className="absolute inset-0 bg-black/50" />

      {/* dot grid */}
      <div className="absolute inset-0 opacity-[0.10] [background-image:radial-gradient(#6b6258_0.8px,transparent_0.8px)] [background-size:5px_5px]" />

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.05),transparent_65%)]" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[620px] flex-col items-center justify-center px-8 py-12">
        <img
          src={Batman}
          alt="Batman"
          className="mb-2 h-[360px] w-[360px] object-contain [image-rendering:pixelated]"
        />

        <div className="w-full rounded-[32px] border border-white/10 bg-white/80 p-10 shadow-2xl backdrop-blur-md">
          {message && (
            <div
              className={`mb-6 rounded-lg p-3 text-center font-medium ${
                messageType === "success"
                  ? "bg-green-600 text-white"
                  : "bg-red-600 text-white"
              }`}
            >
              {message}
            </div>
          )}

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
            <span className="text-lg font-normal">G</span>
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