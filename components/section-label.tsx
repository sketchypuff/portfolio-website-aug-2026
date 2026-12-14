import type { Icon as PhosphorIcon } from "@phosphor-icons/react";

/** Sans, sentence-case section heading with a trailing 24px Phosphor icon. */
export function SectionLabel({ icon: Icon, children }: { icon: PhosphorIcon; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2 text-xl leading-[1.3] font-medium tracking-[-0.034em]">
      {children}
      <Icon aria-hidden className="size-6 shrink-0" />
    </h2>
  );
}
