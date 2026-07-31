import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Select from "react-select";
import axios from "axios";
import { phoneCodes } from "../data/PhoneData";
import { countries } from "../data/countryData";
import { languages } from "../data/languageData";
import bg from "../assets/cinepal.jpg";

export default function RegionPreference() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    genres = [],
    movies = [],
    actors = [],
  } = location.state || {};

  const [country, setCountry] = useState(countries[0]);
  const [language, setLanguage] = useState(languages[0]);
  const [phoneCode, setPhoneCode] = useState(phoneCodes[0]);
  const [phoneNumber, setPhoneNumber] = useState("");

  useEffect(() => {
    const defaultLanguage = languages.find(
      (lang) => lang.value === country.language
    );

    if (defaultLanguage) {
      setLanguage(defaultLanguage);
    }
  }, [country]);

  const handleContinue = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/auth/save",
        {
          favouriteGenres: genres,
          favouriteMovies: movies.map((movie) => movie.id),
          favouriteActors: actors.map((actor) => actor.id),
          country: country.label,
          language: language.value,
          phoneNumber: `${phoneCode.value}${phoneNumber}`,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      navigate("/welcome");
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Failed to save preferences");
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

          <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-[#9c3025] to-[#c04d40] text-6xl shadow-xl">
            🌍
          </div>

          <h1 className="mt-8 text-center text-5xl font-bold text-[#171717]">
            Personalize Your Experience
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-center text-lg leading-8 text-[#6d675f]">
            Choose your region and preferred language to personalize
            recommendations, streaming availability and subtitles.
          </p>

          <div className="mt-10">
            <label className="mb-3 block text-lg font-semibold text-[#171717]">
              Mobile Number
            </label>

            <div className="flex gap-3">
              <div className="w-40">
                <Select
                  options={phoneCodes}
                  value={phoneCode}
                  onChange={setPhoneCode}
                  isSearchable
                />
              </div>

              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phoneNumber}
                onChange={(e) =>
                  setPhoneNumber(e.target.value.replace(/\D/g, ""))
                }
                placeholder="9876543210"
                className="flex-1 rounded-xl border border-gray-300 bg-white px-5 py-3 text-lg shadow-sm outline-none transition focus:border-[#9c3025] focus:ring-2 focus:ring-[#9c3025]/30"
              />
            </div>
          </div>

          <div className="mt-12">
            <label className="mb-3 block font-semibold text-[#171717]">
              Country / Region
            </label>

            <Select
              options={countries}
              value={country}
              onChange={setCountry}
              className="text-lg"
              isSearchable
            />
          </div>

          <div className="mt-8">
            <label className="mb-3 block font-semibold text-[#171717]">
              Preferred Language
            </label>

            <Select
              options={languages}
              value={language}
              onChange={setLanguage}
              className="text-lg"
              isSearchable
            />
          </div>

          <div className="mt-10 rounded-2xl bg-[#f8f5ef] p-6">
            <div className="space-y-4 text-[#4b4b4b]">
              <div className="flex items-center gap-3">
                ✅ Better movie recommendations
              </div>
              <div className="flex items-center gap-3">
                🌎 Local streaming availability
              </div>
              <div className="flex items-center gap-3">
                💬 Subtitle & language preferences
              </div>
            </div>
          </div>

          <button
            disabled={phoneNumber.length < 10}
            onClick={handleContinue}
            className={`mt-10 w-full rounded-2xl py-4 text-lg font-semibold text-white transition ${
              phoneNumber.length < 10
                ? "cursor-not-allowed bg-gray-400"
                : "bg-[#9c3025] hover:-translate-y-1 hover:bg-[#85261d]"
            }`}
          >
            Continue →
          </button>

        </div>
      </div>
    </section>
  );
}