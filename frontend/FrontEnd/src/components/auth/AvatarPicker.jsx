import { useRef, useState } from "react";
import { ImagePlus, RotateCcw, Upload } from "lucide-react";
import { avatarUrl } from "../../utils/avatarUrl";
import { DEFAULT_AVATARS, validateAvatar } from "../../utils/avatarOptions";

export default function AvatarPicker({ value, onChange, error, compact = false }) {
  const inputRef = useRef(null);
  const [localError, setLocalError] = useState("");
  const chooseFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    const validation = validateAvatar(file);
    setLocalError(validation);
    if (!validation && file) onChange({ file, preview: URL.createObjectURL(file), value: "" });
  };

  return (
    <div className={`flex ${compact ? "items-center gap-4" : "flex-col items-center gap-4"}`}>
      <div className="h-20 w-20 overflow-hidden rounded-full border border-violet-200/25 bg-[#191820] shadow-lg shadow-black/30">
        {value ? <img src={value.startsWith("blob:") ? value : avatarUrl(value)} alt="Profile preview" className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-violet-200"><ImagePlus size={25} /></div>}
      </div>
      <div className={`flex min-w-0 flex-col gap-2 ${compact ? "items-start" : "items-center"}`}>
        <p className="text-xs font-semibold text-[#aaa8b8]">PROFILE PICTURE</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => inputRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[.04] px-3 py-2 text-xs font-medium text-white transition hover:bg-white/[.08]"><Upload size={14}/>Upload photo</button>
          {value && <button type="button" onClick={() => { onChange({ file: null, preview: "", value: "" }); setLocalError(""); }} className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs text-[#a5a3b1] transition hover:text-white"><RotateCcw size={13}/>Reset</button>}
        </div>
        <div className="flex flex-wrap gap-1.5" aria-label="Default profile pictures">
          {DEFAULT_AVATARS.map((avatar) => <button key={avatar} type="button" onClick={() => { onChange({ file: null, preview: "", value: avatar }); setLocalError(""); }} aria-label={`Choose ${avatar.split("/").pop().replace(".svg", "")} avatar`} className={`h-7 w-7 overflow-hidden rounded-full border transition ${value === avatar ? "border-violet-200 ring-2 ring-violet-300/35" : "border-white/10 hover:border-white/40"}`}><img src={avatarUrl(avatar)} alt="" className="h-full w-full"/></button>)}
        </div>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseFile} className="hidden" />
        {(localError || error) && <p role="alert" className="text-xs text-rose-300">{localError || error}</p>}
      </div>
    </div>
  );
}
