import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useUser } from "@/context/UserContext";
import { ShoppingBag, Bell, Star, AlertCircle, CheckCircle, ArrowRight, Eye, Package } from "lucide-react";
import { dashboardAPI, toolsAPI, requestsAPI, rentalsAPI } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { ReturnConditionCheck } from "@/components/ReturnConditionCheck";
import { myRentals } from "@/lib/mockData";
import type { ConditionRecord, DepositDeduction, Rental } from "@/lib/mockData";

const SellerDashboard = () => {
  const navigate = useNavigate();
  const { currentUser } = useUser();
  const { toast } = useToast();
  const [returnCheckDialogOpen, setReturnCheckDialogOpen] = useState(false);
  const [selectedRentalForReturn, setSelectedRentalForReturn] = useState<any>(null);

  const [stats, setStats] = useState<any>(null);
  const [activeRentals, setActiveRentals] = useState<any[]>([]);
  const [myListings, setMyListings] = useState<any[]>([]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);

  // Dummy fallback data for demo
  const dummyRentals = [
    { _id: 'demo-r1', tool: { name: 'Bosch Impact Drill', images: [] }, buyer: { name: 'Rahul Verma' }, borrower: { name: 'Rahul Verma' }, status: 'BORROWED', totalPrice: 1200, startDate: '2026-04-10', endDate: '2026-04-17', createdAt: new Date().toISOString() },
    { _id: 'demo-r2', tool: { name: 'Extension Ladder 20ft', images: [] }, buyer: { name: 'Priya Sharma' }, borrower: { name: 'Priya Sharma' }, status: 'RETURNED', totalPrice: 800, startDate: '2026-04-05', endDate: '2026-04-12', createdAt: new Date().toISOString() },
    { _id: 'demo-r3', tool: { name: 'Pressure Washer Pro', images: [] }, buyer: { name: 'Amit Patel' }, borrower: { name: 'Amit Patel' }, status: 'COMPLETED', totalPrice: 2400, startDate: '2026-03-20', endDate: '2026-03-28', createdAt: new Date().toISOString() },
    { _id: 'demo-r4', tool: { name: 'Circular Saw Heavy Duty', images: [] }, buyer: { name: 'Sneha Joshi' }, borrower: { name: 'Sneha Joshi' }, status: 'APPROVED', totalPrice: 600, startDate: '2026-04-20', endDate: '2026-04-23', createdAt: new Date().toISOString() },
  ];

  const dummyListings = [
    { _id: 'demo-l1', name: 'Bosch Impact Drill', category: 'Power Tools', pricePerDay: 150, deposit: 500, available: true, isPaused: false, views: 234, bookings: 12, images: [], availability: { isAvailable: true } },
    { _id: 'demo-l2', name: 'Extension Ladder 20ft', category: 'Ladders', pricePerDay: 200, deposit: 800, available: true, isPaused: false, views: 189, bookings: 8, images: [], availability: { isAvailable: true } },
    { _id: 'demo-l3', name: 'Pressure Washer Pro', category: 'Cleaning', pricePerDay: 350, deposit: 1200, available: true, isPaused: true, views: 156, bookings: 5, images: [], availability: { isAvailable: false } },
  ];

  const dummyRequests = [
    { _id: 'demo-req1', tool: { name: 'Bosch Impact Drill' }, buyer: { name: 'Ravi Kumar', trustScores: { buyerScore: 72 } }, status: 'PENDING', proposedPrice: 400, startDate: '2026-04-22', endDate: '2026-04-25', message: 'Need for home renovation project', createdAt: new Date().toISOString() },
    { _id: 'demo-req2', tool: { name: 'Extension Ladder 20ft' }, buyer: { name: 'Neha Gupta', trustScores: { buyerScore: 85 } }, status: 'PENDING', proposedPrice: 550, startDate: '2026-04-24', endDate: '2026-04-27', message: 'Painting exterior walls', createdAt: new Date().toISOString() },
  ];

  const dummyStats = {
    totalListings: 3,
    activeListings: 2,
    pausedListings: 1,
    activeRentals: 2,
    pendingRequests: 2,
    completedRentals: 8,
    totalEarnings: 18500,
    trustScore: currentUser?.trustScores?.sellerScore || 78,
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, listingsRes, reqsRes] = await Promise.all([
          dashboardAPI.getSeller(),
          toolsAPI.getMyListings(),
          requestsAPI.getReceived()
        ]);
        
        if (dashRes.data) {
          setStats(dashRes.data.stats || null);
          const rentals = dashRes.data.recentOrders || dashRes.data.recentRentals || [];
          setActiveRentals(rentals.length > 0 ? rentals : dummyRentals);
        } else {
          setStats(dummyStats);
          setActiveRentals(dummyRentals);
        }
        if (listingsRes.data && listingsRes.data.length > 0) {
          setMyListings(listingsRes.data);
        } else {
          setMyListings(dummyListings);
        }
        if (reqsRes.data && reqsRes.data.length > 0) {
          setPendingRequests(reqsRes.data.filter((r: any) => r.status === "PENDING"));
        } else {
          setPendingRequests(dummyRequests);
        }
      } catch (err) {
        console.error("Failed to load seller dashboard", err);
        // Fallback to dummy data on error
        setStats(dummyStats);
        setActiveRentals(dummyRentals);
        setMyListings(dummyListings);
        setPendingRequests(dummyRequests);
      }
    };
    if (currentUser?.mode === "seller") {
      fetchData();
    }
  }, [currentUser]);

  const handleReturnConditionSubmit = (conditionRecord: ConditionRecord, deduction: DepositDeduction) => {
    if (selectedRentalForReturn) {
      // In a real app, we would call the API here
      // For now, we simulate the UI change
      toast({ title: "Success", description: "Return verified!" });
      setReturnCheckDialogOpen(false);
      setSelectedRentalForReturn(null);
      window.location.reload();
    }
  };

  // Items awaiting return verification (most urgent)
  const pendingReturnVerifications = activeRentals.filter(r =>
    r.status === "RETURNED"
  );

  // Action items for seller
  const actionItems = [];
  
  if (pendingReturnVerifications.length > 0) {
    actionItems.push({
      id: "action-return",
      type: "pending-return" as const,
      title: `${pendingReturnVerifications.length} Item${pendingReturnVerifications.length > 1 ? 's' : ''} Awaiting Return Verification`,
      description: "You need to verify items that buyers have returned",
      icon: Package,
      priority: "high" as const,
      cta: { label: "Verify Returns", href: "#pending-returns" },
    });
  }

  if (pendingRequests.length > 0) {
    actionItems.push({
      id: "action-1",
      type: "pending-request" as const,
      title: `${pendingRequests.length} Pending Request${pendingRequests.length > 1 ? 's' : ''}`,
      description: "You have requests awaiting your response",
      icon: Bell,
      priority: "high" as const,
      cta: { label: "Review Requests", href: "/requests" },
    });
  }

  if (myListings.length === 0) {
    actionItems.push({
      id: "action-2",
      type: "no-listing" as const,
      title: "No Listings Yet",
      description: "Create your first listing to start earning offline",
      icon: AlertCircle,
      priority: "medium" as const,
      cta: { label: "Add Tool", href: "/list-tool" },
    });
  }

  if (currentUser && !currentUser.kycConfigured) {
    actionItems.push({
      id: "action-3",
      type: "kycNotVerified" as const,
      title: "KYC Verification Pending",
      description: "Complete your KYC to ensure smooth payouts",
      icon: CheckCircle,
      priority: "medium" as const,
      cta: { label: "Check Status", href: "/account" },
    });
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <div className="container mx-auto flex-1 px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Seller Dashboard</h1>
          <p className="text-muted-foreground">Manage your listings, requests, and earnings</p>
        </div>

        {/* Active & Pending Return Verification Section */}
        <Card className="mb-8 border-primary/20 bg-gradient-to-br from-primary/5 to-blue/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-primary" />
              Active Rentals & Returns
            </CardTitle>
            <CardDescription>Tools rented out to buyers and items awaiting verification</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-6 grid grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Currently Rented</p>
                <div className="text-3xl font-bold text-primary">
                  {activeRentals.filter(r => r.status === "BORROWED").length}
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Awaiting Verification</p>
                <div className="text-3xl font-bold text-destructive">
                  {pendingReturnVerifications.length}
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Total Active</p>
                <div className="text-3xl font-bold">
                  {activeRentals.length}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {activeRentals.length === 0 && (
                <div className="text-center py-8">
                  <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                  <p className="text-sm text-muted-foreground">No active rentals or pending verifications</p>
                </div>
              )}
              
              {/* Pending Return Verifications - High Priority */}
              {pendingReturnVerifications.length > 0 && (
                <div id="pending-returns" className="mb-4 p-4 rounded-lg border-2 border-destructive/50 bg-destructive/5">
                  <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-destructive" />
                    Return Verifications Required
                  </h4>
                  <div className="space-y-3">
                    {pendingReturnVerifications.map(rental => (
                      <div key={rental._id || rental.id} className="border border-destructive/30 rounded-lg p-3 bg-white dark:bg-slate-950 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex-1">
                          <h5 className="font-semibold text-sm">{rental.tool?.name || "Unknown Tool"}</h5>
                          <p className="text-xs text-muted-foreground mt-1">
                            Buyer: <span className="font-medium text-foreground">{rental.buyer?.name || "Unknown"}</span>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Period: {new Date(rental.startDate).toLocaleDateString()} → {new Date(rental.endDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Badge variant="destructive">Pending Verification</Badge>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              className="whitespace-nowrap h-8"
                              onClick={() => {
                                setSelectedRentalForReturn(rental);
                                setReturnCheckDialogOpen(true);
                              }}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              Verify
                            </Button>
                            <Button 
                              className="bg-green-600 hover:bg-green-700 text-white text-xs px-2 h-8" 
                              size="sm"
                              onClick={async () => {
                                try {
                                  await rentalsAPI.complete(rental._id || rental.id);
                                  toast({ title: "Success", description: "Rental marked as completed." });
                                  window.location.reload();
                                } catch(err: any) {
                                  toast({ title: "Error", description: err.message, variant: "destructive" });
                                }
                              }}
                            >
                              Quick OK
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Currently Borrowed Rentals */}
              {activeRentals.filter(r => r.status === "BORROWED").map(rental => (
                <div key={rental._id || rental.id} className="border border-border/60 rounded-lg p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm mb-1">{rental.tool?.name || rental.toolName || "Unknown Tool"}</h4>
                      <p className="text-xs text-muted-foreground mb-2">Rented by: <span className="font-medium text-foreground">{rental.buyer?.name || rental.buyerName || "Unknown Buyer"}</span></p>
                      <p className="text-xs text-muted-foreground">Rental Period: {new Date(rental.startDate).toLocaleDateString()} → {new Date(rental.endDate).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300">
                        Active Rental
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Trust Score Card */}
        <Card className="mb-8 border-primary/20 bg-gradient-to-br from-primary/5 to-success/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
              Your Seller Trust Score
            </CardTitle>
            <CardDescription>Based on ratings, response time, and reliability</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-6">
              <div>
                <div className="text-5xl font-bold text-primary">{currentUser?.trustScores.sellerScore}</div>
                <p className="text-sm text-muted-foreground mt-2">/100</p>
              </div>
              <div className="flex-1">
                <div className="w-full bg-muted rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-primary to-success h-3 rounded-full transition-all" 
                    style={{ width: `${currentUser?.trustScores.sellerScore}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground mt-2">
                  <span>Poor</span>
                  <span>Good</span>
                  <span>Excellent</span>
                </div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              ✓ 4.8 avg rating • ✓ 2.5 hrs avg response time • ✓ 98% acceptance rate
            </p>
          </CardContent>
        </Card>

        {/* Action Items */}
        <Card className="mb-8 border-orange-200/30 dark:border-orange-800/30 bg-gradient-to-br from-orange-50/50 dark:from-orange-950/20 to-transparent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              Action Items
            </CardTitle>
            <CardDescription>Things that need your attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {actionItems.map(item => {
                const Icon = item.icon;
                const bgColor = item.priority === "high"
                  ? "bg-red-50 dark:bg-red-950/20 border-red-200/30 dark:border-red-800/30"
                  : "bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200/30 dark:border-yellow-800/30";

                return (
                  <div key={item.id} className={`rounded-lg border p-3 ${bgColor}`}>
                    <div className="flex items-start gap-3">
                      <Icon className={`h-4 w-4 flex-shrink-0 mt-0.5 ${
                        item.priority === "high" ? "text-red-600 dark:text-red-400" : "text-yellow-600 dark:text-yellow-400"
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{item.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2 w-full text-xs h-8"
                      onClick={() => navigate(item.cta.href)}
                    >
                      {item.cta.label}
                      <ArrowRight className="h-3 w-3 ml-1" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity and Inventory Status - Main Dashboard Content */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Recent Activity */}
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="text-base">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activeRentals.length === 0 && (
                  <p className="text-sm text-muted-foreground">No recent activity yet.</p>
                )}
                {activeRentals.slice(0, 4).map((rental: any) => {
                  const statusIcon = {
                    COMPLETED: <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />,
                    RETURNED: <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />,
                    BORROWED: <ShoppingBag className="h-4 w-4 text-blue-600 dark:text-blue-400" />,
                    APPROVED: <Bell className="h-4 w-4 text-blue-600 dark:text-blue-400" />,
                    REQUESTED: <Bell className="h-4 w-4 text-orange-600 dark:text-orange-400" />,
                  }[rental.status] || <Bell className="h-4 w-4 text-muted-foreground" />;
                  const statusBg = {
                    COMPLETED: "bg-green-100 dark:bg-green-950",
                    RETURNED: "bg-yellow-100 dark:bg-yellow-950",
                    BORROWED: "bg-blue-100 dark:bg-blue-950",
                    APPROVED: "bg-blue-100 dark:bg-blue-950",
                    REQUESTED: "bg-orange-100 dark:bg-orange-950",
                  }[rental.status] || "bg-muted";
                  const statusLabel = {
                    COMPLETED: "Rental Completed",
                    RETURNED: "Tool Returned",
                    BORROWED: "Currently Rented",
                    APPROVED: "Rental Approved",
                    REQUESTED: "New Request",
                  }[rental.status] || rental.status;

                  return (
                    <div key={rental._id || rental.id} className="flex items-start gap-3 pb-4 border-b border-border/60 last:border-b-0">
                      <div className={`h-8 w-8 rounded-full ${statusBg} flex items-center justify-center flex-shrink-0`}>
                        {statusIcon}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm">{statusLabel}</p>
                        <p className="text-xs text-muted-foreground">
                          {rental.toolName || rental.tool?.name || "Unknown Tool"} — {rental.buyerName || rental.borrower?.name || "Unknown Buyer"}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">₹{rental.totalPrice}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Inventory Status */}
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="text-base">Inventory Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {myListings.length === 0 && (
                  <p className="text-sm text-muted-foreground">No tools listed yet.</p>
                )}
                {myListings.slice(0, 3).map(listing => {
                  const statusStr = listing.isPaused ? "Paused" : "Active";
                  const availableStr = listing.availability?.isAvailable ? "Available" : "Unavailable";
                  return (
                    <div key={listing._id || listing.id} className="flex items-center justify-between pb-3 border-b border-border/60 last:border-b-0">
                      <div>
                        <p className="font-medium text-sm">{listing.name}</p>
                        <p className="text-xs text-muted-foreground">{availableStr}</p>
                      </div>
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                        statusStr === "Active"
                          ? "bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300"
                          : "bg-gray-100 dark:bg-gray-950 text-gray-700 dark:text-gray-300"
                      }`}>
                        {statusStr}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Footer />

      {/* Return Condition Check Dialog */}
      {selectedRentalForReturn && returnCheckDialogOpen && (
        <ReturnConditionCheck
          rentalId={selectedRentalForReturn._id || selectedRentalForReturn.id}
          ownerName={currentUser?.name || "Owner"}
          borrowerName={selectedRentalForReturn.borrower?.name || "Buyer"}
          toolName={selectedRentalForReturn.tool.name}
          depositAmount={selectedRentalForReturn.amountDeposited || 0}
          onSubmit={handleReturnConditionSubmit}
          onCancel={() => {
            setReturnCheckDialogOpen(false);
            setSelectedRentalForReturn(null);
          }}
        />
      )}
    </div>
  );
};

export default SellerDashboard;
