import { mockData } from "@/constants/mockData";
import {
  isTextBoxVisibleAtom,
  npcsAtom,
  store,
  textBoxContentAtom,
  currentDialogIndexAtom,
  isCodeEditorVisibleAtom,
  codeEditorContentAtom,
  currentQuestAtom
} from "@/store";
import { useAtom, useAtomValue } from "jotai";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const boxVariants = {
  open: { opacity: 1, x: 0 },
  closed: { opacity: 0, x: 400 },
};

const textVariants = {
  enter: { opacity: 0, x: 400 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -400 },
};

export const TextBox = () => {
    const [isTextBoxVisible, setIsTextBoxVisible] = useAtom(isTextBoxVisibleAtom);
    const [isCloseRequest, setIsCloseRequest] = useState(false);
    const textBoxContent = useAtomValue(textBoxContentAtom);
    const [currentDialogIndex, setCurrentDialogIndex] = useAtom(currentDialogIndexAtom);
    const currentQuest = useAtomValue(currentQuestAtom);
    const [, setCodeEditorContent] = useAtom(codeEditorContentAtom);
    const [, setIsCodeEditorVisible] = useAtom(isCodeEditorVisibleAtom);
    const [textDirection, setTextDirection] = useState(0);

    // Get current dialog text and total pages
    const dialogArray = Array.isArray(textBoxContent) ? textBoxContent : [textBoxContent];
    const currentText = dialogArray[currentDialogIndex] || "";
    const totalPages = dialogArray.length;
    const isLastPage = currentDialogIndex === totalPages - 1;

    const handleYes = () => {
      console.log('Yes clicked! Current dialog index:', currentDialogIndex, 'isLastPage:', isLastPage);

      if (!isLastPage) {
        // Advance to next dialog
        setTextDirection(1);
        setCurrentDialogIndex(currentDialogIndex + 1);
      } else {
        // Last page - open code editor
        if (currentQuest) {
          console.log('Setting code editor content:', currentQuest.assignment);
          setCodeEditorContent(currentQuest.assignment);
          setIsCodeEditorVisible(true);
        }
        setIsCloseRequest(true);
      }
    };

    const handleNo = () => {
      setIsCloseRequest(true);
      // Reset dialog index when closing
      setCurrentDialogIndex(0);
    };

    const handleAnimationComplete = () => {
      if (isCloseRequest) {
        setIsTextBoxVisible(false);
        setIsCloseRequest(false);
        // Reset dialog index when closing
        setCurrentDialogIndex(0);
      }
    };
  
    useEffect(() => {
      // Initialize NPCs data in store
      store.set(npcsAtom, mockData.npcs);
    }, []);
  
    useEffect(() => {
      const closeHandler = (e: KeyboardEvent) => {
        if (!isTextBoxVisible) return;
        if (e.key.toLowerCase() === "y" || e.key === "Enter") {
          handleYes();
        } else if (e.key.toLowerCase() === "n") {
          handleNo();
        }
      };

      window.addEventListener("keydown", closeHandler);

      return () => {
        window.removeEventListener("keydown", closeHandler);
      };
    }, [isTextBoxVisible, currentQuest, currentDialogIndex]);
  
    return (
      <>
      {isTextBoxVisible && (
        <>
          <motion.div
            className="absolute top-[200px] right-[60px] w-[600px] h-[800px] bg-black overflow-hidden rounded-[12px] font-['gameboy'] text-white flex flex-col pointer-events-auto"
            initial={{ opacity: 0, x: 400 }}
            animate={isCloseRequest ? "closed" : "open"}
            variants={boxVariants}
            transition={{ duration: 0.3 }}
            onAnimationComplete={handleAnimationComplete}
          >
            <div className="flex-1 overflow-hidden relative">
              <AnimatePresence mode="wait" initial={false} custom={textDirection}>
                <motion.div
                  key={currentDialogIndex}
                  custom={textDirection}
                  variants={textVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0 overflow-auto"
                >
                  <p className="mt-[32px] mb-[12px] mx-[32px] text-[28px] text-[var(--font-color)] leading-relaxed">
                    {currentText}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Page indicator */}
            {totalPages > 1 && (
              <div className="text-center py-2 text-[18px] text-gray-400">
                {currentDialogIndex + 1} / {totalPages}
              </div>
            )}

            <div className="border-t-2 border-white flex">
              <div
                className="flex-1 text-center py-4 border-r border-white cursor-pointer hover:bg-white/10 transition-colors"
                onClick={handleYes}
              >
                <span className="text-[24px]">Yes</span>
              </div>
              <div
                className="flex-1 text-center py-4 cursor-pointer hover:bg-white/10 transition-colors"
                onClick={handleNo}
              >
                <span className="text-[24px]">No</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
      </>
    );
};