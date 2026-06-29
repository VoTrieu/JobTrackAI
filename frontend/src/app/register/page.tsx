"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowRight,
  Briefcase,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";

import { AuthCard } from "@/components/auth/auth-card";
import {
  AuthPreviewApplication,
  AuthPreviewCheck,
  AuthPreviewPanel,
} from "@/components/auth/auth-preview";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ApiError, login, register, setToken } from "@/lib/api";

const registerSchema = z
  .object({
    email: z.string().email("Enter a valid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password must be 72 characters or fewer"),
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: RegisterValues) {
    setServerError(null);

    try {
      await register(values.email, values.password);

      const token = await login(values.email, values.password);
      setToken(token.access_token);

      router.push("/applications");
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(
          err.status === 409
            ? "An account with this email already exists."
            : err.message,
        );
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    }
  }

  return (
    <AuthShell preview={<RegisterPreview />}>
      <AuthCard
        icon={<UserPlus className="h-6 w-6" />}
        title="Create your account"
        subtitle="Start tracking applications, reminders, resumes, and AI notes."
      >
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email address</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      suppressHydrationWarning
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Create a password"
                      autoComplete="new-password"
                      suppressHydrationWarning
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Repeat your password"
                      autoComplete="new-password"
                      suppressHydrationWarning
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {serverError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
                {serverError}
              </p>
            )}

            <Button
              type="submit"
              className="h-10 w-full gap-2"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting
                ? "Creating account..."
                : "Create account"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </Form>

        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-white/60">
          <span>Already have an account?</span>
          <Link
            href="/login"
            className="font-medium text-slate-950 underline-offset-4 hover:underline dark:text-white"
          >
            Sign in
          </Link>
        </div>
      </AuthCard>
    </AuthShell>
  );
}

function RegisterPreview() {
  return (
    <>
      <AuthPreviewPanel className="left-10 top-12 w-80">
        <div className="mb-4 flex items-center gap-2">
          <Briefcase className="h-4 w-4 text-blue-600" />
          <p className="text-sm font-medium">Your first pipeline</p>
        </div>

        <div className="space-y-3">
          <AuthPreviewApplication
            company="Stripe"
            role="Frontend Engineer"
          />
          <AuthPreviewApplication
            company="Shopify"
            role="Full Stack Developer"
          />
          <AuthPreviewApplication company="Notion" role="Product Engineer" />
        </div>
      </AuthPreviewPanel>

      <AuthPreviewPanel className="right-16 top-28 w-72">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-blue-600" />
          <p className="text-sm font-medium">AI helper ready</p>
        </div>

        <p className="text-sm leading-6 text-slate-600 dark:text-white/70">
          Generate short answers for role interest, experience, and salary
          expectations.
        </p>
      </AuthPreviewPanel>

      <AuthPreviewPanel className="bottom-20 left-20 w-80">
        <div className="mb-4 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <p className="text-sm font-medium">Private workspace</p>
        </div>

        <div className="space-y-3">
          <AuthPreviewCheck text="Applications linked to your account" />
          <AuthPreviewCheck text="Resume profile saved securely" />
          <AuthPreviewCheck text="JWT-protected dashboard access" />
        </div>
      </AuthPreviewPanel>
    </>
  );
}
