'use server';

import { recognizeLicensePlate } from '@/ai/flows/recognize-license-plate';
import { db } from '@/lib/firebase';
import { addDoc, collection, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { stripe } from '@/lib/stripe';
import { headers } from 'next/headers';

export async function getLicensePlate(photoDataUri: string): Promise<{ licensePlate?: string; error?: string }> {
  if (!photoDataUri) {
    return { error: 'No image data provided.' };
  }

  try {
    const result = await recognizeLicensePlate({ photoDataUri });
    
    if (!result.licensePlateNumber || result.licensePlateNumber.trim() === '') {
        return { error: 'Could not recognize a license plate. Please try a clearer image.' };
    }

    return { licensePlate: result.licensePlateNumber };
  } catch (error) {
    console.error(error);
    return { error: 'An AI processing error occurred. Please try again.' };
  }
}

export async function createCheckoutSession(userId: string, licensePlate: string, amount: number): Promise<{ sessionId?: string; error?: string; paymentId?: string }> {
    if (!userId) {
        return { error: "You must be logged in to make a payment." };
    }

    try {
        const paymentRef = await addDoc(collection(db, 'payments'), {
            userId: userId,
            licensePlate,
            amount,
            status: 'pending',
            createdAt: serverTimestamp(),
        });

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'bdt',
                        product_data: {
                            name: `Toll for ${licensePlate}`,
                        },
                        unit_amount: amount * 100, // Amount in paisa
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${headers().get('origin')}/confirmation?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${headers().get('origin')}/payment/${encodeURIComponent(licensePlate)}`,
            metadata: {
                paymentId: paymentRef.id,
            }
        });

        if (!session.id) {
            await updateDoc(doc(db, 'payments', paymentRef.id), { status: 'failed', failure_reason: 'Stripe session creation failed' });
            return { error: "Could not create a Stripe checkout session." };
        }
        
        await updateDoc(doc(db, 'payments', paymentRef.id), { stripeSessionId: session.id });

        return { sessionId: session.id, paymentId: paymentRef.id };
    } catch (error: any) {
        console.error('Error creating checkout session:', error);
        return { error: error.message };
    }
}

export async function verifyPayment(sessionId: string): Promise<{ success: boolean; error?: string, licensePlate?: string, amount?: number }> {
    try {
        const session = await stripe.checkout.sessions.retrieve(sessionId, {
            expand: ['line_items']
        });

        if (session.payment_status === 'paid') {
            const paymentId = session.metadata?.paymentId;
            if (paymentId) {
                const paymentRef = doc(db, 'payments', paymentId);
                await updateDoc(paymentRef, {
                    status: 'completed',
                    updatedAt: serverTimestamp(),
                });
                
                const productName = session.line_items?.data[0].description;
                const licensePlate = productName?.replace('Toll for ', '');
                
                 return { success: true, licensePlate: licensePlate, amount: session.amount_total ? session.amount_total / 100 : undefined };
            }
        }
        return { success: false, error: 'Payment not successful.' };

    } catch (error: any) {
        return { success: false, error: error.message };
    }
}
