"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon, UserIcon } from "../ui/Icons";
import { useRouter } from "next/navigation";
import { validateSignupForm } from "@/lib/validation";
import clientApi from "@/lib/api/clientApi";

export default function SignupForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting) return;
    setError("");

    const validationError = validateSignupForm({
      name,
      email,
      password,
      confirmPassword,
    });

    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await clientApi("/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          nickname: name,
          email: email.trim(),
          password,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError((data && data.error) || "회원가입에 실패하였습니다.");
        return;
      }

      router.replace("/login/email");
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "회원가입에 실패하였습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <form className='flex flex-col gap-5' onSubmit={handleSubmit}>
        {error && (
          <div className='rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive'>
            {error}
          </div>
        )}

        <div className='flex flex-col gap-2'>
          <label htmlFor='name' className='text-sm font-medium text-foreground'>
            Name
          </label>
          <div className='relative'>
            <UserIcon className='absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
            <input
              id='name'
              type='text'
              placeholder='Enter your name'
              className='h-11 w-full rounded-lg border-none bg-secondary pl-10 pr-4 text-sm text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-primary'
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </div>

        <div className='flex flex-col gap-2'>
          <label
            htmlFor='email'
            className='text-sm font-medium text-foreground'
          >
            Email Address
          </label>
          <div className='relative'>
            <MailIcon className='absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              id='email'
              type='email'
              placeholder='Enter your email'
              className='h-11 w-full rounded-lg border-none bg-secondary pl-10 pr-4 text-sm text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-primary'
            />
          </div>
        </div>

        <div className='flex flex-col gap-2'>
          <label
            htmlFor='password'
            className='text-sm font-medium text-foreground'
          >
            Password
          </label>
          <div className='relative'>
            <LockIcon className='absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              id='password'
              placeholder='Enter your password'
              className='h-11 w-full rounded-lg border-none bg-secondary pl-10 pr-10 text-sm text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-primary'
            />
            <button
              onClick={() => setShowPassword((show) => !show)}
              type='button'
              className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground'
              aria-label={showPassword ? "Show Pasword" : "Hide password"}
            >
              {showPassword ? (
                <EyeIcon className='h-4 w-4' />
              ) : (
                <EyeOffIcon className='h-4 w-4' />
              )}
            </button>
          </div>
        </div>

        <div className='flex flex-col gap-2'>
          <label
            htmlFor='confirmPassword'
            className='text-sm font-medium text-foreground'
          >
            Confirm Password
          </label>
          <div className='relative'>
            <LockIcon className='absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
            <input
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              id='confirmPassword'
              placeholder='Confirm your password'
              className='h-11 w-full rounded-lg border-none bg-secondary pl-10 pr-10 text-sm text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-primary'
            />
            <button
              onClick={() => setShowConfirmPassword((show) => !show)}
              type='button'
              className='absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground'
              aria-label={
                showConfirmPassword ? "Show Pasword" : "Hide password"
              }
            >
              {showConfirmPassword ? (
                <EyeIcon className='h-4 w-4' />
              ) : (
                <EyeOffIcon className='h-4 w-4' />
              )}
            </button>
          </div>
        </div>

        <div className='grid grid-cols-2 gap-3'>
          <button
            onClick={() => router.back()}
            type='button'
            disabled={isSubmitting}
            className='h-11 rounded-lg bg-secondary text-sm font-medium text-secondary-foreground transition-colors hover:opacity-90 disabled:opacity-50'
          >
            Back
          </button>
          <button
            disabled={isSubmitting}
            type='submit'
            className='h-11 rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-colors hover:opacity-90 disabled:opacity-50'
          >
            Sign Up
          </button>
        </div>
      </form>
    </>
  );
}
