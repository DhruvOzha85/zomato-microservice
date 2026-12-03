import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowLeft, Lock, Plus, Utensils } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { StudioLayout } from "@/layouts/StudioLayout";
import { restaurantApiService } from "@/api/restaurantApi";
import { queryKeys } from "@/api/queryKeys";
import { ENV } from "@/config/env";
import { Button, Card, EmptyState, Input, Skeleton } from "@/components/ui/Primitives";
import { formatCurrency } from "@/utils/format";

const foodSchema = z.object({
  name: z.string().min(2, "Dish name is required"),
  price: z.coerce.number().min(0, "Price must be 0 or higher"),
});

export function StudioMenuPage() {
  const { id } = useParams();
  const canWrite = ENV.IS_DEV && ENV.ENABLE_UNSAFE_DEMO_TOOLS;
  const queryClient = useQueryClient();

  const restaurantQuery = useQuery({
    queryKey: queryKeys.restaurant(id),
    queryFn: () => restaurantApiService.getById(id),
  });

  const foodsQuery = useQuery({
    queryKey: queryKeys.foods(id),
    queryFn: () => restaurantApiService.getFoods(id),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(foodSchema),
  });

  const mutation = useMutation({
    mutationFn: (payload) => restaurantApiService.createFood(id, payload),
    onSuccess: () => {
      toast.success("Dish added to menu");
      reset();
      queryClient.invalidateQueries({ queryKey: queryKeys.foods(id) });
    },
    onError: (err) => toast.error(err.message || "Failed to add dish"),
  });

  const foods = foodsQuery.data || [];

  return (
    <StudioLayout>
      <Link
        to="/studio/restaurants"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#5a5260] hover:text-[#28232d]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Restaurants
      </Link>

      <h1 className="mt-3 font-editorial text-4xl">
        {restaurantQuery.data?.name || "Restaurant"} — Menu
      </h1>
      <p className="mt-1 text-sm text-[#5a5260]">{restaurantQuery.data?.address}</p>

      {/* Add Food Item */}
      <Card className="mt-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-editorial text-2xl">Add Dish</h2>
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
            <div className="sm:col-span-6">
              <label className="text-xs font-bold uppercase tracking-wider text-[#5a5260]">
                Dish Name
              </label>
              <Input {...register("name")} placeholder="e.g., Paneer Tikka" className="mt-1" />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>
            <div className="sm:col-span-4">
              <label className="text-xs font-bold uppercase tracking-wider text-[#5a5260]">
                Price (INR)
              </label>
              <Input type="number" {...register("price")} placeholder="250" className="mt-1" />
              {errors.price && <p className="mt-1 text-xs text-red-600">{errors.price.message}</p>}
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" variant="coral" className="w-full" disabled={mutation.isPending}>
                <Plus className="h-4 w-4" /> Add
              </Button>
            </div>
          </form>
        ) : (
          <p className="mt-2 text-xs text-[#5a5260]">
            Menu mutations are disabled outside local development demo mode because <code>POST /foods</code> is currently unauthenticated.
          </p>
        )}
      </Card>

      {/* Price Chart from real food items */}
      {foods.length > 0 && (
        <Card className="mt-6">
          <h2 className="font-editorial text-xl">Menu Price Breakdown</h2>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={foods.slice(0, 10)}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="price" fill="#E86D51" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {/* Food Items */}
      <div className="mt-6 space-y-3">
        {foodsQuery.isLoading ? (
          <Skeleton className="h-32" />
        ) : foods.length === 0 ? (
          <EmptyState icon={Utensils} title="No dishes yet" description="No food items found for this restaurant." />
        ) : (
          foods.map((food) => (
            <Card key={food._id} className="flex items-center justify-between p-4">
              <span className="font-semibold">{food.name}</span>
              <span className="font-bold text-[#e86d51]">{formatCurrency(food.price)}</span>
            </Card>
          ))
        )}
      </div>
    </StudioLayout>
  );
}
