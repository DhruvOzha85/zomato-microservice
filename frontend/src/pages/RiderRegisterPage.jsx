import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { riderApiService } from "@/api/riderApi";
import { Button } from "@/components/ui/Primitives";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(7, "Valid phone number required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export function RiderRegisterPage() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  const mutation = useMutation({
    mutationFn: riderApiService.register,
    onSuccess: () => {
      toast.success("Rider registered! Please sign in.");
      navigate("/rider/login");
    },
    onError: (err) => {
      toast.error(err.message || "Registration failed");
    },
  });

  const fieldCls =
    "mt-1.5 h-11 w-full rounded-xl border border-[#3a3145] bg-[#282130] px-4 text-sm text-white placeholder:text-white/35 focus:border-[#e86d51] focus:outline-none";

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#1d1822] px-6 py-12 text-[#faf6f0]">
      <div className="w-full max-w-md rounded-3xl border border-[#3a3145] bg-[#282130] p-8">
        <Link to="/rider/login" className="inline-flex items-center gap-2 text-xs text-white/70 hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Rider Login
        </Link>
        <h1 className="mt-4 font-editorial text-3xl text-white">Rider Registration</h1>
        <p className="mt-1 text-sm text-white/65">Create your delivery partner account.</p>

        <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-white/70">Full Name</label>
            <input {...register("name")} placeholder="Rohan Sharma" className={fieldCls} />
            {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-white/70">Email</label>
            <input type="email" {...register("email")} placeholder="rohan@fleet.com" className={fieldCls} />
            {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-white/70">Phone</label>
            <input {...register("phone")} placeholder="9876543210" className={fieldCls} />
            {errors.phone && <p className="mt-1 text-xs text-red-400">{errors.phone.message}</p>}
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-white/70">Password</label>
            <input type="password" {...register("password")} placeholder="At least 6 characters" className={fieldCls} />
            {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>}
          </div>

          <Button type="submit" variant="coral" className="w-full" disabled={mutation.isPending}>
            {mutation.isPending ? "Registering..." : "Create Rider Account"}
          </Button>
        </form>
      </div>
    </div>
  );
}
