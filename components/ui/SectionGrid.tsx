"use client";

import Link from "next/link";
import type { ReactNode } from "react";

export function SectionGrid({
  title,
  href,
  children,
}: {
  title: string;
  href?: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-2">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-2xl font-bold tracking-tight hover:underline">
          {href ? <Link href={href}>{title}</Link> : title}
        </h2>
        {href && (
          <Link href={href} className="text-sm font-semibold text-sub hover:underline">
            Show all
          </Link>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
        {children}
      </div>
    </section>
  );
}
