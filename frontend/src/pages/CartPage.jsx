import { Link } from "react-router-dom";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { PublicLayout } from "@/layouts/PublicLayout";
import { useCart } from "@/context/CartContext";
import { Button, Card, EmptyState } from "@/components/ui/Primitives";
import { formatCurrency } from "@/utils/format";

export function CartPage() {
  const { cart, subtotal, itemCount, updateQuantity, removeItem, clearCart } = useCart();

  return (
    <PublicLayout>
      <section className="bg-[#faf6f0] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#e86d51]">
                Order Bag
              </span>
              <h1 className="mt-1 font-editorial text-4xl sm:text-5xl text-[#28232d]">
                Your Cart
              </h1>
            </div>
            {itemCount > 0 && (
              <Button variant="ghost" size="sm" onClick={clearCart}>
                <Trash2 className="h-4 w-4" /> Clear cart
              </Button>
            )}
          </div>

          <div className="mt-8">
            {cart.items.length === 0 ? (
              <EmptyState
                icon={ShoppingBag}
                title="Your cart is empty"
                description="Explore live restaurants and add dishes to build your order."
                action={
                  <Link to="/explore">
                    <Button variant="coral">Explore Restaurants</Button>
                  </Link>
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-7">
                  {cart.restaurantName && (
                    <div className="rounded-2xl bg-[#eab957]/25 px-5 py-3 text-sm font-semibold text-[#28232d]">
                      Ordering from:{" "}
                      <Link to={`/restaurant/${cart.restaurantId}`} className="underline">
                        {cart.restaurantName}
                      </Link>
                    </div>
                  )}

                  {cart.items.map((item) => (
                    <Card key={item.foodId} className="flex items-center justify-between gap-4 p-5">
                      <div>
                        <h3 className="font-semibold text-[#28232d]">{item.name}</h3>
                        <p className="mt-1 text-sm text-[#5a5260]">
                          {formatCurrency(item.price)} each
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 rounded-full border border-[#28232d]/15 px-2 py-1">
                          <button
                            type="button"
                            aria-label={`Decrease ${item.name}`}
                            onClick={() => updateQuantity(item.foodId, -1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#28232d]/8 cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-5 text-center text-sm font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase ${item.name}`}
                            onClick={() => updateQuantity(item.foodId, 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[#28232d]/8 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => removeItem(item.foodId)}
                          className="text-[#5a5260] hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </Card>
                  ))}
                </div>

                <div className="lg:col-span-5">
                  <Card className="sticky top-28 bg-[#28232d] text-[#faf6f0] border-none p-7">
                    <h2 className="font-editorial text-2xl text-white">Summary</h2>
                    <div className="mt-6 space-y-3 border-b border-white/15 pb-5 text-sm">
                      <div className="flex justify-between">
                        <span className="text-white/75">Items ({itemCount})</span>
                        <span>{formatCurrency(subtotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/75">Subtotal</span>
                        <span>{formatCurrency(subtotal)}</span>
                      </div>
                    </div>
                    <div className="mt-5 flex items-center justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-[#eab957]">{formatCurrency(subtotal)}</span>
                    </div>

                    <Link to="/checkout" className="mt-6 block">
                      <Button variant="coral" className="w-full">
                        Proceed to Checkout <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link
                      to="/explore"
                      className="mt-3 block text-center text-xs font-semibold text-white/70 hover:text-white"
                    >
                      Continue exploring
                    </Link>
                  </Card>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
