import { LoaderCircle } from "lucide-react";

import { cn } from "@/lib/utils";

type SpinnerProps = Omit<React.ComponentProps<typeof LoaderCircle>, "aria-hidden">;

/**
 * Spinner kecil untuk tombol dan status inline.
 * Dekoratif (aria-hidden); status dibacakan lewat teks di sekitarnya.
 */
function Spinner({ className, ...props }: SpinnerProps) {
  return (
    <LoaderCircle
      aria-hidden="true"
      data-slot="spinner"
      className={cn("size-4 shrink-0 animate-spin", className)}
      {...props}
    />
  );
}

export { Spinner };
