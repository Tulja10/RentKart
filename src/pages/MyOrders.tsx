import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, MessageSquare, Archive, ChevronDown, ChevronUp } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { myRentals, rentalRatings } from "@/lib/mockData";
import { ConditionLog } from "@/components/ConditionLog";
import { rentalsAPI, reviewsAPI } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const MyOrders = () => {
  const navigate = useNavigate();
  const { currentUser } = useUser();
  const { toast } = useToast();
  const [expandedReviewId, setExpandedReviewId] = useState<string | null>(null);
  const [expandedConditionLog, setExpandedConditionLog] = useState<string | null>(null);
  const [pastRentals, setPastRentals] = useState<any[]>([]);
  const [rentalReviews, setRentalReviews] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!currentUser) return;
      try {
        const res = await rentalsAPI.getMyRentals();
        if (res.data) {
          // Filter for completed/returned rentals
          const completed = res.data.filter((r: any) =>
            r.status === "COMPLETED" || r.status === "RETURNED" || r.status === "DAMAGED"
          );
          setPastRentals(completed);
        } else {
          // Fallback to mock for completed items
          const mockCompleted = myRentals.filter(r => 
            r.status === "RETURNED" || r.status === "COMPLETED"
          );
          setPastRentals(mockCompleted);
        }
      } catch (err) {
        console.error("Failed to load rental history", err);
        // Fallback to mock
        const mockCompleted = myRentals.filter(r => 
          r.status === "RETURNED" || r.status === "COMPLETED"
        );
        setPastRentals(mockCompleted);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [currentUser]);

  // Calculate stats
  const totalSpent = pastRentals.reduce((sum, r) => sum + (r.totalPrice || r.price || 0), 0);

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`h-4 w-4 ${i < Math.round(rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
          />
        ))}
        <span className="text-sm font-medium ml-2">{rating.toFixed(1)}</span>
      </div>
    );
  };

  // Helper to get tool info from rental
  const getToolName = (rental: any) => rental.tool?.name || rental.toolName || "Unknown Tool";
  const getToolLocation = (rental: any) => rental.tool?.location || rental.location || "";
  const getOwnerName = (rental: any) => rental.tool?.owner?.name || rental.seller?.name || "Unknown";
  const getOwnerScore = (rental: any) => rental.tool?.owner?.trustScore || rental.tool?.owner?.trustScores?.sellerScore || 0;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <div className="container mx-auto flex-1 px-4 py-8 max-w-5xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">My History</h1>
          <p className="text-muted-foreground">View rental history and manage reviews</p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-3 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Rentals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{pastRentals.length}</div>
              <p className="text-xs text-muted-foreground mt-1">Completed rentals</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Spent</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">₹{totalSpent.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">All time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" /> Completed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{pastRentals.filter(r => r.status === "COMPLETED").length}</div>
              <p className="text-xs text-muted-foreground mt-1">Successfully completed</p>
            </CardContent>
          </Card>
        </div>

        {/* Orders List */}
        {isLoading ? (
          <Card className="text-center py-16">
            <CardContent>
              <p className="text-muted-foreground">Loading rental history...</p>
            </CardContent>
          </Card>
        ) : pastRentals.length > 0 ? (
          <div className="space-y-4">
            {pastRentals.map(rental => {
              const rentalId = rental._id || rental.id;
              return (
                <Card key={rentalId} className="overflow-hidden border-border/60">
                  <CardContent className="p-6">
                    {/* Main Order Info */}
                    <div className="grid md:grid-cols-4 gap-4 mb-4">
                      {/* Tool Info */}
                      <div>
                        <h3 className="font-semibold text-base mb-1">{getToolName(rental)}</h3>
                        <p className="text-xs text-muted-foreground">{getToolLocation(rental)}</p>
                        <p className="text-sm font-medium text-primary mt-2">₹{rental.totalPrice || rental.price}</p>
                      </div>

                      {/* Dates */}
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Rental Period</p>
                        <p className="text-sm font-medium">
                          {new Date(rental.startDate).toLocaleDateString()} to{" "}
                          {new Date(rental.endDate).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">
                          {Math.ceil((new Date(rental.endDate).getTime() - new Date(rental.startDate).getTime()) / (1000 * 60 * 60 * 24))} days
                        </p>
                      </div>

                      {/* Owner */}
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Owner</p>
                        <p className="text-sm font-medium">{getOwnerName(rental)}</p>
                        <div className="flex items-center gap-1 mt-1">
                          {[...Array(5)].map((_, i) => (
                            <span key={i} className={`text-xs ${i < Math.round(getOwnerScore(rental) / 20) ? "text-yellow-500" : "text-gray-300"}`}>★</span>
                          ))}
                          <span className="text-xs text-muted-foreground ml-1">
                            {getOwnerScore(rental)}
                          </span>
                        </div>
                      </div>

                      {/* Status */}
                      <div className="flex flex-col justify-between gap-3">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Rental Status</p>
                          <p className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            rental.status === "COMPLETED"
                              ? "bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300"
                              : rental.status === "DAMAGED"
                              ? "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300"
                              : "bg-yellow-100 dark:bg-yellow-950 text-yellow-700 dark:text-yellow-300"
                          }`}>
                            {rental.status}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Deposit Status</p>
                          <p className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            rental.depositStatus === "RELEASED"
                              ? "bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300"
                              : "bg-yellow-100 dark:bg-yellow-950 text-yellow-700 dark:text-yellow-300"
                          }`}>
                            {rental.depositStatus === "RELEASED" ? "Deposit Released" : "Deposit Pending"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Review Section */}
                    <div className="border-t border-border/50 pt-4 mt-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-sm font-medium mb-1">
                            {rental.status === "COMPLETED" ? "Rental completed successfully" : `Status: ${rental.status}`}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {rental.completedAt 
                              ? `Completed on ${new Date(rental.completedAt).toLocaleDateString()}`
                              : `Returned on ${new Date(rental.returnedAt || rental.endDate).toLocaleDateString()}`
                            }
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex items-center gap-2 flex-shrink-0"
                          onClick={() => navigate(`/tools/${rental.tool?._id || rental.tool?.id || ''}`)}
                        >
                          View Tool
                        </Button>
                      </div>
                    </div>

                    {/* Condition Verification Log */}
                    <div className="border-t border-border/50 pt-4 mt-4">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs font-medium flex items-center gap-2"
                        onClick={() => setExpandedConditionLog(expandedConditionLog === rentalId ? null : rentalId)}
                      >
                        {expandedConditionLog === rentalId ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                        Condition Verification Details
                      </Button>

                      {expandedConditionLog === rentalId && (
                        <div className="mt-4">
                          <ConditionLog
                            pickupCondition={rental.pickupCondition}
                            returnCondition={rental.returnCondition}
                            depositDeductionPercent={rental.depositDeduction?.percentage}
                            depositAmount={rental.amountDeposited}
                          />
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="text-center py-16">
            <CardContent>
              <div className="flex flex-col items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                  <Archive className="h-8 w-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">No Past Rentals</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Your completed rental history will appear here. Start renting tools today!
                  </p>
                </div>
                <Button onClick={() => navigate("/browse")} variant="default">
                  Browse Tools
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default MyOrders;
