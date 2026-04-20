import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DollarSign, TrendingUp, Clock, CheckCircle, AlertCircle, Lock, ChevronDown } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { dashboardAPI } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

interface Transaction {
  id: string;
  sellerId: string;
  toolId: string;
  toolName: string;
  buyerId: string;
  buyerName: string;
  rentalStartDate: string;
  rentalEndDate: string;
  rentalAmount: number;
  depositAmount: number;
  depositRefunded: boolean;
  status: "PAID" | "PENDING" | "FAILED";
  createdAt: string;
  paidAt?: string;
}

const Earnings = () => {
  const navigate = useNavigate();
  const { currentUser } = useUser();
  const { toast } = useToast();
  const [selectedStatus, setSelectedStatus] = useState<"all" | "paid" | "pending" | "failed">("all");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Dummy fallback data for demo
  const dummyNow = new Date();
  const dummyTransactions: Transaction[] = [
    { id: 'demo-t1', sellerId: 's1', toolId: 't1', toolName: 'Bosch Impact Drill', buyerId: 'b1', buyerName: 'Rahul Verma', rentalStartDate: '2026-04-01', rentalEndDate: '2026-04-05', rentalAmount: 600, depositAmount: 500, depositRefunded: true, status: 'PAID', createdAt: '2026-04-06T10:00:00Z', paidAt: '2026-04-06T10:00:00Z' },
    { id: 'demo-t2', sellerId: 's1', toolId: 't2', toolName: 'Extension Ladder 20ft', buyerId: 'b2', buyerName: 'Priya Sharma', rentalStartDate: '2026-04-03', rentalEndDate: '2026-04-10', rentalAmount: 1400, depositAmount: 800, depositRefunded: true, status: 'PAID', createdAt: '2026-04-11T12:00:00Z', paidAt: '2026-04-11T12:00:00Z' },
    { id: 'demo-t3', sellerId: 's1', toolId: 't3', toolName: 'Pressure Washer Pro', buyerId: 'b3', buyerName: 'Amit Patel', rentalStartDate: '2026-03-20', rentalEndDate: '2026-03-28', rentalAmount: 2800, depositAmount: 1200, depositRefunded: true, status: 'PAID', createdAt: '2026-03-29T09:00:00Z', paidAt: '2026-03-29T09:00:00Z' },
    { id: 'demo-t4', sellerId: 's1', toolId: 't1', toolName: 'Bosch Impact Drill', buyerId: 'b4', buyerName: 'Sneha Joshi', rentalStartDate: '2026-04-10', rentalEndDate: '2026-04-14', rentalAmount: 600, depositAmount: 500, depositRefunded: false, status: 'PENDING', createdAt: '2026-04-15T14:00:00Z' },
    { id: 'demo-t5', sellerId: 's1', toolId: 't4', toolName: 'Circular Saw Heavy Duty', buyerId: 'b5', buyerName: 'Ravi Kumar', rentalStartDate: '2026-04-12', rentalEndDate: '2026-04-18', rentalAmount: 1800, depositAmount: 1000, depositRefunded: true, status: 'PAID', createdAt: `${dummyNow.getFullYear()}-${String(dummyNow.getMonth() + 1).padStart(2, '0')}-${String(dummyNow.getDate()).padStart(2, '0')}T08:00:00Z`, paidAt: `${dummyNow.getFullYear()}-${String(dummyNow.getMonth() + 1).padStart(2, '0')}-${String(dummyNow.getDate()).padStart(2, '0')}T08:00:00Z` },
    { id: 'demo-t6', sellerId: 's1', toolId: 't2', toolName: 'Extension Ladder 20ft', buyerId: 'b6', buyerName: 'Neha Gupta', rentalStartDate: '2026-03-15', rentalEndDate: '2026-03-18', rentalAmount: 600, depositAmount: 800, depositRefunded: true, status: 'PAID', createdAt: '2026-03-19T11:00:00Z', paidAt: '2026-03-19T11:00:00Z' },
  ];

  useEffect(() => {
    const fetchEarnings = async () => {
      if (!currentUser || currentUser.mode !== "seller") return;
      try {
        const res = await dashboardAPI.getSellerEarnings();
        if (res.data && res.data.transactions && res.data.transactions.length > 0) {
          setTotalEarnings(res.data.totalEarnings || 0);
          setTransactions(res.data.transactions);
        } else {
          // Use dummy data when API returns empty
          setTotalEarnings(dummyTransactions.filter(t => t.status === 'PAID').reduce((s, t) => s + t.rentalAmount, 0));
          setTransactions(dummyTransactions);
        }
      } catch (err: any) {
        console.error("Failed to load earnings", err);
        // Fallback to dummy data on error
        setTotalEarnings(dummyTransactions.filter(t => t.status === 'PAID').reduce((s, t) => s + t.rentalAmount, 0));
        setTransactions(dummyTransactions);
      } finally {
        setIsLoading(false);
      }
    };
    fetchEarnings();
  }, [currentUser]);

  // Access control
  if (!currentUser) {
    navigate("/signup");
    return null;
  }

  if (currentUser.mode !== "seller") {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center max-w-md">
            <Lock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Seller Mode Required</h1>
            <p className="text-muted-foreground mb-6">
              Switch to Seller Mode to view your earnings.
            </p>
            <Button onClick={() => navigate("/profile")}>
              Go to Profile
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Calculate summary stats
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  
  const monthTransactions = transactions.filter(t => t.createdAt?.startsWith(currentMonth));
  const paidTransactions = transactions.filter(t => t.status === "PAID");
  const pendingTransactions = transactions.filter(t => t.status === "PENDING");

  const paidTotal = paidTransactions.reduce((sum, t) => sum + t.rentalAmount, 0);
  const monthlyEarnings = monthTransactions
    .filter(t => t.status === "PAID")
    .reduce((sum, t) => sum + t.rentalAmount, 0);
  const pendingPayout = pendingTransactions.reduce((sum, t) => sum + t.rentalAmount, 0);

  // Filter transactions by status
  const filteredTransactions = selectedStatus === "all"
    ? transactions
    : transactions.filter(t => t.status.toLowerCase() === selectedStatus.toLowerCase());

  // Group by date for mini chart
  const earningsByDate: { [key: string]: number } = {};
  transactions
    .filter(t => t.status === "PAID")
    .forEach(t => {
      const dateKey = t.paidAt?.substring(0, 10) || t.createdAt?.substring(0, 10) || "";
      if (dateKey) {
        earningsByDate[dateKey] = (earningsByDate[dateKey] || 0) + t.rentalAmount;
      }
    });

  // Group by date for mini chart - ensure last 7 days are represented
  const chartData = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateKey = d.toISOString().split('T')[0];
    chartData.push({
      date: dateKey,
      displayDate: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      amount: earningsByDate[dateKey] || 0,
      fullDate: d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    });
  }

  const maxEarning = Math.max(...chartData.map(d => d.amount), 500);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <div className="container mx-auto flex-1 px-4 py-8 max-w-5xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Earnings</h1>
          <p className="text-muted-foreground">Track your rental earnings and manage payouts</p>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-3 mb-8">
          {/* Total Earnings */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <DollarSign className="h-4 w-4" /> Total Earnings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">₹{(totalEarnings || paidTotal).toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">{paidTransactions.length} completed rentals</p>
            </CardContent>
          </Card>

          {/* Monthly Earnings */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="h-4 w-4" /> This Month
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">₹{monthlyEarnings.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">{monthTransactions.filter(t => t.status === "PAID").length} rentals</p>
            </CardContent>
          </Card>

          {/* Pending Payouts */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock className="h-4 w-4" /> Pending Payout
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">₹{pendingPayout.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">{pendingTransactions.length} pending</p>
            </CardContent>
          </Card>
        </div>

        {/* Mini Earnings Chart */}
        <Card className="mb-8 border-border/60 overflow-hidden shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-bold">Earnings (Last 7 Days)</CardTitle>
            <CardDescription>Daily breakdown of completed rental payouts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[240px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted-foreground))" opacity={0.1} />
                  <XAxis 
                    dataKey="displayDate" 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    dx={-5}
                  />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }}
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      borderColor: 'hsl(var(--border))',
                      borderRadius: '12px',
                      fontSize: '12px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                    labelStyle={{ fontWeight: 'bold', marginBottom: '4px' }}
                    formatter={(value: number) => [`₹${value.toLocaleString()}`, "Earnings"]}
                    labelFormatter={(label, payload) => payload[0]?.payload?.fullDate || label}
                  />
                  <Bar 
                    dataKey="amount" 
                    fill="hsl(var(--primary))" 
                    radius={[6, 6, 0, 0]}
                    barSize={40}
                  >
                    {chartData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.amount > 0 ? "hsl(var(--primary))" : "hsl(var(--muted))"} 
                        fillOpacity={entry.amount > 0 ? 1 : 0.3}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Transactions */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Transactions</CardTitle>
                <CardDescription>Complete list of all your rental earnings</CardDescription>
              </div>
            </div>

            {/* Filters */}
            <div className="flex gap-2 mt-4 flex-wrap">
              <div className="flex gap-1">
                {(["all", "paid", "pending", "failed"] as const).map(status => (
                  <Button
                    key={status}
                    variant={selectedStatus === status ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedStatus(status)}
                    className="capitalize"
                  >
                    {status}
                  </Button>
                ))}
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading earnings data...</p>
              </div>
            ) : filteredTransactions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b">
                    <tr>
                      <th className="text-left py-3 px-3 font-semibold text-muted-foreground">Date</th>
                      <th className="text-left py-3 px-3 font-semibold text-muted-foreground">Tool</th>
                      <th className="text-left py-3 px-3 font-semibold text-muted-foreground">Period</th>
                      <th className="text-right py-3 px-3 font-semibold text-muted-foreground">Rental Amount</th>
                      <th className="text-right py-3 px-3 font-semibold text-muted-foreground">Deposit Status</th>
                      <th className="text-center py-3 px-3 font-semibold text-muted-foreground">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.map(transaction => {
                      const statusColor = {
                        "PAID": "bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300",
                        "PENDING": "bg-yellow-100 dark:bg-yellow-950 text-yellow-700 dark:text-yellow-300",
                        "FAILED": "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300",
                      }[transaction.status];

                      return (
                        <tr key={transaction.id} className="border-b hover:bg-muted/50">
                          <td className="py-3 px-3 text-muted-foreground">
                            {new Date(transaction.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-3 font-medium">{transaction.toolName || "Unknown Tool"}</td>
                          <td className="py-3 px-3 text-sm text-muted-foreground">
                            {new Date(transaction.rentalStartDate).toLocaleDateString()} to {new Date(transaction.rentalEndDate).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-3 text-right font-semibold">₹{transaction.rentalAmount.toLocaleString()}</td>
                          <td className="py-3 px-3 text-right text-sm">
                            <div className="space-y-1">
                              {transaction.depositRefunded ? (
                                <div className="inline-flex items-center gap-1 text-green-600">
                                  <CheckCircle className="h-4 w-4" /> Full Refund
                                </div>
                              ) : (
                                <div className="space-y-1">
                                  <div className="text-orange-600 inline-flex items-center gap-1">
                                    <Clock className="h-4 w-4" /> Pending
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    Deposit: ₹{transaction.depositAmount.toLocaleString()}
                                  </div>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${statusColor}`}>
                              {transaction.status === "PAID" && <CheckCircle className="h-3 w-3" />}
                              {transaction.status === "PENDING" && <Clock className="h-3 w-3" />}
                              {transaction.status === "FAILED" && <AlertCircle className="h-3 w-3" />}
                              {transaction.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-muted-foreground mb-2">No transactions found</p>
                <p className="text-xs text-muted-foreground">Start listing tools to earn money</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Bank Account Info */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Bank Account</CardTitle>
            <CardDescription>Your earnings will be transferred to this account</CardDescription>
          </CardHeader>
          <CardContent>
            {currentUser.sellerProfile?.bankAccountLinked ? (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Account linked and verified</p>
                <Button variant="outline" className="w-full">Update Bank Details</Button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Link a bank account to receive payouts</p>
                <Button className="w-full">Add Bank Account</Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Footer />
    </div>
  );
};

export default Earnings;
