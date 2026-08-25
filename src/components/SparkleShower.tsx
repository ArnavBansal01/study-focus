import { useEffect, useState } from "react";
import Confetti from "react-confetti";

interface SparkleShowerProps {
  onComplete?: () => void;
}

export function SparkleShower({ onComplete }: SparkleShowerProps) {
  const [showConfetti, setShowConfetti] = useState(true);
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    function handleResize() {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowConfetti(false);
      if (onComplete) {
        onComplete();
      }
    }, 10000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  if (!showConfetti) {
    return null;
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-[5] overflow-hidden">
      <Confetti
        width={windowSize.width}
        height={windowSize.height}
        recycle={false}
        numberOfPieces={800}
        gravity={0.15}
        colors={[
          "#FFB6C1",
          "#FF69B4",
          "#DDA0DD",
          "#E6E6FA",
          "#FFC0CB",
          "#F0E6FF",
        ]}
      />
    </div>
  );
}
