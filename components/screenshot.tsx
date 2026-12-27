"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import { Skeleton } from "@/components/crescent/skeleton";

/** A tall capture of a project's page, in a shorter frame. The skeleton sits behind it and leaves once the picture is in. */
export function Screenshot({ src, alt, eager }: { src: StaticImageData; alt: string; eager?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <div className="shot relative aspect-[16/10] overflow-hidden rounded-xl bg-softer">
      {!done && <Skeleton className="absolute inset-0 rounded-none" />}
      <Image
        ref={(image) => {
          if (image?.complete) setDone(true);
        }}
        src={src}
        alt={alt}
        sizes="(min-width: 55rem) 52rem, calc(100vw - 2.5rem)"
        loading={eager ? "eager" : "lazy"}
        onLoad={() => setDone(true)}
        onError={() => setDone(true)}
        className="relative h-auto w-full"
      />
    </div>
  );
}
