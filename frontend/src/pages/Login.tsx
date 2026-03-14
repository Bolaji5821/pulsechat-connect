import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@/context/UserContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { checkUsernameAvailability, createUser } from "@/api.js";
import { toast } from "sonner";
import { LogIn, UserPlus } from "lucide-react";

const Login = () => {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const { setUsername } = useUser();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (trimmedName.length < 3) return;

    setLoading(true);
    try {
      const isAvailable = await checkUsernameAvailability(trimmedName);
      
      if (mode === "login") {
        if (isAvailable) {
          toast.error("User not found. Please sign up first.");
          setLoading(false);
          return;
        }
        // If it's NOT available, it means the user exists, so we log in
        setUsername(trimmedName);
        navigate("/chat");
      } else {
        // Sign Up mode
        if (!isAvailable) {
          toast.error("Username already taken. Please choose another or login.");
          setLoading(false);
          return;
        }
        await createUser(trimmedName);
        setUsername(trimmedName);
        toast.success("Account created successfully!");
        navigate("/chat");
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black px-4 relative overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img 
          src="/hero.png" 
          alt="Background" 
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-black/60" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-sm relative z-10"
      >
        <Card className="shadow-2xl border border-lime-400/20 bg-black/80 backdrop-blur-md overflow-hidden">
          <div className="flex border-b border-lime-400/10">
            <button
              onClick={() => setMode("login")}
              className={`flex-1 py-3 text-sm font-bold transition-colors flex items-center justify-center gap-2 ${
                mode === "login" ? "bg-lime-400/10 text-lime-400 border-b-2 border-lime-400" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <LogIn className="w-4 h-4" />
              Login
            </button>
            <button
              onClick={() => setMode("signup")}
              className={`flex-1 py-3 text-sm font-bold transition-colors flex items-center justify-center gap-2 ${
                mode === "signup" ? "bg-lime-400/10 text-lime-400 border-b-2 border-lime-400" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <UserPlus className="w-4 h-4" />
              Sign Up
            </button>
          </div>

          <CardHeader className="text-center pb-2">
            <div className="w-16 h-16 rounded-2xl bg-lime-400/10 flex items-center justify-center mx-auto mb-3 border border-lime-400/20 overflow-hidden">
              <img 
                src="/logo.jpg" 
                alt="PulseChat" 
                className="w-full h-full object-cover"
              />
            </div>
            <CardTitle className="text-2xl font-display text-white">
              {mode === "login" ? "Welcome Back" : "Create Account"}
            </CardTitle>
            <CardDescription className="text-gray-400">
              {mode === "login" ? "Enter your username to continue" : "Choose a unique username to join us"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                placeholder="Username"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-12 text-base bg-gray-900 border-lime-400/20 text-white placeholder:text-gray-500 focus:border-lime-400/50"
                autoFocus
                minLength={3}
                disabled={loading}
              />
              <Button 
                type="submit" 
                className="w-full h-12 text-base bg-lime-400 hover:bg-lime-500 text-black font-bold shadow-[0_0_15px_rgba(163,230,53,0.3)]" 
                disabled={name.trim().length < 3 || loading}
              >
                {loading ? "Please wait..." : (mode === "login" ? "Login" : "Create Account")}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default Login;
