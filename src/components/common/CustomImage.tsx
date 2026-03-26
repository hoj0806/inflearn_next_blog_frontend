"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type CustomImageProps = React.ComponentPropsWithRef<typeof Image> & {
  defaultImg: string;
};
export default function CustomImage({
  src,
  alt,
  width,
  height,
  onError,
  defaultImg,
  ...props
}: CustomImageProps) {
  const [imgSrc, setImgSrc] = useState(src);
  useEffect(() => {
    setImgSrc(src);
  }, [src]);
  return (
    <>
      <Image
        src={imgSrc}
        alt={alt}
        width={width}
        height={height}
        {...props}
        onError={(e) => {
          onError?.(e);
          if (imgSrc !== defaultImg) {
            setImgSrc(defaultImg);
          }
        }}
      />
    </>
  );
}
