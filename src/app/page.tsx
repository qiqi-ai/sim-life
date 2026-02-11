import { Suspense } from "react";
import SecondMeDashboard from "@/components/SecondMeDashboard";

export default function Home() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-600">页面加载中...</div>}>
      <SecondMeDashboard />
    </Suspense>
  );
}
