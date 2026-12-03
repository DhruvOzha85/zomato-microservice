import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import { customerApiService } from "@/api/customerApi";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { Button, Input } from "@/components/ui/Primitives";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { loginSuccess } = useCustomerAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: customerApiService.login,
    onSuccess: (data, vars) => {
      loginSuccess(data.token, { email: vars.email });
      toast.success("Welcome back!");
      navigate("/account");
    },
    onError: (err) => {
      toast.error(err.message || "Invalid credentials");
    },
  });

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2 bg-[#faf6f0] text-[#28232d]">
      {/* Left Editorial Brand Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-[#e86d51] p-12 text-white">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-white/90 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to Zomato
        </Link>
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-white/80">
            Customer Portal
          </span>
          <h1 className="mt-4 font-editorial text-5xl leading-tight">
            Your table is waiting.
          </h1>
          <p className="mt-4 max-w-md text-base text-white/90">
            Sign in to place orders, manage delivery addresses, and follow every kitchen-to-doorstep milestone.
          </p>
        </div>
        <div className="text-xs text-white/75">
          Looking for the delivery fleet?{" "}
          <Link to="/rider/login" className="underline font-semibold text-white">
            Switch to Rider Login
          </Link>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-md">
          <Link to="/" className="lg:hidden inline-flex items-center gap-2 text-xs font-semibold text-[#5a5260] mb-6">
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
          <h2 className="font-editorial text-4xl">Sign in</h2>
          <p className="mt-2 text-sm text-[#5a5260]">
            Enter your customer account credentials.
          </p>

          <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="mt-8 space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5260]">
                Email
              </label>
              <Input
                type="email"
                {...register("email")}
                placeholder="you@example.com"
                className="mt-1.5"
              />
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5260]">
                Password
              </label>
              <div className="relative mt-1.5">
                <Input
                  type={showPassword ? "text" : "password"}
                  {...register("password")}
                  placeholder="••••••••"
                  className="pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-3 text-[#5a5260] hover:text-[#28232d] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" variant="coral" className="w-full" disabled={mutation.isPending}>
              {mutation.isPending ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#5a5260]">
            New to Zomato?{" "}
            <Link to="/register" className="font-bold text-[#e86d51] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
