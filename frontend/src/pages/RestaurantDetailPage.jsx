import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  Heart,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Utensils,
} from "lucide-react";
import { PublicLayout } from "@/layouts/PublicLayout";
import { restaurantApiService } from "@/api/restaurantApi";
import { queryKeys } from "@/api/queryKeys";
import { useCart } from "@/context/CartContext";
import { usePreferences } from "@/context/PreferencesContext";
import { Button, EmptyState, Input, Skeleton } from "@/components/ui/Primitives";
import { formatCurrency } from "@/utils/format";

export function RestaurantDetailPage() {
  const { id } = useParams();
  const [foodSearch, setFoodSearch] = useState("");
  const [priceSort, setPriceSort] = useState("default");

  const { cart, addItem, updateQuantity, itemCount, subtotal } = useCart();
  const { toggleFavourite, isFavourite, trackViewed } = usePreferences();

  const restaurantQuery = useQuery({
    queryKey: queryKeys.restaurant(id),
    queryFn: () => restaurantApiService.getById(id),
    enabled: Boolean(id),
  });

  const foodsQuery = useQuery({
    queryKey: queryKeys.foods(id),
    queryFn: () => restaurantApiService.getFoods(id),
    enabled: Boolean(id),
  });

  const restaurant = restaurantQuery.data;
  const foods = foodsQuery.data || [];

  useEffect(() => {
    if (restaurant) trackViewed(restaurant);
  }, [restaurant?._id]);

  const filteredFoods = useMemo(() => {
    const q = foodSearch.trim().toLowerCase();
    let list = foods.filter((f) => !q || f.name?.toLowerCase().includes(q));
    if (priceSort === "asc") list = [...list].sort((a, b) => a.price - b.price);
    if (priceSort === "desc") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [foods, foodSearch, priceSort]);

  const getQtyInCart = (foodId) => {
    if (cart.restaurantId !== id) return 0;
    return cart.items.find((i) => i.foodId === foodId)?.quantity || 0;
  };

  const handleAdd = (food) => {
    if (cart.restaurantId && cart.restaurantId !== id && cart.items.length > 0) {
      toast.info(`Switched cart to ${restaurant.name}`);
    } else {
      toast.success(`Added ${food.name} to cart`);
    }
    addItem({ restaurantId: id, restaurantName: restaurant.name, food });
  };

  return (
    <PublicLayout>
      <div className="bg-[#faf6f0] pt-28 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#5a5260] hover:text-[#28232d]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Explore
          </Link>

          {/* Restaurant Header */}
          {restaurantQuery.isLoading ? (
            <Skeleton className="mt-6 h-44 rounded-3xl" />
          ) : restaurantQuery.isError || !restaurant ? (
            <div className="mt-6">
              <EmptyState
                icon={Utensils}
                title="Restaurant not found"
                description={restaurantQuery.error?.message || "Unable to load this restaurant."}
                action={<Link to="/explore"><Button>Return to directory</Button></Link>}
              />
            </div>
          ) : (
            <>
              <div className="mt-6 rounded-3xl bg-[#28232d] p-8 text-[#faf6f0] sm:p-10">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="rounded-full bg-[#e86d51] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
                      Menu & Ordering
                    </span>
                    <h1 className="mt-4 font-editorial text-4xl sm:text-5xl text-white">
                      {restaurant.name}
                    </h1>
                    <p className="mt-3 flex items-center gap-2 text-sm text-[#faf6f0]/80">
                      <MapPin className="h-4 w-4 text-[#eab957]" />
                      {restaurant.address}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFavourite(restaurant)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-semibold hover:bg-white/10 cursor-pointer"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        isFavourite(restaurant._id) ? "fill-[#e86d51] text-[#e86d51]" : "text-white"
                      }`}
                    />
                    {isFavourite(restaurant._id) ? "Saved" : "Save"}
                  </button>
                </div>
              </div>

              {/* Sticky Search & Sort Toolbar */}
              <div className="sticky top-20 z-30 mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#28232d]/10 bg-[#faf6f0]/95 p-4 backdrop-blur-md">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#28232d]/45" />
                  <Input
                    value={foodSearch}
                    onChange={(e) => setFoodSearch(e.target.value)}
                    placeholder="Search dishes on this menu..."
                    className="pl-10"
                  />
                </div>
                <select
                  value={priceSort}
                  onChange={(e) => setPriceSort(e.target.value)}
                  aria-label="Sort menu by price"
                  className="h-11 rounded-xl border border-[#28232d]/15 bg-white px-4 text-sm font-medium text-[#28232d]"
                >
                  <option value="default">Sort: Featured order</option>
                  <option value="asc">Price: Low to High</option>
                  <option value="desc">Price: High to Low</option>
                </select>
              </div>

              {/* Menu List */}
              <div className="mt-8">
                {foodsQuery.isLoading ? (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {[1, 2, 3, 4].map((n) => (
                      <Skeleton key={n} className="h-28 rounded-2xl" />
                    ))}
                  </div>
                ) : filteredFoods.length === 0 ? (
                  <EmptyState
                    icon={Utensils}
                    title="No menu items found"
                    description={
                      foods.length === 0
                        ? "This restaurant hasn't added any dishes yet."
                        : "No dishes matched your search query."
                    }
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {filteredFoods.map((food, idx) => {
                      const qty = getQtyInCart(food._id);
                      const swatch = ["#E86D51", "#EAB957", "#91A987", "#A58DBB"][idx % 4];
                      return (
                        <div
                          key={food._id}
                          className="flex items-center justify-between gap-4 rounded-2xl border border-[#28232d]/10 bg-white p-5 transition-shadow hover:shadow-md"
                        >
                          <div className="flex items-center gap-4">
                            <div
                              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-white font-editorial text-2xl"
                              style={{ backgroundColor: swatch }}
                              aria-hidden="true"
                            >
                              {food.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <h3 className="font-semibold text-base text-[#28232d]">
                                {food.name}
                              </h3>
                              <p className="mt-1 text-sm font-bold text-[#e86d51]">
                                {formatCurrency(food.price)}
                              </p>
                            </div>
                          </div>

                          {qty === 0 ? (
                            <Button size="sm" onClick={() => handleAdd(food)}>
                              <Plus className="h-4 w-4" /> Add
                            </Button>
                          ) : (
                            <div className="flex items-center gap-2 rounded-full bg-[#28232d] px-2 py-1 text-white">
                              <button
                                type="button"
                                aria-label={`Decrease quantity of ${food.name}`}
                                onClick={() => updateQuantity(food._id, -1)}
                                className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-white/15 cursor-pointer"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-5 text-center text-sm font-bold">{qty}</span>
                              <button
                                type="button"
                                aria-label={`Increase quantity of ${food.name}`}
                                onClick={() => updateQuantity(food._id, 1)}
                                className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-white/15 cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Floating Cart Banner */}
        {itemCount > 0 && (
          <div className="fixed bottom-6 left-1/2 z-40 w-[92%] max-w-xl -translate-x-1/2 rounded-full bg-[#28232d] px-6 py-3.5 text-[#faf6f0] shadow-2xl">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ShoppingBag className="h-5 w-5 text-[#eab957]" />
                <div className="text-sm">
                  <span className="font-bold">{itemCount} item{itemCount > 1 ? "s" : ""}</span>
                  <span className="mx-2 opacity-50">·</span>
                  <span className="font-bold text-[#eab957]">{formatCurrency(subtotal)}</span>
                </div>
              </div>
              <Link
                to="/cart"
                className="rounded-full bg-[#e86d51] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#d85c40]"
              >
                View Cart
              </Link>
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
