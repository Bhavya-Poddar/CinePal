import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Film, Mail, Sparkles } from "lucide-react";
import { loginUser } from "../services/authApi";
import bg from "../assets/cinepal.jpg";
import { setAuthSession } from "../utils/authStorage";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotMessage, setForgotMessage] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!form.identifier.trim() || !form.password) return setError("Enter your email or username and password.");
    setLoading(true);
    try {
      const data = await loginUser(form);
      setAuthSession(data.token, data.user, remember);
      navigate(data.user.onboardingCompleted === false ? "/onboarding" : (data.user.favouriteGenres?.length ? "/main" : "/genres"), { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "We couldn't sign you in. Please try again.");
    } finally { setLoading(false); }
  }

  return <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#09090d] px-4 py-10 sm:px-6">
    <img src={bg} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
    <div className="absolute inset-0 bg-gradient-to-b from-[#09090d]/60 via-[#09090d]/75 to-[#09090d]" />
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_35%,rgba(129,140,248,.16),transparent_48%)]" />
    <section className="relative grid w-full max-w-5xl overflow-hidden rounded-[30px] border border-white/[.09] bg-[#111117]/85 shadow-2xl shadow-black/60 backdrop-blur-xl md:grid-cols-[1fr_.86fr]">
      <aside className="relative hidden min-h-[640px] flex-col justify-between overflow-hidden p-11 md:flex">
        <div className="absolute inset-0 bg-[linear-gradient(145deg,rgba(91,78,155,.3),transparent_48%),linear-gradient(to_top,#0b0b10,transparent_70%)]" />
        <div className="relative"><Link to="/" className="inline-flex items-center gap-3 text-white"><span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-200/20 bg-violet-300/10 text-violet-100"><Film size={22}/></span><span className="text-xl font-extrabold tracking-tight">cine<span className="text-violet-300">pal</span></span></Link></div>
        <div className="relative max-w-sm"><p className="mb-5 inline-flex items-center gap-2 text-[11px] font-bold tracking-[.22em] text-violet-200"><Sparkles size={14}/> YOUR NEXT FAVORITE FILM AWAITS</p><h1 className="text-5xl font-semibold leading-[1.08] tracking-[-.055em] text-white">Stories feel better <span className="font-serif italic text-violet-200">together.</span></h1><p className="mt-5 max-w-xs text-sm leading-6 text-[#b4b1c1]">Find your people, trade recommendations, and make every watch count.</p></div>
        <p className="relative text-xs text-white/35">A home for the films that stay with you.</p>
      </aside>
      <div className="p-6 sm:p-10 md:px-11 md:py-14">
        <div className="mb-9 md:hidden"><Link to="/" className="inline-flex items-center gap-2 text-lg font-extrabold text-white"> <Film size={21} className="text-violet-200"/>cine<span className="-ml-2 text-violet-300">pal</span></Link></div>
        <div className="mb-8"><p className="text-[10px] font-bold tracking-[.24em] text-violet-200">MEMBER ACCESS</p><h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">Welcome back</h2><p className="mt-2 text-sm text-[#9998a8]">Pick up where your last great film left off.</p></div>
        {error && <div role="alert" className="mb-5 rounded-xl border border-rose-300/15 bg-rose-300/[.08] px-4 py-3 text-sm text-rose-200">{error}</div>}
        <form onSubmit={submit} className="space-y-5">
          <label className="block"><span className="mb-2 block text-xs font-semibold text-[#c6c4d0]">Email or username</span><div className="relative"><Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777687]"/><input autoComplete="username" required value={form.identifier} onChange={(event)=>setForm({...form,identifier:event.target.value})} placeholder="you@example.com or cinephile" className="cp-input pl-11"/></div></label>
          <label className="block"><span className="mb-2 block text-xs font-semibold text-[#c6c4d0]">Password</span><div className="relative"><input type={showPassword?"text":"password"} autoComplete="current-password" required value={form.password} onChange={(event)=>setForm({...form,password:event.target.value})} placeholder="Your password" className="cp-input pr-12"/><button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword?"Hide password":"Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-[#9998a8] hover:text-white">{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label>
          <div className="flex items-center justify-between gap-3"><label className="flex items-center gap-2 text-xs text-[#9998a8]"><input type="checkbox" checked={remember} onChange={(event)=>setRemember(event.target.checked)} className="accent-violet-300"/>Remember me</label><button type="button" onClick={()=>{setForgotOpen(!forgotOpen);setForgotMessage("Password reset is not configured yet. Please contact CinePal support to recover your account.");}} className="text-xs text-violet-200 transition hover:text-white">Forgot password?</button></div>
          {forgotOpen && <p role="status" className="rounded-xl border border-violet-300/10 bg-violet-300/[.06] px-3 py-2.5 text-xs leading-5 text-violet-100/80">{forgotMessage}</p>}
          <button disabled={loading} className="group flex w-full items-center justify-center gap-2 rounded-xl bg-violet-300 px-5 py-3.5 text-sm font-bold text-[#17121f] transition hover:-translate-y-0.5 hover:bg-violet-200 disabled:cursor-wait disabled:opacity-60">{loading?"Signing in…":"Enter CinePal"}<ArrowRight size={16} className="transition group-hover:translate-x-1"/></button>
        </form>
        <p className="mt-7 text-center text-sm text-[#9998a8]">New to CinePal? <Link to="/register" className="font-semibold text-violet-200 hover:text-white">Create your profile</Link></p>
      </div>
    </section>
  </main>;
}
