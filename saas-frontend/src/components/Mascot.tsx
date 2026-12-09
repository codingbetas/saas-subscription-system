"use client";
import { useRive, useStateMachineInput } from "@rive-app/react-canvas";
import { useEffect } from "react";
import { motion } from "framer-motion";

interface MascotProps {
  isLoading: boolean;
  isTyping?: boolean;
}

export default function Mascot({ isLoading, isTyping = false }: MascotProps) {
  const { rive, RiveComponent } = useRive({
    src: "/mascot.riv",
    stateMachines: "State Machine 1", // If this doesn't work, try "Main" or check the Rive preview
    autoplay: true,
  });

  // Use the exact names from the screenshot
  const loadingInput = useStateMachineInput(rive, "State Machine 1", "loadingBoolean");
  const typingInput = useStateMachineInput(rive, "State Machine 1", "typingBoolean");

  useEffect(() => {
    if (loadingInput) loadingInput.value = isLoading;
    if (typingInput) typingInput.value = isTyping;
  }, [isLoading, isTyping, loadingInput, typingInput]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      className="fixed bottom-6 right-6 w-32 h-32 md:w-48 md:h-48 z-50 pointer-events-none drop-shadow-2xl"
    >
      <RiveComponent />
    </motion.div>
  );
}