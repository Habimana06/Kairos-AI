"use client";

import { Navbar } from "./Navbar";

export function DashboardShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar title={title} />
      <main className="flex-1 p-4 lg:p-8 space-y-6">{children}</main>
    </>
  );
}
