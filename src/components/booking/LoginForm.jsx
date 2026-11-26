"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { HeartPulse } from "lucide-react";

export default function LoginForm() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [rememberMe, setRememberMe] = useState(true);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    // Real authentication will be connected to the backend/auth service.
    router.push("/");
  }

  function handleGoogleSignIn() {
    // Connect this to the real Google authentication flow later.
  }

  return (
    <main className="min-h-screen bg-white p-4 sm:p-6 lg:p-7">
      <div className="mx-auto grid min-h-[calc(100vh-56px)] max-w-[1440px] overflow-hidden lg:grid-cols-[1.12fr_0.88fr]">
        {/* Left image */}
        <div className="relative hidden min-h-[760px] overflow-hidden rounded-[42px] lg:block">
          <Image
            src="/images/auth/create-account-hospital.png"
            alt="Modern healthcare facility"
            fill
            priority
            className="object-cover"
            sizes="55vw"
          />
        </div>

        {/* Right */}
        <div className="flex items-center justify-center px-2 py-10 sm:px-8 lg:px-16 xl:px-24">
          <div className="w-full max-w-[520px]">
            {/* Logo */}
            <Link
              href="/"
              className="inline-flex items-center gap-3"
            >
              <div className="relative flex size-12 items-center justify-center">
                <HeartPulse
                  className="size-12 fill-[#0cad4a] text-[#0cad4a]"
                  strokeWidth={1.6}
                />

                <span className="absolute text-[17px] font-black text-white">
                  +
                </span>
              </div>

              <span className="text-[32px] font-bold tracking-[-1px] text-black">
                Pinnor
              </span>
            </Link>

            {/* Heading */}
            <div className="mt-16">
              <h1 className="text-[36px] font-bold tracking-[-1px] text-black sm:text-[40px]">
                Welcome back
              </h1>

              <p className="mt-2 text-[17px] text-[#64646c]">
                Enter your details to access your account.
              </p>
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="mt-8 space-y-5"
            >
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-[16px] font-medium text-[#222]"
                >
                  Email address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="eg you@email.com"
                  className="h-[58px] w-full rounded-[10px] border border-[#a8a8a8] px-4 text-[16px] text-black outline-none transition placeholder:text-[#848484] focus:border-[#0cad4a]"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-[16px] font-medium text-[#222]"
                >
                  Password
                </label>

                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="enter password"
                  className="h-[58px] w-full rounded-[10px] border border-[#a8a8a8] px-4 text-[16px] text-black outline-none transition placeholder:text-[#848484] focus:border-[#0cad4a]"
                />
              </div>

              {/* Sign in */}
              <button
                type="submit"
                className="flex h-[58px] w-full items-center justify-center rounded-[9px] bg-[#0cad4a] text-[17px] font-semibold text-white transition hover:bg-[#099a42]"
              >
                Sign in
              </button>

              {/* Remember / Forgot */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="inline-flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) =>
                      setRememberMe(event.target.checked)
                    }
                    className="size-5 accent-[#0cad4a]"
                  />

                  <span className="text-[16px] font-semibold text-[#5c5861]">
                    Remember me
                  </span>
                </label>

                <Link
                  href="/forgot-password"
                  className="text-[16px] font-semibold text-[#0cad4a] hover:underline"
                >
                  Forgot Password ?
                </Link>
              </div>
            </form>

            {/* Divider */}
            <div className="my-7 flex items-center gap-5">
              <div className="h-px flex-1 bg-[#d6d6d6]" />

              <span className="text-[15px] text-[#656565]">
                or
              </span>

              <div className="h-px flex-1 bg-[#d6d6d6]" />
            </div>

            {/* Google */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="flex h-[58px] w-full items-center justify-center gap-3 rounded-[9px] border border-[#a8a8a8] bg-white text-[17px] font-semibold text-[#242424] transition hover:bg-[#fafafa]"
            >
              <span className="text-[20px] font-bold">
                <span className="text-[#4285F4]">G</span>
              </span>

              Sign in with Google
            </button>

            {/* Sign up */}
            <p className="mt-5 text-center text-[14px] text-[#444]">
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="font-medium text-[#0cad4a] hover:underline"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
