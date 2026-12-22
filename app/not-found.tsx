import type { Metadata } from "next";
import Link from "next/link";
import { notFound as copy } from "@/content/site";

export const metadata: Metadata = { title: copy.heading };

export default function NotFound() {
  return (
    <div className="shell py-24 md:py-40">
      <h1 className="font-display text-section font-bold">{copy.heading}</h1>
      <p className="mt-4">{copy.body}</p>
      <p className="mt-4">
        <Link href="/" className="link inline-block py-2">
          {copy.link}
        </Link>
      </p>
    </div>
  );
}
