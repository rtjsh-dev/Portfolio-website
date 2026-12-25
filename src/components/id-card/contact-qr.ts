import qrcode from "qrcode-generator";
import { site } from "@/content/site";

/** The contact card as a QR code, one string of 0s and 1s per row. Made at build time, so it follows site.ts. */
export function contactQr() {
  const [first, ...rest] = site.name.split(" ");
  const code = qrcode(0, "L");
  code.addData(
    [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${rest.join(" ")};${first}`,
      `FN:${site.name}`,
      `TEL:${site.phone.replace(/\s/g, "")}`,
      `EMAIL:${site.email}`,
      `URL:${site.url}`,
      "END:VCARD",
    ].join("\n"),
  );
  code.make();
  const n = code.getModuleCount();
  return Array.from({ length: n }, (_, y) =>
    Array.from({ length: n }, (_, x) => (code.isDark(y, x) ? "1" : "0")).join(""),
  ).join("\n");
}
