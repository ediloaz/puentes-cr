import { LogoMark } from "@/components/brand/logo";
import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Touch icon rendered at build time from the same mark as `icon.svg`. */
export default function AppleIcon() {
  return new ImageResponse(
    <LogoMark rounded={false} size={size.width} />,
    size,
  );
}
