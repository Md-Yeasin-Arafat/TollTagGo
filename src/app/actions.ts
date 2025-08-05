'use server';

import { recognizeLicensePlate } from '@/ai/flows/recognize-license-plate';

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
