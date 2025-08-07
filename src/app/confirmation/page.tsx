'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle, Car, Hash, CircleDollarSign, ArrowLeft, LoaderCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { verifyPayment } from '@/app/actions';

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paymentDetails, setPaymentDetails] = useState<{plate: string, amount: number} | null>(null);
  const transactionId = `T${Date.now().toString().slice(-8)}`;

  useEffect(() => {
    if (sessionId) {
      verifyPayment(sessionId)
        .then(result => {
          if (result.success && result.licensePlate && result.amount) {
            setPaymentDetails({ plate: result.licensePlate, amount: result.amount });
          } else {
            setError(result.error || 'Payment verification failed.');
          }
        })
        .catch(err => setError(err.message))
        .finally(() => setIsLoading(false));
    } else {
        setError("No session ID provided.");
        setIsLoading(false);
    }
  }, [sessionId]);

  if (isLoading) {
    return (
       <div className="flex min-h-screen flex-col items-center justify-center">
        <LoaderCircle className="animate-spin h-12 w-12" />
        <p className="mt-4">Verifying Payment...</p>
      </div>
    )
  }

  if (error || !paymentDetails) {
     return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 sm:p-8">
      <Card className="w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-500">
        <CardHeader className="items-center text-center">
          <div className="flex flex-col items-center gap-2 text-destructive-foreground p-4 rounded-full bg-destructive/80">
            <XCircle className="h-16 w-16" />
            <h1 className="text-2xl font-bold font-headline">Payment Failed</h1>
            <p className="text-muted-foreground text-destructive-foreground/80">{error || 'An unknown error occurred.'}</p>
          </div>
        </CardHeader>
        <CardContent>
           <Button asChild className="w-full" variant="outline">
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Try Again
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 sm:p-8">
      <Card className="w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-500">
        <CardHeader className="items-center text-center">
          <div className="flex flex-col items-center gap-2 text-accent-foreground p-4 rounded-full bg-accent">
            <CheckCircle className="h-16 w-16 text-green-600" />
            <h1 className="text-2xl font-bold font-headline">Payment Successful!</h1>
            <p className="text-muted-foreground">Your toll has been paid.</p>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2 rounded-lg border p-4">
            <h3 className="mb-2 text-lg font-semibold text-center">Transaction Receipt</h3>
            <Separator />
            <div className="flex justify-between items-center pt-2">
              <span className="flex items-center gap-2 text-muted-foreground"><Hash size={16}/>Transaction ID</span>
              <span className="font-mono">{transactionId}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-2 text-muted-foreground"><Car size={16}/>License Plate</span>
              <span className="font-mono font-bold">{paymentDetails.plate}</span>
            </div>
            <Separator />
            <div className="flex justify-between items-center pt-1 text-xl font-bold">
              <span className="flex items-center gap-2"><CircleDollarSign size={20}/>Amount Paid</span>
              <span>৳{paymentDetails.amount}</span>
            </div>
          </div>
          <Button asChild className="w-full" variant="outline">
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Process Another Vehicle
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ConfirmationPage() {
    return (
        <Suspense fallback={<div className="flex min-h-screen flex-col items-center justify-center"><LoaderCircle className="animate-spin h-12 w-12" /><p className="mt-4">Loading...</p></div>}>
            <ConfirmationContent />
        </Suspense>
    )
}
