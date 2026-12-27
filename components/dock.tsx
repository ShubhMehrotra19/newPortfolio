import { Briefcase, FileText, Layers, PenLine } from "lucide-react";
import type { ReactNode } from "react";
import { BrandIcon } from "@/components/brand-icons";
import { Magnify } from "@/components/magnify";
import { ModeSwitch } from "@/components/mode-switch";
import { site } from "@/lib/site";

const sections = [
  { label: "Projects", href: "#projects", icon: <Layers aria-hidden className="size-5" /> },
  { label: "Experience", href: "#experience", icon: <Briefcase aria-hidden className="size-5" /> },
  { label: "Writing", href: "#writing", icon: <PenLine aria-hidden className="size-5" /> },
  { label: "Resume", href: site.resume, icon: <FileText aria-hidden className="size-5" /> },
];

const socials = [
  { label: "GitHub", href: site.github, icon: <BrandIcon name="github" /> },
  { label: "LinkedIn", href: site.linkedin, icon: <BrandIcon name="linkedin" /> },
  { label: "X", href: site.x, icon: <BrandIcon name="x" /> },
];

function Item({ label, href, icon, className = "" }: { label: string; href: string; icon: ReactNode; className?: string }) {
  return (
    <li data-grows className={className}>
      <a href={href} {...(href.startsWith("#") ? {} : { target: "_blank", rel: "noopener" })} className="dock-item cr-focus relative grid size-11 place-items-center rounded-full">
        {icon}
        <span className="dock-label pointer-events-none absolute bottom-full left-1/2 mb-3 rounded-md px-2.5 py-1 text-sm font-semibold whitespace-nowrap">
          {label}
        </span>
      </a>
    </li>
  );
}

export function Dock() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 z-20 flex justify-center pointer-events-none"
      style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      <Magnify>
        {sections.map((item) => (
          <Item key={item.label} {...item} />
        ))}
        {/* Small screens find these under Contact. */}
        {socials.map((item, index) => (
          <Item key={item.label} {...item} className={index ? "max-sm:hidden" : "ml-3 max-sm:hidden"} />
        ))}
        <li className="ml-1 flex sm:ml-3">
          <ModeSwitch />
        </li>
      </Magnify>
    </nav>
  );
}
