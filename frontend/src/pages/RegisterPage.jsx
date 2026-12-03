import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { customerApiService } from "@/api/customerApi";
import { Button, Input } from "@/components/ui/Primitives";

const schema = z
  .object({
    name: z.string().min(2, "Full name must be at least 2 characters"),
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export function RegisterPage() {
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: ({ name, email, password }) =>
      customerApiService.register({ name, email, password }),
    onSuccess: () => {
      toast.success("Account created! Please sign in.");
      navigate("/login");
    },
    onError: (err) => {
      toast.error(err.message || "Registration failed");
    },
  });

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2 bg-[#faf6f0] text-[#28232d]">
      <div className="hidden lg:flex flex-col justify-between bg-[#514054] p-12 text-white">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-white/90 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to Zomato
        </Link>
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#eab957]">
            Join Zomato
          </span>
          <h1 className="mt-4 font-editorial text-5xl leading-tight">
            Crafted meals, effortlessly delivered.
          </h1>
          <p className="mt-4 max-w-md text-base text-white/85">
            Register once to discover local menus, save favourite kitchens, and track every order.
          </p>
        </div>
        <div className="text-xs text-white/70">
          User & Order Service (:5001)
        </div>
      </div>

      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-md">
          <Link to="/" className="lg:hidden inline-flex items-center gap-2 text-xs font-semibold text-[#5a5260] mb-6">
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
          <h2 className="font-editorial text-4xl">Create account</h2>
          <p className="mt-2 text-sm text-[#5a5260]">
            Set up your customer profile to start ordering.
          </p>

          <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="mt-8 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5260]">
                Full Name
              </label>
              <Input {...register("name")} placeholder="Aarav Mehta" className="mt-1.5" />
              {errors.name && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5260]">
                Email
              </label>
              <Input type="email" {...register("email")} placeholder="you@example.com" className="mt-1.5" />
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
                  type={showPass ? "text" : "password"}
                  {...register("password")}
                  placeholder="At least 6 characters"
                  className="pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-3 text-[#5a5260] cursor-pointer"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5260]">
                Confirm Password
              </label>
              <Input
                type={showPass ? "text" : "password"}
                {...register("confirmPassword")}
                placeholder="Repeat password"
                className="mt-1.5"
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <Button type="submit" variant="coral" className="w-full" disabled={mutation.isPending}>
              {mutation.isPending ? "Creating account..." : "Create Account"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#5a5260]">
            Already registered?{" "}
            <Link to="/login" className="font-bold text-[#e86d51] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
