import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MessageCircle, Zap, Smartphone, User, Link2, Send } from "lucide-react";
import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.5, ease: "easeOut" as const },
  }),
};

const features = [
  { icon: Zap, title: "Instant Messaging", desc: "Messages delivered in milliseconds with zero lag." },
  { icon: Link2, title: "Real-time WebSocket", desc: "Powered by Socket.io for persistent connections." },
  { icon: Smartphone, title: "Mobile-First UI", desc: "Clean responsive interface built for every screen." },
];

const steps = [
  { num: 1, icon: User, title: "Enter a username", desc: "Pick any name to identify yourself in the chat." },
  { num: 2, icon: Link2, title: "Connect to the chat", desc: "Instantly connect via WebSocket to our server." },
  { num: 3, icon: Send, title: "Send messages instantly", desc: "Type and send — messages appear in real time." },
];

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <section className="bg-hero text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-primary blur-[100px]" />
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full bg-accent blur-[80px]" />
        </div>
        <div className="container relative z-10 py-20 md:py-32 text-center">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-sm font-medium mb-6">
              <MessageCircle className="w-4 h-4" />
              Real-time Chat Demo
            </div>
          </motion.div>
          <motion.h1
            className="text-4xl md:text-6xl font-bold font-display mb-6 leading-tight"
            initial="hidden" animate="visible" variants={fadeUp} custom={1}
          >
            PulseChat – Real-Time
            <br />
            <span className="text-gradient">Messaging</span>
          </motion.h1>
          <motion.p
            className="text-lg md:text-xl max-w-xl mx-auto mb-10 opacity-80"
            initial="hidden" animate="visible" variants={fadeUp} custom={2}
          >
            A fast real-time chat demo powered by React, Socket.io, and Express.
          </motion.p>
          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center"
            initial="hidden" animate="visible" variants={fadeUp} custom={3}
          >
            <Button size="lg" className="shadow-glow text-base px-8" onClick={() => navigate("/login")}>
              Start Chat
            </Button>
            <Button size="lg" variant="outline" className="border-primary/40 text-base px-8 bg-transparent hover:bg-primary/10">
              View Source
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-background">
        <div className="container">
          <motion.h2
            className="text-3xl md:text-4xl font-bold font-display text-center mb-4"
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}
          >
            Features
          </motion.h2>
          <motion.p
            className="text-muted-foreground text-center mb-12 max-w-md mx-auto"
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={1}
          >
            Everything you need for a seamless chat experience.
          </motion.p>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div key={f.title} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i + 1}>
                <Card className="shadow-card hover:shadow-lg transition-shadow border-0 h-full">
                  <CardContent className="p-8 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5">
                      <f.icon className="w-7 h-7 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold font-display mb-2">{f.title}</h3>
                    <p className="text-muted-foreground text-sm">{f.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-secondary/50">
        <div className="container">
          <motion.h2
            className="text-3xl md:text-4xl font-bold font-display text-center mb-12"
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}
          >
            How It Works
          </motion.h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-3xl mx-auto">
            {steps.map((s, i) => (
              <motion.div
                key={s.num}
                className="text-center"
                initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i + 1}
              >
                <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center mx-auto mb-4 text-primary-foreground font-bold text-xl font-display">
                  {s.num}
                </div>
                <h3 className="font-semibold font-display text-lg mb-1">{s.title}</h3>
                <p className="text-muted-foreground text-sm">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-background">
        <div className="container text-center">
          <motion.h2
            className="text-3xl md:text-4xl font-bold font-display mb-6"
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}
          >
            Start chatting now
          </motion.h2>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={1}>
            <Button size="lg" className="shadow-glow text-base px-10" onClick={() => navigate("/login")}>
              Get Started
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 font-display font-semibold text-foreground">
            <MessageCircle className="w-5 h-5 text-primary" />
            PulseChat
          </div>
          <p>© {new Date().getFullYear()} PulseChat. Built with React & Socket.io.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
