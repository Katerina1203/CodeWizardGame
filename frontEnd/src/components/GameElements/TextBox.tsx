import { mockData } from "@/constants/mockData";
import {
  isTextBoxVisibleAtom,
  npcsAtom,
  store,
  textBoxContentAtom,
  isCodeEditorVisibleAtom,
  codeEditorContentAtom,
  currentQuestAtom
} from "@/store";
import { useAtom, useAtomValue } from "jotai";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const variants = {
  open: { opacity: 1, x: 0 },
  closed: { opacity: 0, x: 400 },
};

export const TextBox = () => {
    const [isTextBoxVisible, setIsTextBoxVisible] = useAtom(isTextBoxVisibleAtom);
    const [isCloseRequest, setIsCloseRequest] = useState(false);
    const textBoxContent = useAtomValue(textBoxContentAtom);
    const currentQuest = useAtomValue(currentQuestAtom);
    const [, setCodeEditorContent] = useAtom(codeEditorContentAtom);
    const [, setIsCodeEditorVisible] = useAtom(isCodeEditorVisibleAtom);

    const handleYes = () => {
      console.log('Yes clicked! Current quest:', currentQuest);
      if (currentQuest) {
        console.log('Setting code editor content:', currentQuest.assignment);
        setCodeEditorContent(currentQuest.assignment);
        setIsCodeEditorVisible(true);
        console.log('Code editor should be visible now');
      }
      setIsCloseRequest(true);
    };

    const handleNo = () => {
      setIsCloseRequest(true);
    };

    const handleAnimationComplete = () => {
      if (isCloseRequest) {
        setIsTextBoxVisible(false);
        setIsCloseRequest(false);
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
    }, [isTextBoxVisible, currentQuest]);
  
    return (
      <>
      {isTextBoxVisible && (
        <>
          <motion.div
            className="absolute top-[200px] right-[60px] w-[600px] h-[800px] bg-black overflow-hidden rounded-[12px] font-['gameboy'] text-white flex flex-col pointer-events-auto"
            initial={{ opacity: 0, x: 400 }}
            animate={isCloseRequest ? "closed" : "open"}
            variants={variants}
            transition={{ duration: 0.3 }}
            onAnimationComplete={handleAnimationComplete}
          >
            <div className="flex-1 overflow-auto">
              <p className="mt-[32px] mb-[12px] mx-[32px] text-[28px] text-[var(--font-color)] leading-relaxed">{textBoxContent}</p>
            </div>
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