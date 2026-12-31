import { AudioLines, Captions, Monitor } from "lucide-react";

export default function LanguageInformation({ languages }) {
  const groups = [
    ["Interface languages", languages.interface, Monitor],
    ["Audio languages", languages.audio, AudioLines],
    ["Subtitle languages", languages.subtitles, Captions],
  ].filter(([, list]) => list.length);

  return (
    <div className="space-y-4 border-t border-white/[0.08] pt-5 first:border-0 first:pt-0">
      {groups.map(([label, list, Icon]) => (
        <div key={label}>
          <h3 className="flex items-center gap-2 font-semibold"><Icon className="h-4 w-4 text-[#A983F5]" aria-hidden="true" />{label}</h3>
          <p className="mt-1 text-sm leading-6 text-[#A5A1AE]">{list.join(", ")}</p>
        </div>
      ))}
    </div>
  );
}
