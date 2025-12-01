"use client";

import { useState } from "react";
import { Card, CardBody, CardHeader, Button, Input } from "@heroui/react";
import { LuUpload, LuCheck, LuCircleAlert } from "react-icons/lu";
import { usersApi } from "../lib/api";

interface VerifyIdentityFormProps {
  onVerified: () => void;
}

export default function VerifyIdentityForm({ onVerified }: VerifyIdentityFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
      if (!validTypes.includes(selectedFile.type)) {
        setError('Please select a valid image file (JPG, PNG) or PDF');
        setFile(null);
        return;
      }

      // Validate file size (5MB max)
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        setFile(null);
        return;
      }

      setFile(selectedFile);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const result = await usersApi.verifyIdentity(file);
      setSuccess(true);
      setTimeout(() => {
        onVerified();
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to upload ID document. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  if (success) {
    return (
      <Card className="mb-6 bg-green-50 border-green-300">
        <CardBody className="text-center py-8">
          <LuCheck className="mx-auto text-green-600 mb-3" size={48} />
          <h3 className="text-xl font-bold text-green-900 mb-2">Identity Verified!</h3>
          <p className="text-green-800">Your identity has been verified successfully.</p>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card className="mb-6 bg-blue-50 border-blue-300">
      <CardHeader className="flex-col items-start">
        <h2 className="text-xl font-bold text-blue-900">Identity Verification Required</h2>
        <p className="text-sm text-blue-800 mt-1">
          Please upload a photo of your government-issued ID to complete your first purchase
        </p>
      </CardHeader>
      <CardBody className="gap-4">
        <div>
          <Input
            type="file"
            accept="image/jpeg,image/jpg,image/png,application/pdf"
            onChange={handleFileChange}
            variant="bordered"
            label="Select ID Document"
            disabled={uploading}
          />
          {file && (
            <p className="text-sm text-default-600 mt-2">
              Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
            </p>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg">
            <LuCircleAlert size={20} />
            <span className="text-sm">{error}</span>
          </div>
        )}

        <Button
          size="lg"
          className="bg-blue-600 text-white hover:bg-blue-700"
          onPress={handleUpload}
          isLoading={uploading}
          isDisabled={!file || uploading}
          startContent={!uploading && <LuUpload />}
        >
          {uploading ? 'Uploading...' : 'Upload ID Document'}
        </Button>

        <p className="text-xs text-default-500">
          Accepted formats: JPG, PNG, PDF • Maximum size: 5MB
        </p>
      </CardBody>
    </Card>
  );
}
