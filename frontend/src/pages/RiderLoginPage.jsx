import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowLeft, Bike, Eye, EyeOff } from "lucide-react";
import { riderApiService } from "@/api/riderApi";
import { useRiderAuth } from "@/context/RiderAuthContext";
import { Button } from "@/components/ui/Primitives";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export function RiderLoginPage() {
  const [showPass, setShowPass] = useState(false);
  const { loginSuccess } = useRiderAuth();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  const mutation = useMutation({
    mutationFn: riderApiService.login,
    onSuccess: (data) => {
      loginSuccess(data.token, data.rider);
      toast.success("Rider signed in");
      navigate("/rider/dashboard");
    },
    onError: (err) => {
      toast.error(err.message || "Invalid rider credentials");
    },
  });

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2 bg-[#1d1822] text-[#faf6f0]">
      <div className="hidden lg:flex flex-col justify-between bg-[#282130] p-12 border-r border-[#3a3145]">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to Zomato
        </Link>
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-4 py-1 text-xs font-bold uppercase tracking-widest text-emerald-300">
            <Bike className="h-3.5 w-3.5" /> Delivery Partner Portal
          </span>
          <h1 className="mt-5 font-editorial text-5xl leading-tight text-white">
            Go online. Pick up. Deliver.
          </h1>
          <p className="mt-4 max-w-md text-base text-white/75">
            Dedicated operational workspace connected to Delivery Service (:5003). Separate rider JWT session with logout invalidation.
          </p>
        </div>
        <div className="text-xs text-white/60">
          Customer?{" "}
          <Link to="/login" className="underline text-[#eab957]">
            Go to Customer Login
          </Link>
        </div>
      </div>

      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <div className="mx-auto w-full max-w-md">
          <Link to="/" className="lg:hidden inline-flex items-center gap-2 text-xs text-white/70 mb-6">
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
          <h2 className="font-editorial text-4xl text-white">Rider Sign In</h2>
          <p className="mt-2 text-sm text-white/65">Access your delivery dashboard.</p>

          <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="mt-8 space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-white/70">
                Email
              </label>
              <input
                type="email"
                {...register("email")}
                placeholder="rider@example.com"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#3a3145] bg-[#282130] px-4 text-sm text-white placeholder:text-white/35 focus:border-[#e86d51] focus:outline-none"
              />
              {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-white/70">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  type={showPass ? "text" : "password"}
                  {...register("password")}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-xl border border-[#3a3145] bg-[#282130] px-4 pr-11 text-sm text-white placeholder:text-white/35 focus:border-[#e86d51] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="absolute right-3 top-3 text-white/60 cursor-pointer"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>}
            </div>

            <Button type="submit" variant="coral" className="w-full" disabled={mutation.isPending}>
              {mutation.isPending ? "Signing in..." : "Sign in to Fleet"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-white/65">
            New rider?{" "}
            <Link to="/rider/register" className="font-bold text-[#eab957] hover:underline">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
