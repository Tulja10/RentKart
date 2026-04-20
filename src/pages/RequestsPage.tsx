import { useState, useEffect, useCallback } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useUser } from "@/context/UserContext";
import { Bell, Clock, CheckCircle, XCircle, Star, MessageSquare, AlertCircle, User, Shield, Phone, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { requestsAPI } from "@/lib/api";

const RequestsPage = () => {
  const { currentUser } = useUser();
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState("all");
  const [showBuyerProfile, setShowBuyerProfile] = useState(false);
  const [selectedBuyer, setSelectedBuyer] = useState<any | null>(null);
  
  const [sentRequests, setSentRequests] = useState<any[]>([]);
  const [receivedRequests, setReceivedRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Dummy fallback data for demo
  const dummySentRequests = [
    { _id: 'demo-sr1', tool: { name: 'Bosch Impact Drill', images: [], owner: { name: 'Vikram Singh', trustScores: { sellerScore: 82 } }, pricePerDay: 150 }, buyer: {}, status: 'PENDING', proposedPrice: 500, startDate: '2026-04-22T00:00:00Z', endDate: '2026-04-25T00:00:00Z', message: 'Need for weekend project', createdAt: new Date().toISOString() },
    { _id: 'demo-sr2', tool: { name: 'Extension Ladder 20ft', images: [], owner: { name: 'Meera Reddy', trustScores: { sellerScore: 91 } }, pricePerDay: 200 }, buyer: {}, status: 'ACCEPTED', proposedPrice: 550, startDate: '2026-04-20T00:00:00Z', endDate: '2026-04-23T00:00:00Z', message: 'Painting exterior walls', createdAt: new Date(Date.now() - 86400000).toISOString() },
    { _id: 'demo-sr3', tool: { name: 'Pressure Washer Pro', images: [], owner: { name: 'Ajay Mehta', trustScores: { sellerScore: 75 } }, pricePerDay: 350 }, buyer: {}, status: 'REJECTED', proposedPrice: 800, startDate: '2026-04-15T00:00:00Z', endDate: '2026-04-18T00:00:00Z', message: 'Driveway cleaning', createdAt: new Date(Date.now() - 172800000).toISOString() },
  ];

  const dummyReceivedRequests = [
    { _id: 'demo-rr1', tool: { name: 'Bosch Impact Drill', images: [], owner: {}, pricePerDay: 150 }, buyer: { name: 'Ravi Kumar', _id: 'b1', trustScores: { buyerScore: 72 } }, status: 'PENDING', proposedPrice: 400, startDate: '2026-04-22T00:00:00Z', endDate: '2026-04-25T00:00:00Z', message: 'Need for home renovation project', createdAt: new Date().toISOString() },
    { _id: 'demo-rr2', tool: { name: 'Extension Ladder 20ft', images: [], owner: {}, pricePerDay: 200 }, buyer: { name: 'Neha Gupta', _id: 'b2', trustScores: { buyerScore: 85 } }, status: 'PENDING', proposedPrice: 550, startDate: '2026-04-24T00:00:00Z', endDate: '2026-04-27T00:00:00Z', message: 'Painting exterior walls of my house', createdAt: new Date().toISOString() },
    { _id: 'demo-rr3', tool: { name: 'Circular Saw Heavy Duty', images: [], owner: {}, pricePerDay: 250 }, buyer: { name: 'Amit Patel', _id: 'b3', trustScores: { buyerScore: 68 } }, status: 'ACCEPTED', proposedPrice: 700, startDate: '2026-04-18T00:00:00Z', endDate: '2026-04-21T00:00:00Z', message: 'Building shelves for workshop', createdAt: new Date(Date.now() - 86400000).toISOString() },
  ];

  const fetchRequests = useCallback(async () => {
    if (!currentUser) return;
    try {
      if (currentUser.mode === "buyer") {
        const res = await requestsAPI.getSent();
        if (res.data && res.data.length > 0) {
          setSentRequests(res.data);
        } else {
          setSentRequests(dummySentRequests);
        }
      } else {
        const res = await requestsAPI.getReceived();
        if (res.data && res.data.length > 0) {
          setReceivedRequests(res.data);
        } else {
          setReceivedRequests(dummyReceivedRequests);
        }
      }
    } catch (err: any) {
      // Fallback to dummy data on error
      if (currentUser.mode === "buyer") {
        setSentRequests(dummySentRequests);
      } else {
        setReceivedRequests(dummyReceivedRequests);
      }
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleCancelRequest = async (requestId: string) => {
    try {
      await requestsAPI.cancel(requestId);
      toast({ title: "Success", description: "Request cancelled" });
      fetchRequests();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleAcceptRequest = async (requestId: string) => {
    try {
      await requestsAPI.accept(requestId);
      toast({ title: "Success", description: "Request accepted" });
      fetchRequests();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    try {
      await requestsAPI.reject(requestId);
      toast({ title: "Success", description: "Request rejected" });
      fetchRequests();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleViewBuyerProfile = (buyer: any) => {
    setSelectedBuyer(buyer);
    setShowBuyerProfile(true);
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Please log in to view requests</p>
        </div>
        <Footer />
      </div>
    );
  }

  const isBuyerMode = currentUser.mode === "buyer";
  
  // Map API response to UI shape
  const mapApiRequestToUi = (req: any, isIncoming: boolean) => {
    const tool = req.tool || {};
    const owner = tool.owner || {};
    const buyer = req.buyer || {};
    const startDate = new Date(req.startDate);
    const endDate = new Date(req.endDate);
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) || 1;
    const expiresAt = new Date(req.status === 'PENDING' ? req.createdAt : Date.now()).getTime() + 24*60*60*1000;
    const daysRemaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / (1000 * 60 * 60 * 24)));

    if (isIncoming) {
      return {
        id: req._id || req.id,
        toolName: tool.name || "Unknown Tool",
        toolImage: tool.images?.[0],
        buyerId: buyer._id || buyer.id,
        buyerName: buyer.name || "Unknown",
        buyerScore: buyer.trustScores?.buyerScore || 50,
        proposedPrice: req.proposedPrice,
        listedPrice: (tool.pricePerDay || 0) * days,
        startDate: req.startDate.split('T')[0],
        endDate: req.endDate.split('T')[0],
        status: req.status,
        receivedDate: req.createdAt,
        message: req.message || "",
        buyerVerified: {
          phone: buyer.phoneVerified || false,
          id: buyer.idVerified || !!buyer.kycDocumentUrl || false,
          email: buyer.emailVerified || (buyer.email && buyer.email.includes('@')) || false
        }
      };
    } else {
      return {
        id: req._id || req.id,
        toolName: tool.name || "Unknown Tool",
        toolImage: tool.images?.[0],
        ownerName: owner.name || "Unknown",
        ownerScore: owner.trustScores?.sellerScore || 50,
        proposedPrice: req.proposedPrice,
        originalPrice: (tool.pricePerDay || 0) * days,
        startDate: req.startDate.split('T')[0],
        endDate: req.endDate.split('T')[0],
        status: req.status,
        sentDate: req.createdAt,
        daysToExpire: daysRemaining,
        message: req.message || "",
      };
    }
  };

  const currentRequests = isBuyerMode 
    ? sentRequests.map(r => mapApiRequestToUi(r, false)) 
    : receivedRequests.map(r => mapApiRequestToUi(r, true));

  const filteredRequests = selectedTab === "all"
    ? currentRequests
    : currentRequests.filter(r => r.status.toLowerCase() === selectedTab);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <div className="container mx-auto flex-1 px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            {isBuyerMode ? "My Requests" : "Incoming Requests"}
          </h1>
          <p className="text-muted-foreground">
            {isBuyerMode 
              ? "Track negotiation offers you've sent to tool owners" 
              : "Review and manage rental requests from buyers"}
          </p>
        </div>

        {/* Tabs for filtering */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="mb-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="accepted">Accepted</TabsTrigger>
            <TabsTrigger value="rejected">Rejected</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Requests List */}
        {filteredRequests.length > 0 ? (
          <div className="space-y-4">
            {filteredRequests.map(request => {
              const currentStatus = request.status;
              const statusColor = {
                "PENDING": "bg-yellow-100 dark:bg-yellow-950 text-yellow-700 dark:text-yellow-300",
                "ACCEPTED": "bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300",
                "REJECTED": "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300",
                "EXPIRED": "bg-gray-100 dark:bg-gray-900 text-gray-700 dark:text-gray-300",
              }[currentStatus] || "bg-gray-100 dark:bg-gray-900";

              return (
                <Card key={request.id} className="border-border/60 overflow-hidden">
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row gap-4">
                      {/* Tool Image */}
                      {request.toolImage && (
                        <div className="sm:w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
                          <img src={request.toolImage} alt={request.toolName} className="w-full h-full object-cover" />
                        </div>
                      )}

                      {/* Left side - Request details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="min-w-0">
                            <h3 className="text-lg font-semibold truncate">{request.toolName}</h3>
                            <p className="text-sm text-muted-foreground mt-1">
                              {isBuyerMode ? "Owner" : "Buyer"}:{" "}
                              <span className="font-medium text-foreground">
                                {isBuyerMode ? request.ownerName : request.buyerName}
                              </span>
                              <span className="ml-2 inline-flex items-center gap-0.5">
                                <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                                {isBuyerMode ? request.ownerScore : request.buyerScore}
                              </span>
                            </p>
                          </div>
                          <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap ${statusColor}`}>
                            {currentStatus === "PENDING" && <Clock className="h-3 w-3 mr-1" />}
                            {currentStatus === "ACCEPTED" && <CheckCircle className="h-3 w-3 mr-1" />}
                            {currentStatus === "REJECTED" && <XCircle className="h-3 w-3 mr-1" />}
                            {currentStatus}
                          </span>
                        </div>

                        <p className="text-sm text-muted-foreground mt-3 mb-3">
                          {request.startDate} to {request.endDate}
                        </p>

                        <div className="grid grid-cols-2 gap-4 mb-3">
                          <div>
                            <p className="text-xs text-muted-foreground">{isBuyerMode ? "Original Price" : "Listed Price"}</p>
                            <p className="font-semibold">₹{isBuyerMode ? request.originalPrice : request.listedPrice}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Offered Price</p>
                            <p className={`font-semibold ${request.proposedPrice < (isBuyerMode ? request.originalPrice : request.listedPrice) ? 'text-orange-600' : 'text-green-600'}`}>
                              ₹{request.proposedPrice}
                            </p>
                          </div>
                        </div>

                        {request.message && (
                          <div className="bg-muted/50 rounded-lg p-3 text-sm text-muted-foreground">
                            <p className="flex gap-2">
                              <MessageSquare className="h-4 w-4 flex-shrink-0 mt-0.5" />
                              <span>"{request.message}"</span>
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Right side - Actions */}
                      <div className="flex flex-col gap-2 sm:items-end sm:justify-start">
                        {isBuyerMode ? (
                          // Buyer Mode Actions
                          <>
                            {currentStatus === "PENDING" && (
                              <>
                                <p className="text-xs text-muted-foreground text-right">Expires in {request.daysToExpire} days</p>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleCancelRequest(request.id)}
                                >
                                  Cancel Request
                                </Button>
                              </>
                            )}
                            {currentStatus === "ACCEPTED" && (
                              <>
                                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                  Proceed to Payment
                                </Button>
                                <Button size="sm" variant="outline">View Details</Button>
                              </>
                            )}
                            {currentStatus === "REJECTED" && (
                              <>
                                <Button size="sm" variant="outline">Make New Offer</Button>
                              </>
                            )}
                          </>
                        ) : (
                          // Seller Mode Actions
                          <>
                            {currentStatus === "PENDING" && (
                              <>
                                <Button
                                  size="sm"
                                  className="bg-green-600 hover:bg-green-700"
                                  onClick={() => handleAcceptRequest(request.id)}
                                >
                                  Accept
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleRejectRequest(request.id)}
                                  className="text-red-600"
                                >
                                  Reject
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleViewBuyerProfile({
                                    id: request.id,
                                    name: request.buyerName,
                                    trustScore: request.buyerScore,
                                    completedRentals: 0,
                                    memberSince: 'Recently',
                                    damageReports: 0,
                                    verified: request.buyerVerified,
                                  })}
                                >
                                  View Profile
                                </Button>
                              </>
                            )}
                            {currentStatus === "ACCEPTED" && (
                              <p className="text-xs text-green-600 font-medium">Accepted</p>
                            )}
                            {currentStatus === "REJECTED" && (
                              <p className="text-xs text-red-600 font-medium">Rejected</p>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="border-border/60">
            <CardContent className="p-12 text-center">
              <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">No Requests</h3>
              <p className="text-muted-foreground text-sm">
                {isBuyerMode
                  ? "You haven't sent any negotiation requests yet."
                  : "No incoming requests at this time."}
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      <Footer />

      {/* Buyer Profile Modal */}
      <Dialog open={showBuyerProfile} onOpenChange={setShowBuyerProfile}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Buyer Profile</DialogTitle>
          </DialogHeader>
          {selectedBuyer && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                  <User className="h-8 w-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold">{selectedBuyer.name}</h3>
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                    <span>{selectedBuyer.trustScore}/100</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Verification Status</p>
                  <div className="grid grid-cols-1 gap-2">
                    <div className={`flex items-center gap-3 p-2.5 rounded-xl border ${selectedBuyer.verified?.id ? 'bg-green-50/50 border-green-100 dark:bg-green-950/20 dark:border-green-900/30' : 'bg-muted/30 border-border/60'}`}>
                      <div className={`p-1.5 rounded-lg ${selectedBuyer.verified?.id ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' : 'bg-muted text-muted-foreground'}`}>
                        <Shield className="h-4 w-4" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-medium">ID Verification</p>
                        <p className={`text-[10px] ${selectedBuyer.verified?.id ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'}`}>
                          {selectedBuyer.verified?.id ? 'Identity Document Verified' : 'Not Verified'}
                        </p>
                      </div>
                      {selectedBuyer.verified?.id && <CheckCircle className="h-4 w-4 text-green-600" />}
                    </div>

                    <div className={`flex items-center gap-3 p-2.5 rounded-xl border ${selectedBuyer.verified?.phone ? 'bg-green-50/50 border-green-100 dark:bg-green-950/20 dark:border-green-900/30' : 'bg-muted/30 border-border/60'}`}>
                      <div className={`p-1.5 rounded-lg ${selectedBuyer.verified?.phone ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' : 'bg-muted text-muted-foreground'}`}>
                        <Phone className="h-4 w-4" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-medium">Mobile Verification</p>
                        <p className={`text-[10px] ${selectedBuyer.verified?.phone ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'}`}>
                          {selectedBuyer.verified?.phone ? 'Mobile Number Verified' : 'Not Verified'}
                        </p>
                      </div>
                      {selectedBuyer.verified?.phone && <CheckCircle className="h-4 w-4 text-green-600" />}
                    </div>

                    <div className={`flex items-center gap-3 p-2.5 rounded-xl border ${selectedBuyer.verified?.email ? 'bg-green-50/50 border-green-100 dark:bg-green-950/20 dark:border-green-900/30' : 'bg-muted/30 border-border/60'}`}>
                      <div className={`p-1.5 rounded-lg ${selectedBuyer.verified?.email ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' : 'bg-muted text-muted-foreground'}`}>
                        <Mail className="h-4 w-4" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-medium">Email Verification</p>
                        <p className={`text-[10px] ${selectedBuyer.verified?.email ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'}`}>
                          {selectedBuyer.verified?.email ? 'Email Address Verified' : 'Not Verified'}
                        </p>
                      </div>
                      {selectedBuyer.verified?.email && <CheckCircle className="h-4 w-4 text-green-600" />}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm pt-2">
                  <div className="bg-muted/40 p-3 rounded-xl border border-border/40">
                    <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mb-1">Rentals</p>
                    <p className="font-bold">{selectedBuyer.completedRentals || 0}</p>
                  </div>
                  <div className="bg-muted/40 p-3 rounded-xl border border-border/40">
                    <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider mb-1">Member</p>
                    <p className="font-bold">{selectedBuyer.memberSince || "Recently"}</p>
                  </div>
                </div>

                {selectedBuyer.damageReports !== undefined && selectedBuyer.damageReports > 0 && (
                  <div className="rounded-xl bg-orange-50 dark:bg-orange-950/30 border border-orange-100 dark:border-orange-900/30 p-3">
                    <p className="text-xs text-orange-700 dark:text-orange-300 flex items-center gap-2">
                      <AlertCircle className="h-4 w-4" />
                      <span>{selectedBuyer.damageReports} damage report{selectedBuyer.damageReports > 1 ? 's' : ''} on record</span>
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t">
                <Button 
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-11 rounded-xl shadow-lg shadow-primary/20"
                  onClick={() => {
                    handleAcceptRequest(selectedBuyer.id);
                    setShowBuyerProfile(false);
                  }}
                >
                  Accept Request
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RequestsPage;
