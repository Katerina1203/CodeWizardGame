import Editor from '@monaco-editor/react';
import { useAtom, useAtomValue } from 'jotai';
import { useState, useRef, useEffect } from 'react';
import { motion } from "framer-motion";
import {
    isCodeEditorVisibleAtom,
    codeEditorContentAtom,
    currentQuestAtom,
    store,
    userStatsAtom,
    lastProgressUpdateAtom,
    showLevelCompleteModalAtom,
    completedLevelInfoAtom,
    currentLevelAtom,
    allLevelsAtom,
    npcsAtom,
    type Level,
} from '@/store';
import { submitQuestCode, type JudgeSubmissionResponse } from '@/lib/judge';

const variants = {
    open: { x: 0 },
    closed: { x: '-100%' },
};

export const CodeEditor = () => {
    const editorRef = useRef(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [isCodeEditorVisible, setIsCodeEditorVisible] = useAtom(isCodeEditorVisibleAtom);
    const [codeContent, setCodeContent] = useAtom(codeEditorContentAtom);
    const currentQuest = useAtomValue(currentQuestAtom);
    const currentLevel = useAtomValue(currentLevelAtom);
    const [isCloseRequest, setIsCloseRequest] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitResult, setSubmitResult] = useState<JudgeSubmissionResponse | null>(null);
    const levelIdRef = useRef<string | null>(null);

    console.log('CodeEditor render - visible:', isCodeEditorVisible, 'content:', codeContent, 'quest:', currentQuest);

    // Focus the editor when it becomes visible
    useEffect(() => {
        if (isCodeEditorVisible && editorRef.current) {
            // Focus the Monaco editor
            (editorRef.current as any).focus();
        }
    }, [isCodeEditorVisible]);

    // Close editor and clear results when level changes
    useEffect(() => {
        if (currentLevel?.id && levelIdRef.current && currentLevel.id !== levelIdRef.current) {
            // Level changed, close the editor
            console.log('Level changed, closing code editor');
            setIsCodeEditorVisible(false);
            setSubmitError(null);
            setSubmitResult(null);
        }
        // Update the ref to current level
        levelIdRef.current = currentLevel?.id || null;
    }, [currentLevel?.id, setIsCodeEditorVisible]);

    function handleEditorDidMount(editor: any) {
        editorRef.current = editor;
        // Auto-focus the editor when it mounts
        editor.focus();
    }

    function handleEditorChange(value: string | undefined) {
        if (value !== undefined) {
            setCodeContent(value);
        }
    }

    async function handleSubmit() {
        const code = (editorRef.current as any)?.getValue?.() ?? codeContent;
        // Use questId from the new Quest type
        const questId = currentQuest?.questId;

        setSubmitError(null);
        setSubmitResult(null);

        if (!questId) {
            setSubmitError("No quest selected.");
            return;
        }
        if (!code || !String(code).trim()) {
            setSubmitError("Please write some code before submitting.");
            return;
        }

        try {
            setIsSubmitting(true);
            const result = await submitQuestCode({ questId, code: String(code) });
            setSubmitResult(result);

            // Handle progress update
            if (result.progressUpdate) {
                store.set(lastProgressUpdateAtom, result.progressUpdate);
                
                // Update user stats
                const currentStats = store.get(userStatsAtom);
                if (currentStats) {
                    store.set(userStatsAtom, {
                        ...currentStats,
                        totalXp: result.progressUpdate.totalXp,
                        level: result.progressUpdate.newLevel ?? currentStats.level,
                        questsCompleted: result.progressUpdate.questCompleted 
                            ? currentStats.questsCompleted + 1 
                            : currentStats.questsCompleted,
                        perfectSolutions: result.progressUpdate.isPerfect 
                            ? currentStats.perfectSolutions + 1 
                            : currentStats.perfectSolutions,
                    });
                }

                // Update current level quest progress and NPC quest status
                if (result.progressUpdate.questCompleted && currentQuest) {
                    const currentLevel = store.get(currentLevelAtom);
                    if (currentLevel) {
                        store.set(currentLevelAtom, {
                            ...currentLevel,
                            questsCompleted: currentLevel.questsCompleted + 1,
                        });
                    }
                    
                    // Update the quest status in the NPC's quest list
                    const npcs = store.get(npcsAtom);
                    const updatedNpcs = npcs.map(npc => ({
                        ...npc,
                        quests: npc.quests.map(q => 
                            q.questId === currentQuest.questId 
                                ? { ...q, status: 'completed' as const }
                                : q
                        ),
                    }));
                    store.set(npcsAtom, updatedNpcs);
                }

                // Handle level completion - show modal after a short delay
                if (result.progressUpdate.levelCompleted) {
                    const currentLevel = store.get(currentLevelAtom);
                    const allLevels = store.get(allLevelsAtom);
                    
                    // Find next level
                    const nextLevel = allLevels.find(l => l.order === (currentLevel?.order ?? 0) + 1);
                    
                    // Set level completion info
                    store.set(completedLevelInfoAtom, {
                        levelName: currentLevel?.name ?? 'Level',
                        xpBonus: result.progressUpdate.levelXpBonus ?? 0,
                        nextLevelId: nextLevel?.id,
                    });
                    
                    // Show level complete modal after a delay to let user see the results
                    setTimeout(() => {
                        store.set(showLevelCompleteModalAtom, true);
                    }, 1500);
                }
            }
        } catch (err) {
            setSubmitError(err instanceof Error ? err.message : String(err));
        } finally {
            setIsSubmitting(false);
        }
    }


    function handleClose() {
        setIsCloseRequest(true);
        // Clear results when closing
        setSubmitError(null);
        setSubmitResult(null);
    }

    const handleAnimationComplete = () => {
        if (isCloseRequest) {
            setIsCodeEditorVisible(false);
            setIsCloseRequest(false);
            // Restore focus to game canvas
            setTimeout(() => {
                const gameCanvas = document.getElementById('game') as HTMLCanvasElement;
                if (gameCanvas) {
                    gameCanvas.focus();
                    console.log('Game canvas focused after editor close');
                }
            }, 50);
        }
    };

    return (
        <>
        {isCodeEditorVisible && (
            <motion.div
                ref={containerRef}
                className="fixed top-0 left-0 w-[50vw] h-[100%] bg-[#1e1e1e] overflow-hidden font-['gameboy'] flex flex-col shadow-2xl pointer-events-auto z-50"
                initial={{ x: '-100%' }}
                animate={isCloseRequest ? "closed" : "open"}
                variants={variants}
                transition={{ duration: 0.4, ease: 'easeInOut' }}
                onAnimationComplete={handleAnimationComplete}
            >
                {/* Header */}
                <div className="bg-black text-white px-6 py-4 border-b-2 border-white flex-shrink-0">
                    <h2 className="text-[24px] font-bold">{currentQuest?.name || "Quest"}</h2>
                    <p className="text-[16px] mt-2 text-gray-300">{currentQuest?.description || ""}</p>
                </div>

                {/* Editor */}
                <div className="flex-1 min-h-0 overflow-hidden">
                    <Editor
                        height="100%"
                        defaultLanguage="javascript"
                        value={codeContent}
                        onChange={handleEditorChange}
                        onMount={handleEditorDidMount}
                        theme="vs-dark"
                        options={{
                            minimap: { enabled: false },
                            fontSize: 16,
                            lineNumbers: 'on',
                            scrollBeyondLastLine: false,
                            automaticLayout: true,
                            tabSize: 2,
                        }}
                    />
                </div>

                {/* Results - Only show when there's data */}
                {(submitError || submitResult) && (
                    <div className="bg-black text-white px-6 py-4 border-t border-white/20 max-h-[35vh] overflow-auto flex-shrink-0">
                    {submitError && (
                        <div className="text-red-300 text-[16px]">
                            {submitError}
                        </div>
                    )}

                    {submitResult && (
                        <div className="text-[16px]">
                            <div className="font-bold">
                                Verdict:{" "}
                                <span className={submitResult.status === "accepted" ? "text-green-400" : "text-red-400"}>
                                    {submitResult.status === "accepted"
                                        ? "Accepted"
                                        : submitResult.status === "wrong_answer"
                                            ? "Wrong Answer"
                                            : submitResult.status === "time_limit"
                                                ? "Time Limit"
                                                : submitResult.status === "runtime_error"
                                                    ? "Runtime Error"
                                                    : submitResult.status}
                                </span>
                                {typeof submitResult.runtimeMs === "number" ? ` (${submitResult.runtimeMs}ms)` : ""}
                            </div>

                            {/* Progress Update */}
                            {submitResult.progressUpdate && (
                                <div className="mt-2 p-2 bg-green-900/30 border border-green-500/50 rounded">
                                    {submitResult.progressUpdate.questCompleted && (
                                        <div className="text-green-300 font-bold">Quest Completed!</div>
                                    )}
                                    <div className="text-yellow-300">
                                        +{submitResult.progressUpdate.xpEarned} XP
                                        {submitResult.progressUpdate.isPerfect && " (Perfect!)"}
                                        {submitResult.progressUpdate.levelXpBonus && submitResult.progressUpdate.levelXpBonus > 0 && (
                                            <span className="text-orange-300"> (+{submitResult.progressUpdate.levelXpBonus} Level Bonus!)</span>
                                        )}
                                    </div>
                                    {submitResult.progressUpdate.newLevel && (
                                        <div className="text-blue-300 font-bold">
                                            Level Up! Now Level {submitResult.progressUpdate.newLevel}
                                        </div>
                                    )}
                                    {submitResult.progressUpdate.levelCompleted && (
                                        <div className="text-orange-300 font-bold mt-1">
                                            🎉 Level Completed!
                                        </div>
                                    )}
                                    {submitResult.progressUpdate.nextLevelUnlocked && (
                                        <div className="text-cyan-300">
                                            🔓 New Level Unlocked!
                                        </div>
                                    )}
                                    {submitResult.progressUpdate.achievementsUnlocked.length > 0 && (
                                        <div className="text-purple-300">
                                            Achievements: {submitResult.progressUpdate.achievementsUnlocked.join(", ")}
                                        </div>
                                    )}
                                </div>
                            )}

                            {submitResult.tests?.length > 0 && (
                                <div className="mt-2">
                                    {submitResult.tests.map((t) => (
                                        <div key={t.name} className={t.passed ? "text-green-300" : "text-red-300"}>
                                            {t.passed ? "PASS" : "FAIL"} - {t.name}
                                            {!t.passed && t.message ? `: ${t.message}` : ""}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {(submitResult.stdout || submitResult.stderr) && (
                                <div className="mt-2 text-gray-300">
                                    {submitResult.truncatedOutput ? "(output truncated)\n" : ""}
                                    {submitResult.stdout ? `stdout:\n${submitResult.stdout}\n` : ""}
                                    {submitResult.stderr ? `stderr:\n${submitResult.stderr}\n` : ""}
                                </div>
                            )}
                        </div>
                    )}
                    </div>
                )}

                {/* Footer with buttons */}
                <div className="border-t-2 border-white flex bg-black flex-shrink-0">
                    <div
                        className="flex-1 text-center py-4 border-r border-white cursor-pointer hover:bg-white/10 transition-colors text-white"
                        onClick={handleSubmit}
                    >
                        <span className="text-[20px]">{isSubmitting ? "Running..." : "Submit"}</span>
                    </div>
                    <div
                        className="flex-1 text-center py-4 cursor-pointer hover:bg-white/10 transition-colors text-white"
                        onClick={handleClose}
                    >
                        <span className="text-[20px]">Close</span>
                    </div>
                </div>
            </motion.div>
        )}
        </>
    );
}