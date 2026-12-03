import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Heart, RotateCcw, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { CustomerLayout } from "@/layouts/CustomerLayout";
import { orderApiService } from "@/api/orderApi";
import { queryKeys } from "@/api/queryKeys";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { usePreferences } from "@/context/PreferencesContext";
import { useCart } from "@/context/CartContext";
import { Button, Card, EmptyState, Skeleton, StatusBadge } from "@/components/ui/Primitives";
import { formatCurrency, formatDate } from "@/utils/format";

export function CustomerDashboardPage() {
  const { user } = useCustomerAuth();
  const { favourites } = usePreferences();
  const { replaceCart } = useCart();
  const navigate = useNavigate();

  const { data: orders = [], isLoading, isError } = useQuery({
    queryKey: queryKeys.orders,
    queryFn: orderApiService.getAll,
  });

  const totalSpent = orders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  const recentOrders = orders.slice(0, 4);

  const handleReorder = (order) => {
    const items = Array.isArray(order.items) ? order.items : [];
    const totalQty = items.reduce((s, i) => s + Number(i.quantity || 1), 0) || 1;
    const avgPrice = Number(order.total_amount || 0) / totalQty;
    replaceCart({
      restaurantId: order.restaurant_id,
      restaurantName: `Restaurant #${String(order.restaurant_id).slice(-6)}`,
      items: items.map((i) => ({
        foodId: i.name,
        name: i.name,
        quantity: Number(i.quantity || 1),
        price: avgPrice,
      })),
    });
    navigate("/cart");
  };

  return (
    <CustomerLayout>
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-[#e86d51]">
          Overview
        </span>
        <h1 className="mt-1 font-editorial text-4xl text-[#28232d]">
          Welcome back{user?.email ? `, ${user.email.split("@")[0]}` : ""}
        </h1>
      </div>

      {/* Real Stats from API */}
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5a5260]">Total Orders</p>
          <p className="mt-3 font-editorial text-4xl text-[#28232d]">
            {isLoading ? "—" : orders.length}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5a5260]">
            Cumulative Spend
          </p>
          <p className="mt-3 font-editorial text-4xl text-[#e86d51]">
            {isLoading ? "—" : formatCurrency(totalSpent)}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5a5260]">
            Saved Favourites
          </p>
          <p className="mt-3 font-editorial text-4xl text-[#514054]">{favourites.length}</p>
        </Card>
      </div>

      {/* Recent Orders */}
      <div className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-2xl">Recent Orders</h2>
          <Link to="/account/orders" className="text-sm font-bold text-[#e86d51] hover:underline">
            View all
          </Link>
        </div>

        <div className="mt-4 space-y-4">
          {isLoading ? (
            [1, 2].map((n) => <Skeleton key={n} className="h-24 rounded-2xl" />)
          ) : isError ? (
            <EmptyState
              icon={UtensilsCrossed}
              title="Unable to load orders"
              description="Check that User & Order Service (:5001) is running."
            />
          ) : recentOrders.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="No orders placed yet"
              description="Explore restaurants and place your first order."
              action={<Link to="/explore"><Button variant="coral">Explore Kitchens</Button></Link>}
            />
          ) : (
            recentOrders.map((order) => (
              <Card key={order.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-sm">Order #{order.id}</span>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="mt-1 text-xs text-[#5a5260]">
                    {formatDate(order.created_at)} · {order.delivery_address}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-bold text-[#28232d]">
                    {formatCurrency(order.total_amount)}
                  </span>
                  <Button size="sm" variant="outline" onClick={() => handleReorder(order)}>
                    <RotateCcw className="h-3.5 w-3.5" /> Reorder
                  </Button>
                  <Link to={`/account/orders/${order.id}`}>
                    <Button size="sm">
                      Track <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Saved Favourites */}
      {favourites.length > 0 && (
        <div className="mt-10">
          <h2 className="font-editorial text-2xl">Favourite Kitchens (Saved Locally)</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {favourites.map((fav) => (
              <Link
                key={fav._id}
                to={`/restaurant/${fav._id}`}
                className="flex items-center justify-between rounded-2xl border border-[#28232d]/10 bg-white p-5 hover:border-[#e86d51]"
              >
                <div>
                  <h3 className="font-semibold text-[#28232d]">{fav.name}</h3>
                  <p className="text-xs text-[#5a5260]">{fav.address}</p>
                </div>
                <Heart className="h-4 w-4 fill-[#e86d51] text-[#e86d51]" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </CustomerLayout>
  );
}
