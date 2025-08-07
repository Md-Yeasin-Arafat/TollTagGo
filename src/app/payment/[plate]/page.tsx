
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Car, User, Hash, ArrowRight, CreditCard, LoaderCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { useEffect, useState, use } from "react";
import { createCheckoutSession } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { loadStripe } from '@stripe/stripe-js';

type PaymentPageProps = {
    params: Promise<{ plate: string }>;
};

export default function PaymentPage({ params }: PaymentPageProps) {
  const { plate } = use(params);
  const licensePlate = decodeURIComponent(plate);
  const tollAmount = 100; // Simulated toll amount
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const handlePayment = async () => {
    if (!user) {
      toast({
        title: "Authentication Error",
        description: "You must be logged in to make a payment.",
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    const result = await createCheckoutSession(user.uid, licensePlate, tollAmount);

    if (result.error || !result.sessionId) {
      toast({
        title: "Payment Error",
        description: result.error || "Could not initiate payment.",
        variant: "destructive",
      });
      setIsLoading(false);
    } else {
      // Redirect to Stripe Checkout
      const stripe = await loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);
      if(stripe) {
        await stripe.redirectToCheckout({ sessionId: result.sessionId });
      } else {
        setIsLoading(false);
        toast({
            title: "Payment Error",
            description: "Stripe could not be initialized.",
            variant: "destructive",
        });
      }
    }
  };


  if (authLoading || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <LoaderCircle className="animate-spin h-12 w-12" />
        <p className="mt-4">Loading...</p>
      </div>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 sm:p-8">
      <Card className="w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-500">
        <CardHeader>
          <CardTitle className="text-center text-2xl font-headline flex items-center justify-center gap-2">
            <CreditCard />
            Toll Payment
          </CardTitle>
          <CardDescription className="text-center">
            Review vehicle details and proceed to pay the toll.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col space-y-2 rounded-lg border bg-card-foreground/5 p-4">
            <h3 className="font-semibold text-lg">Vehicle Information</h3>
            <Separator />
            <div className="flex items-center gap-4 pt-2">
              <Car className="h-5 w-5 text-muted-foreground" />
              <span className="font-mono text-xl font-bold tracking-widest bg-yellow-300 text-black p-2 rounded-md shadow-inner">
                {licensePlate}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <User className="h-5 w-5 text-muted-foreground" />
              <span>Owner: {user.email}</span>
            </div>
            <div className="flex items-center gap-4">
              <Hash className="h-5 w-5 text-muted-foreground" />
              <span>Vehicle Type: Private Car (Simulated)</span>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-primary/10 p-4">
            <span className="font-semibold text-lg">Toll Amount:</span>
            <span className="text-3xl font-bold font-headline text-primary">
              ৳{tollAmount}
            </span>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handlePayment} className="w-full" size="lg" disabled={isLoading}>
            {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
            Pay Toll Now
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
