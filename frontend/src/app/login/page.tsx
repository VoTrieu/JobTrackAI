"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarClock,
  Sparkles,
} from "lucide-react";

import { AuthCard } from "@/components/auth/auth-card";
import {
  AuthPreviewApplication,
  AuthPreviewBar,
  AuthPreviewPanel,
  AuthPreviewReminder,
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
import { ApiError, login, setToken } from "@/lib/api";

const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    setServerError(null);

    try {
      const token = await login(values.email, values.password);
      setToken(token.access_token);
      router.push("/applications");
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(
          err.status === 401 ? "Invalid email or password." : err.message,
        );
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    }
  }

  return (
    <AuthShell preview={<LoginPreview />}>
      <AuthCard
        icon={<BriefcaseBusiness className="h-6 w-6" />}
        title="Welcome back"
        subtitle="Sign in to manage your job search pipeline."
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
                      placeholder="Enter your password"
                      autoComplete="current-password"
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
              {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </Form>

        <div className="mt-6 flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-white/60">
          <span>No account?</span>
          <Link
            href="/register"
            className="font-medium text-slate-950 underline-offset-4 hover:underline dark:text-white"
          >
            Create one
          </Link>
        </div>
      </AuthCard>
    </AuthShell>
  );
}

function LoginPreview() {
  return (
    <>
      <AuthPreviewPanel className="left-8 top-10 w-72">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-medium">Applications</p>
          <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700">
            42 total
          </span>
        </div>
        <div className="space-y-3">
          <AuthPreviewApplication
            company="Stripe"
            role="Frontend Engineer"
            status="Interview"
          />
          <AuthPreviewApplication
            company="Shopify"
            role="Full Stack Developer"
            status="Applied"
          />
          <AuthPreviewApplication
            company="Notion"
            role="Product Engineer"
            status="Offer"
          />
        </div>
      </AuthPreviewPanel>

      <AuthPreviewPanel className="right-20 top-28 w-80">
        <div className="mb-4 flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-blue-600" />
          <p className="text-sm font-medium">Upcoming reminders</p>
        </div>
        <div className="space-y-3">
          <AuthPreviewReminder title="Follow up with Shopify" time="Tomorrow" />
          <AuthPreviewReminder
            title="Prepare Stripe interview"
            time="Thu, 10:30 AM"
          />
        </div>
      </AuthPreviewPanel>

      <AuthPreviewPanel className="bottom-16 left-20 w-80">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-blue-600" />
          <p className="text-sm font-medium">AI answer draft</p>
        </div>
        <p className="text-sm leading-6 text-slate-600 dark:text-white/70">
          I am interested in this role because it combines product-focused
          engineering with scalable frontend systems.
        </p>
      </AuthPreviewPanel>

      <AuthPreviewPanel className="bottom-24 right-16 w-72">
        <p className="mb-4 text-sm font-medium">Monthly activity</p>
        <div className="flex h-28 items-end gap-2">
          <AuthPreviewBar height="35%" />
          <AuthPreviewBar height="52%" />
          <AuthPreviewBar height="44%" />
          <AuthPreviewBar height="70%" />
          <AuthPreviewBar height="88%" active />
          <AuthPreviewBar height="61%" />
        </div>
      </AuthPreviewPanel>
    </>
  );
}
