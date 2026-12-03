import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Heart,
  MapPin,
  RefreshCw,
  Search,
  Store,
  Clock,
} from "lucide-react";
import { PublicLayout } from "@/layouts/PublicLayout";
import { restaurantApiService } from "@/api/restaurantApi";
import { queryKeys } from "@/api/queryKeys";
import { usePreferences } from "@/context/PreferencesContext";
import { Button, EmptyState, Input, Skeleton } from "@/components/ui/Primitives";
import { formatDate } from "@/utils/format";

export function ExplorePage() {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [onlyFavs, setOnlyFavs] = useState(false);

  const { favourites, recentlyViewed, toggleFavourite, isFavourite } = usePreferences();

  const {
    data: restaurants = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: queryKeys.restaurants,
    queryFn: restaurantApiService.getAll,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = restaurants.filter((r) => {
      if (onlyFavs && !isFavourite(r._id)) return false;
      if (!q) return true;
      return (
        r.name?.toLowerCase().includes(q) ||
        r.address?.toLowerCase().includes(q)
      );
    });

    if (sortBy === "name") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "newest") {
      list = [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return list;
  }, [restaurants, search, sortBy, onlyFavs, isFavourite]);

  return (
    <PublicLayout>
      <section className="bg-[#faf6f0] pt-28 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#e86d51]">
                Live Restaurant Directory
              </span>
              <h1 className="mt-2 font-editorial text-4xl sm:text-6xl text-[#28232d]">
                Explore kitchens
              </h1>
              <p className="mt-2 max-w-xl text-sm text-[#5a5260]">
                Every listing below is fetched directly from Restaurant Service. Search by name or street address.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>

          {/* Search & Controls */}
          <div className="mt-8 grid grid-cols-1 gap-4 rounded-3xl border border-[#28232d]/10 bg-white p-4 sm:grid-cols-12 sm:items-center">
            <div className="relative sm:col-span-6">
              <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#28232d]/45" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search restaurant name or address..."
                className="pl-10"
                aria-label="Search restaurants"
              />
            </div>

            <div className="sm:col-span-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort restaurants"
                className="h-11 w-full rounded-xl border border-[#28232d]/15 bg-white px-3 text-sm font-medium text-[#28232d] focus:border-[#28232d] focus:outline-none"
              >
                <option value="newest">Sort: Newest first</option>
                <option value="name">Sort: Name (A–Z)</option>
              </select>
            </div>

            <div className="sm:col-span-3 flex justify-end">
              <Button
                type="button"
                variant={onlyFavs ? "coral" : "outline"}
                className="w-full"
                onClick={() => setOnlyFavs((v) => !v)}
              >
                <Heart className={`h-4 w-4 ${onlyFavs ? "fill-current" : ""}`} />
                Favourites ({favourites.length})
              </Button>
            </div>
          </div>

          {/* Recently Viewed */}
          {recentlyViewed.length > 0 && (
            <div className="mt-8">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5a5260]">
                <Clock className="h-3.5 w-3.5" /> Recently viewed (saved locally)
              </div>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {recentlyViewed.map((item) => (
                  <Link
                    key={item._id}
                    to={`/restaurant/${item._id}`}
                    className="rounded-full border border-[#28232d]/15 bg-white px-4 py-1.5 text-xs font-semibold text-[#28232d] hover:border-[#e86d51] hover:text-[#e86d51]"
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Results */}
          <div className="mt-10">
            {isLoading ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <Skeleton key={n} className="h-52 rounded-3xl" />
                ))}
              </div>
            ) : isError ? (
              <EmptyState
                icon={Store}
                title="Unable to load restaurants"
                description={error?.message || "Restaurant Service could not be reached."}
                action={
                  <Button onClick={() => refetch()}>Try again</Button>
                }
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={Store}
                title="No matching restaurants"
                description={
                  restaurants.length === 0
                    ? "There are currently no restaurants in the database."
                    : "Try clearing your search or favourites filter."
                }
                action={
                  (search || onlyFavs) && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSearch("");
                        setOnlyFavs(false);
                      }}
                    >
                      Clear filters
                    </Button>
                  )
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filtered.map((rest, idx) => {
                  const fav = isFavourite(rest._id);
                  const accents = ["#E86D51", "#EAB957", "#91A987", "#A58DBB", "#E7A3AC"];
                  const color = accents[idx % accents.length];
                  return (
                    <div
                      key={rest._id}
                      className="group flex flex-col justify-between rounded-3xl border border-[#28232d]/10 bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <span
                            className="inline-block h-3.5 w-12 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                          <button
                            type="button"
                            onClick={() => toggleFavourite(rest)}
                            aria-label={fav ? `Remove ${rest.name} from favourites` : `Save ${rest.name} to favourites`}
                            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#28232d]/10 hover:bg-[#faf6f0] cursor-pointer"
                          >
                            <Heart
                              className={`h-4 w-4 ${
                                fav ? "fill-[#e86d51] text-[#e86d51]" : "text-[#28232d]/50"
                              }`}
                            />
                          </button>
                        </div>

                        <Link to={`/restaurant/${rest._id}`} className="block mt-5">
                          <h2 className="font-editorial text-2xl text-[#28232d] group-hover:text-[#e86d51] transition-colors">
                            {rest.name}
                          </h2>
                          <p className="mt-2 flex items-center gap-1.5 text-sm text-[#5a5260]">
                            <MapPin className="h-4 w-4 shrink-0 text-[#e86d51]" />
                            {rest.address}
                          </p>
                        </Link>
                      </div>

                      <div className="mt-8 flex items-center justify-between border-t border-[#28232d]/8 pt-4">
                        <span className="text-xs text-[#5a5260]">
                          Added {formatDate(rest.createdAt)}
                        </span>
                        <Link
                          to={`/restaurant/${rest._id}`}
                          className="inline-flex items-center gap-1 text-sm font-bold text-[#28232d] group-hover:text-[#e86d51]"
                        >
                          Open menu <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
