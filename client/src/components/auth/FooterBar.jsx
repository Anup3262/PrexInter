import {
  Bookmark,
  ListChecks,
  MessageSquare,
} from "lucide-react";

function FooterBar() {
  return (
    <div className="absolute bottom-5 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-8 whitespace-nowrap text-sm text-slate-400 xl:flex">
      <div className="flex items-center gap-2">
        <ListChecks size={17} className="text-violet-400" />
        Role-specific questions
      </div>

      <span className="h-5 w-px bg-white/15" />

      <div className="flex items-center gap-2">
        <Bookmark size={17} className="text-violet-400" />
        Saved answers
      </div>

      <span className="h-5 w-px bg-white/15" />

      <div className="flex items-center gap-2">
        <MessageSquare size={17} className="text-violet-400" />
        Personal feedback
      </div>
    </div>
  );
}

export default FooterBar;