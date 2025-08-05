"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Camera, LoaderCircle, Upload } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { getLicensePlate } from "@/app/actions";

export function LicensePlateForm() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const newPreviewUrl = URL.createObjectURL(selectedFile);
      setPreviewUrl(newPreviewUrl);
    }
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) {
      toast({
        title: "No Image Selected",
        description: "Please select an image of a license plate.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
      const base64data = reader.result as string;
      const result = await getLicensePlate(base64data);

      if (result.error) {
        toast({
          title: "Recognition Failed",
          description: result.error,
          variant: "destructive",
        });
        setIsLoading(false);
      } else if (result.licensePlate) {
        router.push(`/payment/${encodeURIComponent(result.licensePlate)}`);
      }
    };
    reader.onerror = () => {
       toast({
        title: "Error Reading File",
        description: "There was an error processing your image file.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mt-8 shadow-2xl animate-in fade-in zoom-in-95 duration-500">
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle className="text-center text-2xl font-headline">Upload License Plate</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center space-y-4">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              ref={fileInputRef}
              disabled={isLoading}
            />
            {previewUrl ? (
              <div className="relative w-full h-48 rounded-lg overflow-hidden border-2 border-dashed border-border flex items-center justify-center">
                <Image
                  src={previewUrl}
                  alt="License plate preview"
                  layout="fill"
                  objectFit="contain"
                />
              </div>
            ) : (
              <div
                className="w-full h-48 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center text-muted-foreground cursor-pointer hover:bg-accent/50 transition-colors"
                onClick={handleFileClick}
                onKeyDown={(e) => e.key === 'Enter' && handleFileClick()}
                role="button"
                tabIndex={0}
                aria-label="Upload an image"
              >
                <Camera size={48} />
                <p className="mt-2">Click to upload or capture</p>
              </div>
            )}
             <Button type="button" variant="outline" onClick={handleFileClick} disabled={isLoading}>
              <Upload className="mr-2 h-4 w-4" />
              {previewUrl ? 'Change Image' : 'Select Image'}
            </Button>
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full" disabled={isLoading || !file}>
            {isLoading && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? "Recognizing..." : "Recognize Plate"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
