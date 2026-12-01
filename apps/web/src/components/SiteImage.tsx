import Image, { type ImageProps } from "next/image";

/* An image whose address comes from the database. A path on this site is
   resized by Next. A full https address can be on any host, which next/image
   rejects unless it is listed in advance, so that one is shown as it is. */
export function SiteImage({
  src,
  alt,
  ...rest
}: Omit<ImageProps, "src"> & { src: string }) {
  return (
    <Image
      {...rest}
      src={src}
      alt={alt}
      unoptimized={src.startsWith("https://")}
    />
  );
}
