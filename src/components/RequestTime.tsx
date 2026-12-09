import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { SkeletonLines } from "@/components/common";

async function AtRequest({ children }: { children: ReactNode }) {
  await connection(); // render on each request: these screens show live operational data
  return <>{children}</>;
}

/** Renders a live-data screen at request time, streaming a skeleton first. */
export default function RequestTime({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<SkeletonLines lines={10} height={36} />}>
      <AtRequest>{children}</AtRequest>
    </Suspense>
  );
}
