import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MessageCircle, Zap, Smartphone, User, Link2, Send, Sparkles, Users, Clock, Shield, Menu, X } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.5, ease: "easeOut" as const },
  }),
};

const features = [
  { icon: Zap, title: "Lightning Fast", desc: "Messages delivered in milliseconds with zero latency." },
  { icon: Users, title: "Real-time Sync", desc: "Instant message synchronization across all connected users." },
  { icon: Shield, title: "Secure Connection", desc: "WebSocket encryption ensures your conversations stay private." },
  { icon: Smartphone, title: "Responsive Design", desc: "Flawless experience on desktop, tablet, and mobile." },
  { icon: Clock, title: "Message History", desc: "Never lose your conversation history with persistent storage." },
  { icon: Sparkles, title: "Modern UI", desc: "Clean, intuitive interface built with Tailwind CSS and shadcn/ui." },
];

const steps = [
  { num: 1, icon: User, title: "Enter a username", desc: "Pick any name to identify yourself in the chat." },
  { num: 2, icon: Link2, title: "Connect instantly", desc: "WebSocket connection establishes in milliseconds." },
  { num: 3, icon: Send, title: "Start chatting", desc: "Type and send — messages appear in real time." },
];

const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    setIsMenuOpen(false);
  };

  return (
    <nav className="fixed top-0 w-full bg-black/80 backdrop-blur-md border-b border-lime-400/20 z-50">
      <div className="container flex items-center justify-between py-4">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <img 
            src="/logo.jpg" 
            alt="PulseChat" 
            className="h-8 w-8 rounded-lg object-cover"
          />
          <span className="font-display font-bold text-xl text-lime-400">
            PulseChat
          </span>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <button onClick={() => scrollToSection("features")} className="text-gray-300 hover:text-lime-400 transition-colors">Features</button>
          <button onClick={() => scrollToSection("how-it-works")} className="text-gray-300 hover:text-lime-400 transition-colors">How It Works</button>
          <Button 
            variant="outline" 
            className="border-lime-400 text-lime-400 bg-transparent hover:bg-lime-400 hover:text-black transition-all"
            onClick={() => navigate("/login")}
          >
            Start Chatting
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <button 
          className="md:hidden p-2 text-gray-300 hover:text-lime-400"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden bg-black border-t border-lime-400/20">
          <div className="container py-4 flex flex-col gap-4">
            <button onClick={() => scrollToSection("features")} className="text-left text-gray-300 hover:text-lime-400 py-2">Features</button>
            <button onClick={() => scrollToSection("how-it-works")} className="text-left text-gray-300 hover:text-lime-400 py-2">How It Works</button>
            <Button 
              className="bg-lime-400 hover:bg-lime-500 text-black border-0 mt-2 font-bold"
              onClick={() => {
                navigate("/login");
                setIsMenuOpen(false);
              }}
            >
              Start Chatting
            </Button>
          </div>
        </div>
      )}
    </nav>
  );
};

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-black">
      <Navigation />
      {/* Hero */}
      <section className="relative overflow-hidden bg-black text-white min-h-[80vh] flex items-center">
        {/* Hero image background */}
        <div className="absolute inset-0 z-0">
          <img 
            src="/hero.png" 
            alt="Hero Background" 
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-black/60" />
        </div>
        
        {/* Grid pattern with neon effect */}
        <div className="absolute inset-0 bg-grid-lime-400/10 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />
        
        <div className="container relative z-10 py-24 md:py-32 lg:py-40 text-center">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
        
          </motion.div>
          
          <motion.h1
            className="text-5xl md:text-7xl lg:text-8xl font-bold font-display mb-6 leading-tight text-white"
            initial="hidden" animate="visible" variants={fadeUp} custom={1}
          >
            Connect
            <br />
            <span className="text-lime-400 drop-shadow-[0_0_15px_rgba(163,230,53,0.5)]">
              Instantly
            </span>
          </motion.h1>
          
          <motion.p
            className="text-xl md:text-2xl max-w-2xl mx-auto mb-10 text-gray-300 font-light"
            initial="hidden" animate="visible" variants={fadeUp} custom={2}
          >
            Experience seamless real-time messaging with cutting-edge technology. 
            Built for the future of communication.
          </motion.p>
          
          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            initial="hidden" animate="visible" variants={fadeUp} custom={3}
          >
            <Button 
              size="lg" 
              className="shadow-[0_0_20px_rgba(163,230,53,0.3)] hover:shadow-[0_0_30px_rgba(163,230,53,0.5)] text-base px-8 py-6 text-lg bg-lime-400 hover:bg-lime-500 text-black border-0 font-bold transition-all" 
              onClick={() => navigate("/login")}
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Start Chatting Now
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="border-lime-400 text-lime-400 bg-transparent hover:bg-lime-400 hover:text-black backdrop-blur-sm text-base px-8 py-6 text-lg transition-all"
            >
              View Source Code
            </Button>
          </motion.div>
          
          {/* Stats with neon glow */}
          <motion.div 
            className="grid grid-cols-3 gap-8 max-w-2xl mx-auto mt-16 pt-8 border-t border-lime-400/20"
            initial="hidden" animate="visible" variants={fadeUp} custom={4}
          >
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-lime-400 mb-2 drop-shadow-[0_0_10px_rgba(163,230,53,0.3)]">
                <span className="countup" data-target="1000">0</span>ms
              </div>
              <div className="text-sm text-lime-400 uppercase tracking-wide font-medium">Message Delay</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-white mb-2">
                <span className="countup" data-target="99.9">99.9</span>%
              </div>
              <div className="text-sm text-gray-400 uppercase tracking-wide">Uptime</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-lime-400 mb-2 drop-shadow-[0_0_10px_rgba(163,230,53,0.3)]">
                <span className="countup" data-target="256">256</span>bit
              </div>
              <div className="text-sm text-lime-400 uppercase tracking-wide font-medium">Encryption</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-black">
        <div className="container">
          <motion.div
            className="text-center mb-16"
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}
          >
            <motion.h2
              className="text-4xl md:text-5xl font-bold font-display mb-4 text-white"
              variants={fadeUp} custom={1}
            >
              Powerful <span className="text-lime-400">Features</span>
            </motion.h2>
            <motion.p
              className="text-xl text-gray-400 max-w-2xl mx-auto"
              variants={fadeUp} custom={2}
            >
              Everything you need for a seamless, modern chat experience
            </motion.p>
          </motion.div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <motion.div 
                key={f.title} 
                initial="hidden" 
                whileInView="visible" 
                viewport={{ once: true }} 
                variants={fadeUp} 
                custom={i + 3}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="shadow-lg hover:shadow-lime-400/10 transition-all duration-300 border border-gray-800 bg-gray-900/50 h-full group hover:border-lime-400/50">
                  <CardContent className="p-8 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-lime-400 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-lime-400/20">
                      <f.icon className="w-8 h-8 text-black" />
                    </div>
                    <h3 className="text-xl font-semibold font-display mb-3 text-white">{f.title}</h3>
                    <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-black relative overflow-hidden">
        {/* Neon background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-1/3 left-1/4 w-64 h-64 bg-lime-400/5 rounded-full blur-[80px]" />
          <div className="absolute bottom-1/4 right-1/3 w-48 h-48 bg-lime-400/5 rounded-full blur-[60px]" />
        </div>
        
        <div className="container relative z-10">
          <motion.h2
            className="text-3xl md:text-4xl font-bold font-display text-center mb-12 text-white"
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}
          >
            How It <span className="text-lime-400">Works</span>
          </motion.h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            {steps.map((s, i) => (
              <motion.div
                key={s.num}
                className="text-center group"
                initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i + 1}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.2 }}
              >
                <div className="w-16 h-16 rounded-full bg-lime-400 flex items-center justify-center mx-auto mb-6 text-black font-bold text-xl font-display shadow-lg shadow-lime-400/20 group-hover:shadow-lime-400/40 transition-all duration-300">
                  {s.num}
                </div>
                <h3 className="font-semibold font-display text-lg mb-2 text-white">{s.title}</h3>
                <p className="text-gray-400 text-sm">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-black relative overflow-hidden">
        {/* Neon background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-lime-400/5 rounded-full blur-[100px]" />
          <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-lime-400/5 rounded-full blur-[80px]" />
        </div>
        
        {/* Grid pattern */}
        <div className="absolute inset-0 bg-grid-lime-400/5 [mask-image:radial-gradient(ellipse_at_center,transparent_30%,black)]" />
        
        <div className="container text-center relative z-10">
          <motion.h2
            className="text-4xl md:text-5xl font-bold font-display mb-8 text-white"
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}
          >
            Ready to <span className="text-lime-400">Connect?</span>
          </motion.h2>
          <motion.p
            className="text-xl text-gray-300 max-w-2xl mx-auto mb-10"
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={1}
          >
            Join the future of real-time communication. Experience lightning-fast messaging with zero latency.
          </motion.p>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={2}>
            <Button 
              size="lg" 
              className="shadow-[0_0_20px_rgba(163,230,53,0.3)] hover:shadow-[0_0_30px_rgba(163,230,53,0.5)] text-base px-12 py-7 text-lg bg-lime-400 hover:bg-lime-500 text-black border-0 font-bold transition-all" 
              onClick={() => navigate("/login")}
            >
              <MessageCircle className="w-6 h-6 mr-3" />
              Start Chatting Now
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-black border-t border-lime-400/20">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-3 font-display font-semibold text-lime-400">
            <img 
              src="/logo.jpg" 
              alt="PulseChat" 
              className="h-6 w-6 rounded-md object-cover"
            />
            <span className="text-lime-400">
              PulseChat
            </span>
          </div>
          <p className="text-gray-400">© {new Date().getFullYear()} PulseChat. Built with React & Socket.io.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
