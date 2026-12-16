import type { Metadata } from "next";
import { ApagarContaPrumo } from "./ApagarContaPrumo";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function ApagarContaPrumoPage() {
  return <ApagarContaPrumo />;
}
