import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-10">
      <Logo className="text-6xl" />
      <div className="w-full max-w-md rounded-panel bg-panel p-6 shadow-tile sm:p-8">
        {children}
      </div>
    </main>
  );
}
