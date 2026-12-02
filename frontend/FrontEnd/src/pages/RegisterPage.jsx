import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Film, Sparkles } from "lucide-react";
import { registerUser, checkUsername, uploadAvatar } from "../services/authApi";
import AvatarPicker from "../components/auth/AvatarPicker";
import { validateAvatar } from "../utils/avatarOptions";
import bg from "../assets/cinepal.jpg";

const passwordScore = (value) => [value.length >= 8, /[A-Z]/.test(value), /[a-z]/.test(value), /\d/.test(value), /[^A-Za-z0-9]/.test(value)].filter(Boolean).length;

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "", confirmPassword: "", bio: "" });
  const [avatar, setAvatar] = useState({ file: null, preview: "", value: "/avatars/violet.svg" });
  const [errors, setErrors] = useState({});
  const [usernameStatus, setUsernameStatus] = useState({ username: "", status: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const score = useMemo(() => passwordScore(form.password), [form.password]);

  useEffect(() => {
    const username = form.username.trim();
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) return;
    let active = true;
    const timer = setTimeout(async () => {
      try { const { data } = await checkUsername(username); if (active) setUsernameStatus({ username, status: data.available ? "Username is available" : "Username is already taken" }); }
      catch { if (active) setUsernameStatus({ username, status: "Could not check username right now" }); }
    }, 350);
    return () => { active = false; clearTimeout(timer); };
  }, [form.username]);

  const change = (key, value) => { setForm((current) => ({ ...current, [key]: value })); setErrors((current) => ({ ...current, [key]: "" })); };

  async function submit(event) {
    event.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = "Enter your full name.";
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(form.username)) next.username = "Use 3–24 letters, numbers, or underscores.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (form.password.length < 8 || form.password.length > 72) next.password = "Use 8–72 characters for your password.";
    if (form.password !== form.confirmPassword) next.confirmPassword = "Passwords do not match.";
    const imageError = validateAvatar(avatar.file); if (imageError) next.avatar = imageError;
    if (Object.keys(next).length) { setErrors(next); return; }
    setLoading(true);
    try {
      const data = await registerUser({ name: form.name.trim(), username: form.username.trim().toLowerCase(), email: form.email.trim().toLowerCase(), password: form.password, bio: form.bio.trim(), avatar: avatar.value.startsWith("/avatars/") ? avatar.value : "" });
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      if (avatar.file) {
        const uploaded = await uploadAvatar(avatar.file);
        localStorage.setItem("user", JSON.stringify(uploaded.data.user));
      }
      navigate("/onboarding", { replace: true });
    } catch (requestError) {
      setErrors({ form: requestError.response?.data?.message || "We couldn't create your account. Please try again." });
    } finally { setLoading(false); }
  }

  const strengthLabel = ["", "Very weak", "Weak", "Fair", "Good", "Strong"][score];
  return <main className="relative min-h-screen overflow-hidden bg-[#09090d] px-4 py-8 sm:px-6">
    <img src={bg} alt="" className="fixed inset-0 h-full w-full object-cover opacity-25"/><div className="fixed inset-0 bg-gradient-to-b from-[#09090d]/75 via-[#09090d]/80 to-[#09090d]"/><div className="fixed inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(129,140,248,.12),transparent_50%)]"/>
    <section className="relative mx-auto grid min-h-[calc(100dvh-4rem)] w-full max-w-5xl overflow-hidden rounded-[30px] border border-white/[.09] bg-[#111117]/90 shadow-2xl shadow-black/50 backdrop-blur-xl md:grid-cols-[.82fr_1.18fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden p-10 md:flex"><div className="absolute inset-0 bg-[linear-gradient(145deg,rgba(91,78,155,.28),transparent_48%),linear-gradient(to_top,#0b0b10,transparent_75%)]"/><Link to="/" className="relative inline-flex items-center gap-3 text-xl font-extrabold text-white"><span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-violet-200/20 bg-violet-300/10 text-violet-100"><Film size={22}/></span>cine<span className="-ml-3 text-violet-300">pal</span></Link><div className="relative max-w-sm"><p className="mb-5 inline-flex items-center gap-2 text-[10px] font-bold tracking-[.2em] text-violet-200"><Sparkles size={14}/> THE CREDITS ARE ROLLING</p><h1 className="text-4xl font-semibold leading-tight tracking-[-.05em] text-white">Every great film deserves <span className="font-serif italic text-violet-200">good company.</span></h1><p className="mt-5 text-sm leading-6 text-[#b4b1c1]">Build your profile, find your next watch, and meet the people who get it.</p></div><p className="relative text-xs text-white/35">Your seat is waiting.</p></aside>
      <div className="p-5 sm:p-9 lg:px-11 lg:py-8"><div className="mb-6 md:hidden"><Link to="/" className="inline-flex items-center gap-2 text-lg font-extrabold text-white"><Film size={20} className="text-violet-200"/>cine<span className="-ml-2 text-violet-300">pal</span></Link></div>
        <div className="mb-6"><p className="text-[10px] font-bold tracking-[.23em] text-violet-200">JOIN THE COMMUNITY</p><h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">Create your profile</h2><p className="mt-1.5 text-sm text-[#9998a8]">A few details, then the movies take over.</p></div>
        {errors.form && <div role="alert" className="mb-4 rounded-xl border border-rose-300/15 bg-rose-300/[.08] px-4 py-3 text-sm text-rose-200">{errors.form}</div>}
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#c6c4d0]">Full name</span><input autoComplete="name" value={form.name} onChange={(e)=>change("name",e.target.value)} maxLength={80} placeholder="Jordan Lee" className="cp-input"/>{errors.name&&<small className="mt-1 block text-rose-300">{errors.name}</small>}</label>
            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#c6c4d0]">Username</span><input autoComplete="username" value={form.username} onChange={(e)=>change("username",e.target.value.replace(/\s/g,""))} maxLength={24} placeholder="jordanframes" className="cp-input"/><small className={`mt-1 block ${usernameStatus.username===form.username&&usernameStatus.status==="Username is available"?"text-emerald-300":usernameStatus.status.includes("taken")?"text-rose-300":"text-[#777687]"}`}>{errors.username||(usernameStatus.username===form.username?usernameStatus.status:"3–24 letters, numbers, or underscores")}</small></label></div>
          <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#c6c4d0]">Email</span><input type="email" autoComplete="email" value={form.email} onChange={(e)=>change("email",e.target.value)} maxLength={254} placeholder="you@example.com" className="cp-input"/>{errors.email&&<small className="mt-1 block text-rose-300">{errors.email}</small>}</label>
          <div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#c6c4d0]">Password</span><div className="relative"><input type={showPassword?"text":"password"} autoComplete="new-password" value={form.password} onChange={(e)=>change("password",e.target.value)} className="cp-input pr-11" placeholder="At least 8 characters"/><button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label="Toggle password visibility" className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9998a8]">{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div>{form.password&&<div className="mt-2"><div className="flex gap-1">{[1,2,3,4,5].map((part)=><span key={part} className={`h-1 flex-1 rounded-full ${score>=part?score>=4?"bg-emerald-300":"bg-violet-300":"bg-white/10"}`}/>)}</div><small className="mt-1 block text-[#9998a8]">Password strength: {strengthLabel}</small></div>}{errors.password&&<small className="mt-1 block text-rose-300">{errors.password}</small>}</label>
            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#c6c4d0]">Confirm password</span><div className="relative"><input type={showConfirm?"text":"password"} autoComplete="new-password" value={form.confirmPassword} onChange={(e)=>change("confirmPassword",e.target.value)} className="cp-input pr-11" placeholder="Enter it once more"/><button type="button" onClick={()=>setShowConfirm(!showConfirm)} aria-label="Toggle confirmation visibility" className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9998a8]">{showConfirm?<EyeOff size={17}/>:<Eye size={17}/>}</button></div>{errors.confirmPassword&&<small className="mt-1 block text-rose-300">{errors.confirmPassword}</small>}</label></div>
          <AvatarPicker value={avatar.preview||avatar.value} onChange={setAvatar} error={errors.avatar} compact/>
          <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#c6c4d0]">A little about you <span className="font-normal text-[#777687]">· optional</span></span><textarea value={form.bio} onChange={(e)=>change("bio",e.target.value)} maxLength={280} rows={2} placeholder="The films you love say a lot…" className="cp-input resize-none"/><small className="mt-1 block text-right text-[#777687]">{form.bio.length}/280</small></label>
          <button disabled={loading} className="group flex w-full items-center justify-center gap-2 rounded-xl bg-violet-300 px-5 py-3.5 text-sm font-bold text-[#17121f] transition hover:-translate-y-0.5 hover:bg-violet-200 disabled:cursor-wait disabled:opacity-60">{loading?"Creating your account…":"Create your CinePal profile"}<ArrowRight size={16} className="transition group-hover:translate-x-1"/></button>
        </form>
        <p className="mt-5 text-center text-sm text-[#9998a8]">Already a member? <Link to="/login" className="font-semibold text-violet-200 hover:text-white">Sign in</Link></p>
      </div>
    </section>
  </main>;
}
