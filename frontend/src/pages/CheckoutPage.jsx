import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Info, MapPin, ShoppingBag } from "lucide-react";
import { PublicLayout } from "@/layouts/PublicLayout";
import { useCart } from "@/context/CartContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { usePreferences } from "@/context/PreferencesContext";
import { orderApiService } from "@/api/orderApi";
import { queryKeys } from "@/api/queryKeys";
import { Button, Card, EmptyState, Input } from "@/components/ui/Primitives";
import { formatCurrency } from "@/utils/format";

const checkoutSchema = z.object({
  deliveryAddress: z.string().min(6, "Please enter a complete delivery address"),
  saveForLater: z.boolean().optional(),
  addressLabel: z.string().optional(),
});

export function CheckoutPage() {
  const { cart, subtotal, clearCart } = useCart();
  const { isAuthenticated } = useCustomerAuth();
  const { savedAddresses, saveAddress } = usePreferences();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      deliveryAddress: savedAddresses[0]?.address || "",
      saveForLater: false,
      addressLabel: "Home",
    },
  });

  const saveForLater = watch("saveForLater");

  const mutation = useMutation({
    mutationFn: orderApiService.create,
    onSuccess: (data, variables) => {
      if (saveForLater) {
        saveAddress(watch("addressLabel"), variables.deliveryAddress);
      }
      clearCart();
      queryClient.invalidateQueries({ queryKey: queryKeys.orders });
      toast.success("Order placed successfully!");
      navigate(`/account/orders/${data.order.id}`);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to place order");
    },
  });

  const onSubmit = (values) => {
    if (!isAuthenticated) {
      toast.error("Please sign in as a customer to place an order.");
      navigate("/login");
      return;
    }

    mutation.mutate({
      restaurantId: cart.restaurantId,
      items: cart.items.map((i) => ({ name: i.name, quantity: i.quantity })),
      totalAmount: subtotal,
      deliveryAddress: values.deliveryAddress.trim(),
    });
  };

  return (
    <PublicLayout>
      <section className="bg-[#faf6f0] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <span className="text-xs font-bold uppercase tracking-widest text-[#e86d51]">
            Final Step
          </span>
          <h1 className="mt-1 font-editorial text-4xl sm:text-5xl text-[#28232d]">
            Checkout
          </h1>

          {cart.items.length === 0 ? (
            <div className="mt-8">
              <EmptyState
                icon={ShoppingBag}
                title="Nothing to check out"
                description="Your cart is currently empty."
                action={<Link to="/explore"><Button variant="coral">Explore Kitchens</Button></Link>}
              />
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-6">
                {!isAuthenticated && (
                  <Card className="border-[#e86d51]/40 bg-[#e86d51]/10">
                    <p className="text-sm font-semibold text-[#28232d]">
                      Customer sign-in required to submit orders.
                    </p>
                    <Link to="/login" className="mt-3 inline-block">
                      <Button size="sm" variant="coral">Sign in as Customer</Button>
                    </Link>
                  </Card>
                )}

                <Card>
                  <h2 className="font-editorial text-2xl">Delivery Address</h2>

                  {savedAddresses.length > 0 && (
                    <div className="mt-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#5a5260]">
                        Saved locally
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {savedAddresses.map((addr) => (
                          <button
                            key={addr.id}
                            type="button"
                            onClick={() => setValue("deliveryAddress", addr.address, { shouldValidate: true })}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#28232d]/15 px-3.5 py-1.5 text-xs font-semibold hover:border-[#e86d51] cursor-pointer"
                          >
                            <MapPin className="h-3.5 w-3.5 text-[#e86d51]" />
                            {addr.label}: {addr.address}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-[#5a5260]">
                        Street Address & Landmark
                      </label>
                      <Input
                        {...register("deliveryAddress")}
                        placeholder="e.g., 42 Riverfront Residency, Navrangpura"
                        className="mt-1.5"
                      />
                      {errors.deliveryAddress && (
                        <p className="mt-1 text-xs font-medium text-red-600">
                          {errors.deliveryAddress.message}
                        </p>
                      )}
                    </div>

                    <label className="flex items-center gap-2 text-sm text-[#5a5260] cursor-pointer">
                      <input type="checkbox" {...register("saveForLater")} className="rounded" />
                      Save this address in browser storage
                    </label>

                    {saveForLater && (
                      <Input
                        {...register("addressLabel")}
                        placeholder="Label (e.g., Home, Studio)"
                      />
                    )}

                    <div className="flex items-start gap-2.5 rounded-2xl bg-[#faf6f0] p-4 text-xs text-[#5a5260]">
                      <Info className="h-4 w-4 shrink-0 text-[#514054]" />
                      <span>
                        No payment gateway is connected to this backend. Clicking confirm creates your order directly in User & Order Service with status <strong>PLACED</strong>.
                      </span>
                    </div>

                    <Button
                      type="submit"
                      variant="coral"
                      className="w-full"
                      disabled={mutation.isPending || !isAuthenticated}
                    >
                      {mutation.isPending ? "Placing Order..." : `Confirm Order · ${formatCurrency(subtotal)}`}
                    </Button>
                  </form>
                </Card>
              </div>

              <div className="lg:col-span-5">
                <Card className="bg-white">
                  <h2 className="font-editorial text-2xl">Order Summary</h2>
                  {cart.restaurantName && (
                    <p className="mt-1 text-xs font-semibold text-[#5a5260]">
                      Kitchen: {cart.restaurantName}
                    </p>
                  )}
                  <ul className="mt-5 space-y-3 border-b border-[#28232d]/10 pb-4 text-sm">
                    {cart.items.map((item) => (
                      <li key={item.foodId} className="flex justify-between">
                        <span>
                          {item.quantity} × {item.name}
                        </span>
                        <span className="font-semibold">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex justify-between text-base font-bold">
                    <span>Total Amount</span>
                    <span className="text-[#e86d51]">{formatCurrency(subtotal)}</span>
                  </div>
                </Card>
              </div>
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
