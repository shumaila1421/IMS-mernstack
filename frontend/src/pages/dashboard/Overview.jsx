import StatCard from "../../components/StatCard";
import { getDashboardStats } from "../../services/dashboard.service";
import useFetch from "../../hooks/useFetch";
import { formatCurrency } from "../../lib/formatters";
import Loading from "../../components/ui/Loading";
import ErrorMessage from "../../components/ui/ErrorMessage";
import {
  Package,
  Wallet,
  AlertTriangle,
  PackageX,
  TrendingUp,
  Banknote,
  Clock,
  FileText,
} from "lucide-react";
import RecentProducts from "../../components/dashboard/RecentProducts";
import SalesChart from "../../components/dashboard/SalesChart";
import LowStockProducts from "../../components/dashboard/LowStockProducts";
import RecentInvoices from "../../components/dashboard/RecentInvoices";
import TopSellingProducts from "../../components/dashboard/TopSellingProducts";

export default function Overview() {
  // Yahan data list nahi balkay ek object hai, is liye initialData null aur key nahi di
  const {
    data: stats,
    loading,
    error,
  } = useFetch(getDashboardStats, {
    initialData: null,
    errorMessage: "Failed to load dashboard statistics. Please try again.",
  });

  if (loading) {
    return <Loading text="Loading dashboard..." />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  const sales = stats.sales;

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Overview
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Here's what's happening with your inventory and sales.
        </p>
      </div>

      {/* Sales ke cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Today's Sales"
          value={formatCurrency(sales.todaySales)}
          icon={TrendingUp}
        />

        <StatCard
          title="Revenue (Paid)"
          value={formatCurrency(sales.totalRevenue)}
          icon={Banknote}
        />

        <StatCard
          title={`Pending Payments (${sales.pendingCount})`}
          value={formatCurrency(sales.pendingAmount)}
          icon={Clock}
          iconColor="text-amber-600"
        />

        <StatCard
          title="Total Invoices"
          value={sales.paidCount + sales.pendingCount}
          icon={FileText}
        />
      </div>

      {/* Inventory ke cards */}
      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Products"
          value={stats.totalProducts}
          icon={Package}
        />

        <StatCard
          title="Total Stock Value"
          value={formatCurrency(stats.totalStockValue)}
          icon={Wallet}
        />

        <StatCard
          title="Low Stock Items"
          value={stats.lowStockCount}
          icon={AlertTriangle}
          iconColor="text-amber-600"
        />

        <StatCard
          title="Out of Stock"
          value={stats.outOfStockCount}
          icon={PackageX}
          iconColor="text-red-600"
        />
      </div>

      {/* Chart aur low stock */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SalesChart days={sales.last7Days} />
        <LowStockProducts
          products={stats.lowStockProducts}
          limit={stats.lowStockLimit}
        />
      </div>

      {/* Top selling aur recent products */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TopSellingProducts products={stats.topSelling} />
        <div className="[&>div]:mt-0">
          <RecentProducts products={stats.recentProducts} />
        </div>
      </div>

      {/* Recent invoices */}
      <div className="mt-8">
        <RecentInvoices invoices={stats.recentInvoices} />
      </div>
    </div>
  );
}
