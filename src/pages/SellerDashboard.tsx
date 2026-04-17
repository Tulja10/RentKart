import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useUser } from "@/context/UserContext";
import { ShoppingBag, Bell, Star, AlertCircle, CheckCircle, ArrowRight } from "lucide-react";
import { dashboardAPI, toolsAPI, requestsAPI, rentalsAPI } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const SellerDashboard = () => {
  const navigate = useNavigate();
  const { currentUser } = useUser();
  const { toast } = useToast();

  const [stats, setStats] = useState<any>(null);
  const [activeRentals, setActiveRentals] = useState<any[]>([]);
  const [myListings, setMyListings] = useState<any[]>([]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, listingsRes, reqsRes] = await Promise.all([
          dashboardAPI.getSeller(),
          toolsAPI.getMyListings(),
          requestsAPI.getReceived()
        ]);
        
        if (dashRes.data) {
          setStats(dashRes.data.stats);
          setActiveRentals(dashRes.data.recentRentals || []);
        }
        if (listingsRes.data) setMyListings(listingsRes.data);
        if (reqsRes.data) {
          setPendingRequests(reqsRes.data.filter((r: any) => r.status === "PENDING"));
        }
      } catch (err) {
        console.error("Failed to load seller dashboard", err);
      }
    };
    if (currentUser?.mode === "seller") {
      fetchData();
    }
  }, [currentUser]);

  // Action items for seller
  const actionItems = [];
  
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

        {/* Active Rentals Section */}
        <Card className="mb-8 border-primary/20 bg-gradient-to-br from-primary/5 to-blue/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-primary" />
              Active Rentals
            </CardTitle>
            <CardDescription>Tools currently rented out to buyers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-6">
              <div className="text-4xl font-bold text-primary">{activeRentals.length}</div>
              <p className="text-sm text-muted-foreground mt-1">Tools currently rented</p>
            </div>
            <div className="space-y-3">
              {activeRentals.length === 0 && (
                <p className="text-sm text-muted-foreground">No active rentals right now.</p>
              )}
              {activeRentals.map(rental => (
                <div key={rental._id || rental.id} className="border border-border/60 rounded-lg p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm mb-1">{rental.tool?.name || "Unknown Tool"}</h4>
                      <p className="text-xs text-muted-foreground mb-2">Rented by: <span className="font-medium text-foreground">{rental.buyer?.name || "Unknown"}</span></p>
                      <p className="text-xs text-muted-foreground">Rental Period: {new Date(rental.startDate).toLocaleDateString()} → {new Date(rental.endDate).toLocaleDateString()}</p>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <div className="px-3 py-1 rounded-full bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300 text-xs font-medium whitespace-nowrap">
                        {rental.status}
                      </div>

                      {rental.status === "RETURNED" && (
                        <div className="flex gap-2">
                          <Button 
                            className="bg-green-600 hover:bg-green-700 text-white text-xs px-2 h-7" 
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
                            Confirm OK
                          </Button>
                          <Button 
                            variant="destructive" 
                            size="sm" 
                            className="text-xs px-2 h-7"
                            onClick={async () => {
                              const dmgNotes = prompt("Enter damage description:");
                              if (!dmgNotes) return;
                              const dmgCostStr = prompt("Enter estimated damage cost (₹):");
                              const dmgCost = Number(dmgCostStr);
                              if (isNaN(dmgCost) || dmgCost <= 0) return;
                              
                              try {
                                await rentalsAPI.reportDamage(rental._id || rental.id, { damageNotes: dmgNotes, damageCost: dmgCost });
                                toast({ title: "Success", description: "Damage reported." });
                                window.location.reload();
                              } catch(err: any) {
                                toast({ title: "Error", description: err.message, variant: "destructive" });
                              }
                            }}
                          >
                            Report Damage
                          </Button>
                        </div>
                      )}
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
                <div className="flex items-start gap-3 pb-4 border-b border-border/60 last:border-b-0">
                  <div className="h-8 w-8 rounded-full bg-green-100 dark:bg-green-950 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-sm">Rental Completed</p>
                    <p className="text-xs text-muted-foreground">Cordless Drill returned by John Buyer</p>
                    <p className="text-xs text-muted-foreground mt-1">2 hours ago</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 pb-4 border-b border-border/60 last:border-b-0">
                  <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-950 flex items-center justify-center flex-shrink-0">
                    <Bell className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-sm">New Request</p>
                    <p className="text-xs text-muted-foreground">Jane requested Extension Ladder</p>
                    <p className="text-xs text-muted-foreground mt-1">1 day ago</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-full bg-yellow-100 dark:bg-yellow-950 flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-sm">Payout Processed</p>
                    <p className="text-xs text-muted-foreground">₹2,450 transferred to your account</p>
                    <p className="text-xs text-muted-foreground mt-1">3 days ago</p>
                  </div>
                </div>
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
    </div>
  );
};

export default SellerDashboard;
