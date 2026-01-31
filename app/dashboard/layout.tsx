import type { PropsWithChildren } from "react";
import { Nav } from "@/app/components/nav";

export default function DashboardLayout({ children }: PropsWithChildren) {
  return (
    <>
      <Nav />
      {children}
    </>
  );
}
