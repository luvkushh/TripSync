import Image from "next/image";
import { cn } from "@/lib/utils";

export function BrandMark({
  className,
  inverted = false,
  showTagline = false,
}: {
  className?: string;
  inverted?: boolean;
  showTagline?: boolean;
}) {
  if (inverted) {
    return (
      <span className={cn("inline-flex items-center", className)}>
        <Image
          src="/images/logo-dark.png"
          alt="TripSync"
          width={730}
          height={168}
          priority
          className="h-9 sm:h-10 w-auto object-contain select-none"
        />
      </span>
    );
  }

  if (showTagline) {
    return (
      <span className={cn("inline-flex items-center", className)}>
        <Image
          src="/images/logo-light-tagline.png"
          alt="TripSync — Think it. Check it. Decide it."
          width={586}
          height={170}
          className="h-11 sm:h-12 w-auto object-contain select-none"
        />
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center", className)}>
      <Image
        src="/images/logo-light.png"
        alt="TripSync"
        width={586}
        height={134}
        priority
        className="h-8 sm:h-9 w-auto object-contain select-none"
      />
    </span>
  );
}
