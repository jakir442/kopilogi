import * as React from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

type LoadingButtonProps = React.ComponentProps<typeof Button> & {
  /** True selama request berjalan. Tombol otomatis nonaktif agar tidak double submit. */
  loading?: boolean;
  /** Label saat loading, misalnya "Menyimpan...". Default: label normal. */
  loadingText?: React.ReactNode;
};

/**
 * Button dengan state loading. Label normal dan label loading ditumpuk dalam
 * satu grid sehingga lebar tombol selalu mengikuti yang terpanjang dan
 * tidak bergeser ketika state berganti.
 */
function LoadingButton({
  loading = false,
  loadingText,
  disabled,
  className,
  children,
  ...props
}: LoadingButtonProps) {
  return (
    <Button
      {...props}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(loading && "disabled:opacity-80", className)}
    >
      <span className="inline-grid items-center justify-items-center">
        <span
          className={cn(
            "col-start-1 row-start-1 inline-flex items-center justify-center gap-[inherit]",
            loading && "invisible",
          )}
        >
          {children}
        </span>
        <span
          aria-hidden={!loading}
          className={cn(
            "col-start-1 row-start-1 inline-flex items-center justify-center gap-2",
            !loading && "invisible",
          )}
        >
          <Spinner />
          {loadingText ?? children}
        </span>
      </span>
    </Button>
  );
}

export { LoadingButton };
