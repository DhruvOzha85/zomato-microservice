import { Link } from "react-router-dom";
import { ENV } from "@/config/env";

export function Footer() {
  return (
    <footer className="border-t border-[#28232d]/10 bg-[#28232d] text-[#faf6f0]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Link to="/" className="font-editorial text-3xl text-white">
            zomato
          </Link>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#faf6f0]/70">
            Good food deserves a beautiful journey. Built on an event-driven microservices
            architecture connecting customers, kitchens, and riders in real time.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-[#eab957]">
            Discover
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-[#faf6f0]/80">
            <li><Link to="/explore" className="hover:text-white">Explore Restaurants</Link></li>
            <li><Link to="/cart" className="hover:text-white">Your Cart</Link></li>
            <li><Link to="/account" className="hover:text-white">Customer Dashboard</Link></li>
            <li><Link to="/account/orders" className="hover:text-white">Order Tracking</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-[#91a987]">
            Operations
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-[#faf6f0]/80">
            <li><Link to="/rider/login" className="hover:text-white">Rider Portal</Link></li>
            <li><Link to="/studio" className="hover:text-white">Restaurant Studio</Link></li>
            <li><Link to="/ops/health" className="hover:text-white">Service Health</Link></li>
            {ENV.IS_DEV && (
              <li><Link to="/dev/api-console" className="hover:text-white">API Console</Link></li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 px-6 py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-xs text-[#faf6f0]/55">
          <span>© {new Date().getFullYear()} Zomato Microservices Platform</span>
          <span>API Gateway :4000 · User/Order :5001 · Restaurant :5002 · Delivery :5003</span>
        </div>
      </div>
    </footer>
  );
}
