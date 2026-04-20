import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Send } from "lucide-react";
import { myRentals, ChatMessage as MockChatMsg } from "@/lib/mockData";
import { rentalsAPI, chatAPI } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/context/UserContext";

interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
}

const Chat = () => {
  const navigate = useNavigate();
  const { currentUser } = useUser();
  const { toast } = useToast();
  const { rentalId } = useParams<{ rentalId: string }>();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [rental, setRental] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchChatData = async () => {
      if (!rentalId) return;
      setLoading(true);

      try {
        // 1. Try to find in mocks first for local testing
        const mockRental = myRentals.find((r) => r.id === rentalId);
        
        if (mockRental) {
          setRental(mockRental);
          if (mockRental.chatMessages) {
            setMessages(mockRental.chatMessages as any);
          }
          setLoading(false);
          return;
        }

        // 2. Otherwise fetch from API
        const rentalRes = await rentalsAPI.getById(rentalId);
        if (rentalRes.data) {
          setRental(rentalRes.data);
          
          // Fetch messages for this rental
          const msgRes = await chatAPI.getMessages(rentalId);
          if (msgRes.data) {
            // Transform API messages to internal format if needed
            const formatted = (msgRes.data as any[]).map(m => ({
              id: m._id || m.id,
              senderId: m.sender?._id === currentUser?.id ? "me" : m.sender?._id,
              senderName: m.sender?.name,
              text: m.text,
              timestamp: new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }));
            setMessages(formatted);
          }
        }
      } catch (err: any) {
        console.error("Chat loading error:", err);
        // Fallback or error handled by UI
      } finally {
        setLoading(false);
      }
    };

    fetchChatData();
  }, [rentalId, currentUser]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (newMessage.trim() && rentalId) {
      const text = newMessage.trim();
      setNewMessage(""); // Clear early for UX

      // Optimistic update
      const tempId = Date.now().toString();
      const newMsg: ChatMessage = {
        id: tempId,
        senderId: "me",
        senderName: "You",
        text: text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, newMsg]);

      try {
        // Only call API if it's not a mock rental
        if (rental && !rental.id?.startsWith('r')) {
          await chatAPI.sendMessage(rentalId, text);
        }
      } catch (err: any) {
        toast({ title: "Error", description: "Failed to send message", variant: "destructive" });
        // Optionally remove optimistic message or show error icon
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="container mx-auto flex-1 px-4 py-8 max-w-2xl flex items-center justify-center">
          <Card className="w-full h-96 flex items-center justify-center border-dashed">
            <div className="text-center">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-muted-foreground">Opening secure chat...</p>
            </div>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  if (!rental) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="container mx-auto flex-1 px-4 py-8 max-w-2xl flex items-center justify-center">
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground mb-4">
                Rental not found
              </p>
              <Button onClick={() => navigate("/my-rentals")}>
                Back to My Rentals
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <div className="container mx-auto flex-1 px-4 py-8 max-w-2xl flex flex-col">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/my-rentals")}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Chat with Owner</h1>
              <p className="text-muted-foreground">
                {rental.tool.owner.name}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Rental: {rental.tool.name}
              </p>
            </div>
          </div>
        </div>

        {/* Chat Card */}
        <Card className="flex flex-col flex-1">
          {/* Messages Container */}
          <CardContent
            className="flex-1 p-6 overflow-y-auto max-h-[400px]"
            ref={scrollRef}
          >
            <div className="space-y-4">
              {messages.length === 0 ? (
                <div className="flex items-center justify-center h-32 text-muted-foreground">
                  <p>No messages yet. Start the conversation!</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.senderId === "me" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                        msg.senderId === "me"
                          ? "bg-blue-500 text-white"
                          : "bg-muted text-foreground"
                      }`}
                    >
                      {msg.senderId !== "me" && (
                        <p className="text-xs font-semibold mb-1 opacity-80">
                          {msg.senderName}
                        </p>
                      )}
                      <p className="text-sm">{msg.text}</p>
                      <p
                        className={`text-xs mt-1 ${
                          msg.senderId === "me"
                            ? "opacity-70"
                            : "text-muted-foreground"
                        }`}
                      >
                        {msg.timestamp}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>

          {/* Message Input */}
          <div className="border-t p-6">
            <div className="flex gap-2">
              <Input
                placeholder="Type your message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1"
              />
              <Button
                onClick={handleSendMessage}
                disabled={!newMessage.trim()}
                size="sm"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <Footer />
    </div>
  );
};

export default Chat;
