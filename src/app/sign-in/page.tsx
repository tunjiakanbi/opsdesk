import { Suspense } from "react";
import type { Metadata } from "next";
import SignInScreen from "./SignInScreen";

export const metadata: Metadata = { title: "Sign in · OpsDesk" };

export default function Page() {
  return (
    <Suspense>
      <SignInScreen />
    </Suspense>
  );
}
