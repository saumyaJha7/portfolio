import { TextHoverEffect } from "@/components/ui/text-hover-effect";

export function TextHover() {
  return (
    <div aria-hidden="true" className="flex h-48 items-center justify-center sm:h-72">
      <TextHoverEffect text="Saumya" />
    </div>
  );
}
