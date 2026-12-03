import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, RefreshCw, RotateCcw, ShoppingBag } from "lucide-react";
import { CustomerLayout } from "@/layouts/CustomerLayout";
import { orderApiService } from "@/api/orderApi";
import { queryKeys } from "@/api/queryKeys";
import { useCart } from "@/context/CartContext";
import { Button, Card, EmptyState, Skeleton, StatusBadge } from "@/components/ui/Primitives";
import { formatCurrency, formatDate } from "@/utils/format";

export function OrdersPage() {
  const { replaceCart } = useCart();
  const navigate = useNavigate();

  const { data: orders = [], isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: queryKeys.orders,
    queryFn: orderApiService.getAll,
  });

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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#e86d51]">
            Order History
          </span>
          <h1 className="mt-1 font-editorial text-4xl text-[#28232d]">My Orders</h1>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </div>

      <div className="mt-8 space-y-4">
        {isLoading ? (
          [1, 2, 3].map((n) => <Skeleton key={n} className="h-28 rounded-2xl" />)
        ) : isError ? (
          <EmptyState
            icon={ShoppingBag}
            title="Could not load orders"
            description={error?.message || "Failed to connect to Order Service."}
            action={<Button onClick={() => refetch()}>Retry</Button>}
          />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="No orders yet"
            description="Once you place an order, it will appear here with live status updates."
            action={<Link to="/explore"><Button variant="coral">Explore Kitchens</Button></Link>}
          />
        ) : (
          orders.map((order) => (
            <Card key={order.id} className="flex flex-wrap items-center justify-between gap-4 p-6">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <span className="font-editorial text-xl">Order #{order.id}</span>
                  <StatusBadge status={order.status} />
                </div>
                <p className="text-xs text-[#5a5260]">
                  Restaurant ID: <span className="font-mono">{order.restaurant_id}</span> ·{" "}
                  {formatDate(order.created_at)}
                </p>
                <p className="text-sm text-[#28232d]">
                  {Array.isArray(order.items)
                    ? order.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")
                    : "Items unavailable"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="font-bold text-lg text-[#28232d]">
                  {formatCurrency(order.total_amount)}
                </span>
                <Button size="sm" variant="outline" onClick={() => handleReorder(order)}>
                  <RotateCcw className="h-3.5 w-3.5" /> Reorder
                </Button>
                <Link to={`/account/orders/${order.id}`}>
                  <Button size="sm" variant="coral">
                    Details <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))
        )}
      </div>
    </CustomerLayout>
  );
}
