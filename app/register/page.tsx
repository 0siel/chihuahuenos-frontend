"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { Input, Button, Card, CardHeader, CardBody, CardFooter, Link } from "@heroui/react";

export default function RegisterPage() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const { register: registerUser } = useAuth();
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    setError('');
    try {
      await registerUser(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <Card className="w-full max-w-md p-4 bg-white border-red border-2 rounded-lg" >
        <CardHeader className="flex flex-col gap-1 items-center">
          <h1 className="text-red text-2xl font-bold">Register</h1>
          <p className="text-small  text-black">Create a new account</p>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <Input
              label="Name"
              placeholder="Enter your name"
              variant="bordered"
              {...register("name", { required: "Name is required" })}
              errorMessage={errors.name?.message as string}
              isInvalid={!!errors.name}
            />
            <Input
              label="Email"
              placeholder="Enter your email"
              type="email"
              variant="bordered"
              {...register("email", { required: "Email is required" })}
              errorMessage={errors.email?.message as string}
              isInvalid={!!errors.email}
            />
            <Input
              label="Password"
              placeholder="Enter your password"
              type="password"
              variant="bordered"
              
              {...register("password", { required: "Password is required", minLength: { value: 6, message: "Password must be at least 6 characters" } })}
              errorMessage={errors.password?.message as string}
              isInvalid={!!errors.password}
            />
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <Button className="bg-red text-white hover:bg-intense-red" type="submit" isLoading={isLoading}>
              Sign Up
            </Button>
          </form>
        </CardBody>
        <CardFooter className="justify-center">
          <p className="text-sm">
            Already have an account? <Link href="/login" className="text-red hover:text-light-red">Sign in</Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
