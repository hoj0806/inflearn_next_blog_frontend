"use client";

import React, { useEffect, useState } from "react";
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon } from "../ui/Icons";
import { useRouter } from "next/navigation";
import { validateEmail } from "@/lib/validation";
import clientApi from "@/lib/api/clientApi";

export default function EmailForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting) return;

    setError("");

    const emailError = validateEmail(email);

    if (emailError) {
      setError(emailError);
      return;
    }

    if (!password) {
      setError("비밀번호를 입력해주세요.");
    }

    try {
      const res = await clientApi("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          password: password.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError((data && data.error) || "로그인에 실패하였습니다.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "로그인에 실패하였습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    setEmail("");
    setPassword("");
    setError("");
  }, []);
  return (
    <>
      <form className='flex flex-col gap-5' onSubmit={handleSubmit}>
        {error && (
          <div className='rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive'>
            {error}
          </div>
        )}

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
              aria-label={showPassword ? "Show Password" : "Hide Password"}
            >
              {showPassword ? (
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
            className='h-11 rounded-lg bg-secondary text-sm font-medium text-secondary-foreground transition-colors hover:opacity-90'
          >
            Back
          </button>
          <button
            type='submit'
            className='h-11 rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-colors hover:opacity-90'
          >
            Sign In
          </button>
        </div>
      </form>
    </>
  );
}
