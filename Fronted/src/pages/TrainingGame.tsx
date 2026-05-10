import { useState, useEffect } from "react";
import { Brain, Target, Shield, Trophy, Timer, AlertCircle, CheckCircle2, XCircle, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const levels = [
  {
    title: "The Checkout Trap",
    description: "Identify the word that creates artificial urgency.",
    snippet: "Hurry! Use this coupon within 2:00 or lose it forever!",
    target: "Hurry!",
    explanation: "Artificial urgency is a common dark pattern used to bypass rational decision-making."
  },
  {
    title: "The Subscription Maze",
    description: "Find the hidden cost indicator.",
    snippet: "Basic Plan - $0.00/mo *Surcharge of $15/month for taxes and handling applies.",
    target: "Surcharge",
    explanation: "Hidden costs often hide behind asterisks or in fine print near the price tag."
  },
  {
    title: "The Guilt Trip",
    description: "Identify the confirmshaming trigger.",
    snippet: "No thanks, I prefer paying full price for items.",
    target: "prefer paying full price",
    explanation: "Confirmshaming uses guilt to manipulate the user into selecting a specific choice."
  },
  {
    title: "The Fake Scarcity",
    description: "Find the scarcity trigger.",
    snippet: "Only 2 rooms left at this price! Book now!",
    target: "Only 2 rooms left",
    explanation: "Fake scarcity creates a sense of competition to speed up the purchase process."
  }
];

export default function TrainingGame() {
  const [currentLevel, setCurrentLevel] = useState(0);
  const [gameState, setGameState] = useState<"intro" | "playing" | "result" | "end">("intro");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);

  useEffect(() => {
    let timer: any;
    if (gameState === "playing" && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0 && gameState === "playing") {
      handleComplete(null);
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  const handleStart = () => {
    setGameState("playing");
    setTimeLeft(10);
    setSelectedWord(null);
  };

  const handleComplete = (word: string | null) => {
    setSelectedWord(word);
    const isCorrect = word?.includes(levels[currentLevel].target) || levels[currentLevel].target.includes(word || "");
    if (isCorrect) setScore(prev => prev + 1);
    setGameState("result");
  };

  const nextLevel = () => {
    if (currentLevel < levels.length - 1) {
      setCurrentLevel(prev => prev + 1);
      handleStart();
    } else {
      setGameState("end");
    }
  };

  if (gameState === "intro") {
    return (
      <div className="max-w-4xl mx-auto h-[70vh] flex items-center justify-center fade-in-up">
        <Card className="p-10 glass-card text-center space-y-8 border-border max-w-lg shadow-[0_0_50px_rgba(124,58,237,0.1)]">
          <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-4">
            <Brain className="w-10 h-10 text-primary" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-black">Spot The Pattern</h1>
            <p className="text-muted-foreground leading-relaxed">
              Train your neural pathways to identify manipulation in under 10 seconds.
            </p>
          </div>
          <Button className="w-full h-14 gradient-primary text-white font-bold text-lg hover-lift shadow-elevated" onClick={handleStart}>
            Begin Neural Training
          </Button>
        </Card>
      </div>
    );
  }

  if (gameState === "end") {
    return (
      <div className="max-w-4xl mx-auto h-[70vh] flex items-center justify-center fade-in-up">
        <Card className="p-12 glass-card text-center space-y-6 border-border max-w-lg shadow-elevated border-l-4 border-l-success">
          <Trophy className="w-16 h-16 text-warning mx-auto" />
          <div>
            <h2 className="text-3xl font-black">Training Complete</h2>
            <p className="text-muted-foreground mt-2">Neural audit precision: {(score / levels.length) * 100}%</p>
          </div>
          <div className="p-6 bg-background/50 rounded-2xl border border-border">
            <div className="flex justify-between text-sm mb-2 font-bold">
              <span>FINAL SCORE</span>
              <span>{score} / {levels.length}</span>
            </div>
            <Progress value={(score / levels.length) * 100} className="h-3" />
          </div>
          <Button variant="outline" className="w-full h-12 hover-lift font-bold" onClick={() => window.location.reload()}>
            Restart Module
          </Button>
        </Card>
      </div>
    );
  }

  const level = levels[currentLevel];

  return (
    <div className="max-w-4xl mx-auto space-y-8 fade-in-up">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Target className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-black">LEVEL {currentLevel + 1} / {levels.length}</h2>
            <p className="text-sm text-muted-foreground">{level.title}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Timer className={`w-5 h-5 ${timeLeft < 4 ? 'text-destructive animate-pulse' : 'text-muted-foreground'}`} />
          <span className={`text-xl font-mono font-bold ${timeLeft < 4 ? 'text-destructive' : ''}`}>{timeLeft}s</span>
        </div>
      </div>

      <Card className="relative p-10 glass-card border-border overflow-hidden min-h-[300px] flex flex-col justify-center items-center">
        {gameState === "playing" ? (
          <div className="space-y-8 w-full text-center">
            <p className="text-muted-foreground font-semibold flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4" /> {level.description}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {level.snippet.split(" ").map((word, i) => (
                <button
                  key={i}
                  className="text-2xl md:text-3xl font-bold p-2 hover:bg-primary/10 hover:text-primary rounded-lg transition-all cursor-pointer border border-transparent hover:border-primary/30"
                  onClick={() => handleComplete(word)}
                >
                  {word}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center space-y-6 animate-in fade-in zoom-in duration-300">
            {selectedWord?.includes(level.target) || level.target.includes(selectedWord || "") ? (
              <div className="space-y-4">
                <CheckCircle2 className="w-16 h-16 text-success mx-auto" />
                <h3 className="text-3xl font-black text-success">TARGET NEUTRALIZED</h3>
              </div>
            ) : (
              <div className="space-y-4">
                <XCircle className="w-16 h-16 text-destructive mx-auto" />
                <h3 className="text-3xl font-black text-destructive">NEURAL BREACH</h3>
              </div>
            )}
            <div className="bg-background/80 p-6 rounded-2xl border border-border max-w-md mx-auto text-left">
              <p className="text-xs font-bold text-primary uppercase tracking-widest mb-2">Intel Summary</p>
              <p className="text-sm leading-relaxed">{level.explanation}</p>
            </div>
            <Button className="gradient-primary text-white font-bold h-12 px-10 hover-lift" onClick={nextLevel}>
              Next Challenge <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}
      </Card>
      
      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 bg-muted/20 border border-border rounded-xl">
          <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-50 mb-1">AUDITOR RANK</p>
          <p className="font-bold flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" /> INITIATE
          </p>
        </div>
        <div className="p-4 bg-muted/20 border border-border rounded-xl">
          <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-50 mb-1">SCORE</p>
          <p className="font-bold">{score} XP</p>
        </div>
        <div className="p-4 bg-muted/20 border border-border rounded-xl">
          <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-50 mb-1">PRECISION</p>
          <p className="font-bold">{Math.round((score / levels.length) * 100)}%</p>
        </div>
      </div>
    </div>
  );
}
