import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import bg from "../assets/cinepal.jpg";
import { getAuthItem } from "../utils/authStorage";

const INDIA_PHONE_CODE = "+91";

const INDIA_LANGUAGES = [
  { label: "Hindi", value: "hi" },
  { label: "English", value: "en" },
  { label: "Tamil", value: "ta" },
  { label: "Telugu", value: "te" },
  { label: "Kannada", value: "kn" },
  { label: "Malayalam", value: "ml" },
  { label: "Bengali", value: "bn" },
  { label: "Marathi", value: "mr" },
  { label: "Gujarati", value: "gu" },
  { label: "Punjabi", value: "pa" },
];

// Generate a random 6-digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

export default function RegionPreference() {
  const navigate = useNavigate();
  const location = useLocation();

  const { genres = [], movies = [], actors = [] } = location.state || {};

  const [language, setLanguage] = useState(INDIA_LANGUAGES[0]);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [phoneError, setPhoneError] = useState("");

  // OTP states
  const [otpStep, setOtpStep] = useState(false);       // show OTP input
  const [generatedOtp, setGeneratedOtp] = useState(""); // the real OTP
  const [enteredOtp, setEnteredOtp] = useState("");     // what user types
  const [otpError, setOtpError] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);

  const handlePhoneChange = (e) => {
    const val = e.target.value.replace(/\D/g, "");
    if (val.length > 10) return;
    setPhoneNumber(val);
    if (val.length > 0 && val.length < 10) {
      setPhoneError("Phone number must be exactly 10 digits.");
    } else {
      setPhoneError("");
    }
  };

  // Start countdown timer for resend
  const startResendTimer = () => {
    setResendTimer(30);
    const interval = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Send OTP
  const handleSendOtp = () => {
    if (phoneNumber.length !== 10) {
      setPhoneError("Phone number must be exactly 10 digits.");
      return;
    }

    const otp = generateOTP();
    setGeneratedOtp(otp);
    setOtpStep(true);
    setOtpSent(true);
    setEnteredOtp("");
    setOtpError("");
    startResendTimer();

    // In production replace this with a real SMS API call
    console.log(`OTP for ${INDIA_PHONE_CODE}${phoneNumber}: ${otp}`);
  };

  // Verify OTP
  const handleVerifyOtp = () => {
    if (enteredOtp.length !== 6) {
      setOtpError("Please enter the 6-digit OTP.");
      return;
    }
    if (enteredOtp !== generatedOtp) {
      setOtpError("Incorrect OTP. Please try again.");
      return;
    }
    setOtpError("");
    setVerified(true);
  };

  // Final submit
  const handleContinue = async () => {
    if (!verified) return;

    setLoading(true);
    try {
      const token = getAuthItem("token");

      await axios.post(
        "http://localhost:5000/api/auth/save",
        {
          favouriteGenres: genres,
          favouriteMovies: movies.map((m) => m.id),
          favouriteActors: actors.map((a) => a.id),
          country: "India",
          language: language.value,
          phoneNumber: `${INDIA_PHONE_CODE}${phoneNumber}`,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      navigate("/welcome");
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Failed to save preferences");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative min-h-screen overflow-hidden bg-black">

      <img
        src={bg}
        alt="cinema background"
        className="absolute inset-0 h-full w-full object-cover opacity-80"
      />
      <div className="absolute inset-0 bg-black/50" />
      <div className="fixed inset-0 opacity-[0.07] pointer-events-none [background-image:radial-gradient(#6b6258_0.8px,transparent_0.8px)] [background-size:5px_5px]" />
      <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-[#9c3025]/20 blur-3xl" />
      <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-[#9c3025]/10 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen max-w-7xl items-center justify-center px-6 py-10">
        <div className="w-full max-w-2xl rounded-[36px] border border-white/10 bg-white/80 p-10 shadow-2xl backdrop-blur-xl">

          {/* Globe */}
          <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-[#9c3025] to-[#c04d40] text-6xl shadow-xl">
            🌍
          </div>

          <h1 className="mt-8 text-center text-5xl font-bold text-[#171717]">
            Personalize Your Experience
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-center text-lg leading-8 text-[#6d675f]">
            Verify your number and choose your preferred language.
          </p>

          {/* Country badge */}
          <div className="mt-10">
            <label className="mb-3 block font-semibold text-[#171717]">
              Country / Region
            </label>
            <div className="flex items-center gap-3 rounded-xl border border-black/15 bg-[#f8f5ef] px-5 py-4">
              <span className="text-2xl">🇮🇳</span>
              <span className="font-semibold text-[#171717]">India</span>
              <span className="ml-auto text-sm text-[#9c9187]">+91</span>
            </div>
          </div>

          {/* Phone Number */}
          <div className="mt-8">
            <label className="mb-3 block text-lg font-semibold text-[#171717]">
              Mobile Number
            </label>

            <div className="flex gap-3">
              <div className="flex items-center justify-center rounded-xl border border-black/15 bg-[#f8f5ef] px-4 font-bold text-[#171717]">
                +91
              </div>

              <div className="flex-1">
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phoneNumber}
                  onChange={handlePhoneChange}
                  disabled={otpSent}
                  placeholder="9876543210"
                  className={`w-full rounded-xl border px-5 py-3 text-lg shadow-sm outline-none transition disabled:bg-gray-100 disabled:text-gray-400 ${
                    phoneError
                      ? "border-red-400 focus:ring-2 focus:ring-red-300"
                      : verified
                      ? "border-green-400"
                      : "border-gray-300 focus:border-[#9c3025] focus:ring-2 focus:ring-[#9c3025]/30"
                  } bg-white`}
                />
                <div className="mt-1 flex items-center justify-between px-1">
                  {phoneError ? (
                    <p className="text-xs font-medium text-red-500">{phoneError}</p>
                  ) : verified ? (
                    <p className="text-xs font-medium text-green-500">✓ Number verified</p>
                  ) : (
                    <p className="text-xs text-[#9c9187]">10 digit mobile number</p>
                  )}
                  <p className="text-xs text-[#9c9187]">{phoneNumber.length}/10</p>
                </div>
              </div>
            </div>

            {/* Send OTP button */}
            {!otpSent && (
              <button
                disabled={phoneNumber.length !== 10 || !!phoneError}
                onClick={handleSendOtp}
                className={`mt-4 w-full rounded-xl py-3 text-sm font-bold transition ${
                  phoneNumber.length === 10 && !phoneError
                    ? "bg-[#9c3025] text-white hover:bg-[#84281e]"
                    : "cursor-not-allowed bg-gray-300 text-gray-500"
                }`}
              >
                Send OTP →
              </button>
            )}
          </div>

          {/* OTP Input */}
          {otpStep && !verified && (
            <div className="mt-8 rounded-2xl border border-[#9c3025]/20 bg-[#fff8f4] p-6">
              <p className="mb-1 text-sm font-semibold text-[#171717]">
                Enter OTP
              </p>
              <p className="mb-4 text-xs text-[#9c9187]">
                A 6-digit OTP has been sent to +91 {phoneNumber}
              </p>

              {/* Dev helper — remove in production */}
              <div className="mb-4 rounded-xl border border-dashed border-orange-300 bg-orange-50 px-4 py-3 text-center">
                <p className="text-xs font-bold text-orange-500">
                  DEV MODE — Your OTP is:{" "}
                  <span className="text-lg tracking-widest text-orange-700">
                    {generatedOtp}
                  </span>
                </p>
                <p className="mt-1 text-[10px] text-orange-400">
                  Remove this block when integrating real SMS
                </p>
              </div>

              <div className="flex gap-3">
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={6}
                  value={enteredOtp}
                  onChange={(e) => {
                    setEnteredOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                    setOtpError("");
                  }}
                  placeholder="• • • • • •"
                  className={`flex-1 rounded-xl border px-5 py-3 text-center text-xl font-bold tracking-[0.4em] outline-none transition ${
                    otpError ? "border-red-400" : "border-gray-300 focus:border-[#9c3025]"
                  } bg-white`}
                />
                <button
                  onClick={handleVerifyOtp}
                  className="rounded-xl bg-[#9c3025] px-6 py-3 text-sm font-bold text-white hover:bg-[#84281e]"
                >
                  Verify
                </button>
              </div>

              {otpError && (
                <p className="mt-2 text-xs font-medium text-red-500">{otpError}</p>
              )}

              {/* Resend */}
              <div className="mt-4 text-center">
                {resendTimer > 0 ? (
                  <p className="text-xs text-[#9c9187]">
                    Resend OTP in{" "}
                    <span className="font-bold text-[#9c3025]">{resendTimer}s</span>
                  </p>
                ) : (
                  <button
                    onClick={handleSendOtp}
                    className="text-xs font-semibold text-[#9c3025] hover:underline"
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              {/* Change number */}
              <div className="mt-2 text-center">
                <button
                  onClick={() => {
                    setOtpStep(false);
                    setOtpSent(false);
                    setEnteredOtp("");
                    setOtpError("");
                    setGeneratedOtp("");
                    setResendTimer(0);
                  }}
                  className="text-xs text-[#9c9187] hover:text-[#9c3025] hover:underline"
                >
                  Change number
                </button>
              </div>
            </div>
          )}

          {/* Verified success banner */}
          {verified && (
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 px-5 py-4">
              <span className="text-2xl">✅</span>
              <div>
                <p className="text-sm font-bold text-green-700">Number Verified!</p>
                <p className="text-xs text-green-500">+91 {phoneNumber} is confirmed</p>
              </div>
            </div>
          )}

          {/* Language */}
          <div className="mt-8">
            <label className="mb-3 block font-semibold text-[#171717]">
              Preferred Language
            </label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {INDIA_LANGUAGES.map((lang) => (
                <button
                  key={lang.value}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded-xl border py-3 text-sm font-semibold transition ${
                    language.value === lang.value
                      ? "border-[#9c3025] bg-[#9c3025] text-white"
                      : "border-black/10 bg-white text-[#171717] hover:border-[#9c3025]/40"
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          {/* Benefits */}
          <div className="mt-10 rounded-2xl bg-[#f8f5ef] p-6">
            <div className="space-y-4 text-[#4b4b4b]">
              <div className="flex items-center gap-3">✅ Better movie recommendations</div>
              <div className="flex items-center gap-3">🌎 Local streaming availability</div>
              <div className="flex items-center gap-3">💬 Subtitle & language preferences</div>
            </div>
          </div>

          {/* Continue */}
          <button
            disabled={!verified || loading}
            onClick={handleContinue}
            className={`mt-10 w-full rounded-2xl py-4 text-lg font-semibold text-white transition ${
              verified && !loading
                ? "bg-[#9c3025] hover:-translate-y-1 hover:bg-[#85261d] hover:shadow-xl"
                : "cursor-not-allowed bg-gray-400"
            }`}
          >
            {loading ? "Saving..." : "Continue →"}
          </button>

        </div>
      </div>
    </section>
  );
}
