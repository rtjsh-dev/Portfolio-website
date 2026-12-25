import { getImageProps, type StaticImageData } from "next/image";

export type Slide = { src: string; srcSet: string; aspect: number };

/** A picture for the billboard, at a sensible size for normal and sharp screens. */
export function toSlide(image: StaticImageData, width: number): Slide {
  const { props } = getImageProps({
    src: image,
    alt: "",
    width,
    height: Math.round((width * image.height) / image.width),
    quality: 88,
  });
  return { src: props.src, srcSet: props.srcSet ?? "", aspect: image.width / image.height };
}
