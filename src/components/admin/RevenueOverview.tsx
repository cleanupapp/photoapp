import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { DollarSign, TrendingUp, Users, CreditCard } from "lucide-react";

// Placeholder data until Stripe is integrated
const monthlyRevenue = [
    { month: "Sep", revenue: 0 },
    { month: "Oct", revenue: 0 },
    { month: "Nov", revenue: 0 },
    { month: "Dec", revenue: 0 },
    { month: "Jan", revenue: 0 },
    { month: "Feb", revenue: 0 },
];

const planDistribution = [
    { plan: "Free", users: 0 },
    { plan: "Pro", users: 0 },
    { plan: "Agency", users: 0 },
];

interface StatsCardProps {
    icon: React.ElementType;
    label: string;
    value: string;
    change?: string;
}

const StatsCard = ({ icon: Icon, label, value, change }: StatsCardProps) => (
    <div className="bg-card rounded-lg p-6 shadow-soft">
        <div className="flex items-center justify-between mb-3">
            <p className="font-body text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
            <Icon className="w-4 h-4 text-accent" />
        </div>
        <p className="font-display text-2xl font-bold text-foreground">{value}</p>
        {change && (
            <p className="font-body text-xs text-accent mt-1">{change}</p>
        )}
    </div>
);

const RevenueOverview = ({ totalUsers }: { totalUsers: number }) => {
    return (
        <div className="space-y-6">
            {/* Stats cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard icon={DollarSign} label="Monthly Revenue" value="$0" change="Connect Stripe to track" />
                <StatsCard icon={TrendingUp} label="MRR Growth" value="—" />
                <StatsCard icon={Users} label="Total Users" value={String(totalUsers)} />
                <StatsCard icon={CreditCard} label="Paid Subscribers" value="0" />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-card rounded-lg p-6 shadow-soft">
                    <h3 className="font-display text-sm font-semibold text-foreground mb-4">Monthly Revenue</h3>
                    <p className="font-body text-xs text-muted-foreground mb-4">Connect Stripe to see real revenue data</p>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={monthlyRevenue}>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                            <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                            <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                            <Tooltip
                                contentStyle={{
                                    background: "hsl(var(--card))",
                                    border: "1px solid hsl(var(--border))",
                                    borderRadius: "0.5rem",
                                    fontSize: 12,
                                }}
                            />
                            <Bar dataKey="revenue" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="bg-card rounded-lg p-6 shadow-soft">
                    <h3 className="font-display text-sm font-semibold text-foreground mb-4">Plan Distribution</h3>
                    <p className="font-body text-xs text-muted-foreground mb-4">Connect Stripe to see subscription data</p>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={planDistribution} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                            <XAxis type="number" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                            <YAxis dataKey="plan" type="category" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" width={60} />
                            <Tooltip
                                contentStyle={{
                                    background: "hsl(var(--card))",
                                    border: "1px solid hsl(var(--border))",
                                    borderRadius: "0.5rem",
                                    fontSize: 12,
                                }}
                            />
                            <Bar dataKey="users" fill="hsl(var(--accent))" radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default RevenueOverview;
