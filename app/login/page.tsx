"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { Input, Button, Card, CardHeader, CardBody, CardFooter, Link } from "@heroui/react";

export default function LoginPage() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const { login } = useAuth();
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    setError('');
    try {
      await login(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col w-screen items-center justify-center h-[92vh] bg-white">
      <Card className=" w-full max-w-md p-4 bg-white border-red border-2 rounded-lg">
        <CardHeader className="flex flex-col gap-1 items-center">
          <h1 className="text-2xl font-bold text-red">Login</h1>
          <p className="text-small text-black">Access your account</p>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-2 rounded-lg">
            <Input
              className="bg-white border-red hover  :border-red"
              
              label="Email"
              placeholder="Enter your email"
              type="email"
              size="lg"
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
              
              size="lg"
              {...register("password", { required: "Password is required" })}
              errorMessage={errors.password?.message as string}
              isInvalid={!!errors.password}
            />
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <Button className="bg-red text-white hover:bg-intense-red" disabled={isLoading} type="submit" isLoading={isLoading}>
              Sign In
            </Button>
          </form>
        </CardBody>
        <CardFooter className="justify-center">
          <p className="text-sm">
            Don't have an account? <Link href="/register" className="text-red hover:text-light-red">Sign up</Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
