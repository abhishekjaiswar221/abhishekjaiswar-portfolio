import Image from "next/image";
import Link from "next/link";

export function ProductName({ photo }: { photo?: string }) {
  return (
    <Link href="/" className="flex min-h-11 items-center gap-3 rounded-sm">
      {photo ? (
        <Image
          src={photo}
          alt=""
          width={36}
          height={36}
          unoptimized
          className="size-9 shrink-0 rounded-full border object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className="after:bg-highlight relative isolate px-1 text-xl font-extrabold leading-none tracking-tight after:absolute after:inset-x-0 after:bottom-0 after:-z-10 after:h-2 dark:after:opacity-40"
        >
          aj
        </span>
      )}
      <span className="leading-tight">
        <span className="block text-sm font-semibold">Abhishek Jaiswar</span>
        <span className="text-muted-foreground block text-xs">
          Portfolio content
        </span>
      </span>
    </Link>
  );
}
