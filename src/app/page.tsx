
import { LicensePlateForm } from "@/components/license-plate-form";
import { AuthButton } from "@/components/auth-button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 sm:p-8">
      <div className="absolute top-4 right-4">
        <AuthButton />
      </div>
      <div className="w-full max-w-2xl text-center">
        <h1 className="text-5xl font-bold font-headline text-primary-foreground tracking-tight sm:text-6xl md:text-7xl" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>
          TollTagGo
        </h1>
        <p className="mt-4 text-lg text-foreground/80 max-w-md mx-auto">
          Seamless Toll Payments with a Snap of Your License Plate.
        </p>
      </div>
      <LicensePlateForm />
    </main>
  );
}
