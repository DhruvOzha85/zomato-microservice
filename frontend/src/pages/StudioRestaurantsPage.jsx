import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Lock, Plus, Store, ArrowRight } from "lucide-react";
import { StudioLayout } from "@/layouts/StudioLayout";
import { restaurantApiService } from "@/api/restaurantApi";
import { queryKeys } from "@/api/queryKeys";
import { ENV } from "@/config/env";
import { Button, Card, EmptyState, Input, Skeleton } from "@/components/ui/Primitives";

const schema = z.object({
  name: z.string().min(2, "Restaurant name is required"),
  address: z.string().min(4, "Address is required"),
});

export function StudioRestaurantsPage() {
  const canWrite = ENV.IS_DEV && ENV.ENABLE_UNSAFE_DEMO_TOOLS;
  const queryClient = useQueryClient();

  const { data: restaurants = [], isLoading } = useQuery({
    queryKey: queryKeys.restaurants,
    queryFn: restaurantApiService.getAll,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  const mutation = useMutation({
    mutationFn: restaurantApiService.createRestaurant,
    onSuccess: () => {
      toast.success("Restaurant created");
      reset();
      queryClient.invalidateQueries({ queryKey: queryKeys.restaurants });
    },
    onError: (err) => toast.error(err.message || "Failed to create restaurant"),
  });

  return (
    <StudioLayout>
      <span className="text-xs font-bold uppercase tracking-widest text-[#e86d51]">
        Kitchen Directory
      </span>
      <h1 className="mt-1 font-editorial text-4xl">Restaurants</h1>

      {/* Create Restaurant (Local Dev Gate Only) */}
      <Card className="mt-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-editorial text-2xl">Add Restaurant</h2>
          {!canWrite && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
              <Lock className="h-3.5 w-3.5" /> Disabled in Safe Mode
            </span>
          )}
        </div>

        {canWrite ? (
          <form
            onSubmit={handleSubmit((v) => mutation.mutate(v))}
            className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end"
          >
            <div className="sm:col-span-5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#5a5260]">
                Name
              </label>
              <Input {...register("name")} placeholder="e.g., Saffron Courtyard" className="mt-1" />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>
            <div className="sm:col-span-5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#5a5260]">
                Address
              </label>
              <Input {...register("address")} placeholder="e.g., CG Road, Ahmedabad" className="mt-1" />
              {errors.address && <p className="mt-1 text-xs text-red-600">{errors.address.message}</p>}
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" variant="coral" className="w-full" disabled={mutation.isPending}>
                <Plus className="h-4 w-4" /> Create
              </Button>
            </div>
          </form>
        ) : (
          <p className="mt-2 text-xs text-[#5a5260]">
            Creation is disabled because <code>POST /api/restaurants</code> has no owner authentication on the backend. Set <code>VITE_ENABLE_UNSAFE_DEMO_TOOLS=true</code> locally to test creation.
          </p>
        )}
      </Card>

      {/* Listing */}
      <div className="mt-8 space-y-3">
        {isLoading ? (
          [1, 2, 3].map((n) => <Skeleton key={n} className="h-20" />)
        ) : restaurants.length === 0 ? (
          <EmptyState icon={Store} title="No restaurants found" description="No kitchens exist yet." />
        ) : (
          restaurants.map((r) => (
            <Card key={r._id} className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <h3 className="font-semibold text-base">{r.name}</h3>
                <p className="text-xs text-[#5a5260]">{r.address}</p>
              </div>
              <Link to={`/studio/restaurants/${r._id}/menu`}>
                <Button size="sm" variant="outline">
                  Menu Items <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </Card>
          ))
        )}
      </div>
    </StudioLayout>
  );
}
