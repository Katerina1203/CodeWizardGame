import Editor from '@monaco-editor/react';
import { useAtom, useAtomValue } from 'jotai';
import { useState, useRef, useEffect } from 'react';
import { motion } from "framer-motion";
import {
    isCodeEditorVisibleAtom,
    codeEditorContentAtom,
    currentQuestAtom,
} from '@/store';
import { submitQuestCode, type JudgeSubmissionResponse } from '@/lib/judge';

const variants = {
    open: { opacity: 1, x: 0 },
    closed: { opacity: 0, x: -800 },
};

export const CodeEditor = () => {
    const editorRef = useRef(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [isCodeEditorVisible, setIsCodeEditorVisible] = useAtom(isCodeEditorVisibleAtom);
    const [codeContent, setCodeContent] = useAtom(codeEditorContentAtom);
    const currentQuest = useAtomValue(currentQuestAtom);
    const [isCloseRequest, setIsCloseRequest] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitResult, setSubmitResult] = useState<JudgeSubmissionResponse | null>(null);

    console.log('CodeEditor render - visible:', isCodeEditorVisible, 'content:', codeContent, 'quest:', currentQuest);

    // Focus the editor when it becomes visible
    useEffect(() => {
        if (isCodeEditorVisible && editorRef.current) {
            // Focus the Monaco editor
            (editorRef.current as any).focus();
        }
    }, [isCodeEditorVisible]);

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
        const questId = currentQuest?.name;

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
        } catch (err) {
            setSubmitError(err instanceof Error ? err.message : String(err));
        } finally {
            setIsSubmitting(false);
        }
    }


    function handleClose() {
        setIsCloseRequest(true);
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
                className="absolute top-[60px] left-[60px] w-[800px] h-[900px] bg-[#1e1e1e] rounded-[12px] overflow-hidden font-['gameboy'] flex flex-col shadow-2xl pointer-events-auto"
                initial={{ opacity: 0, x: -800 }}
                animate={isCloseRequest ? "closed" : "open"}
                variants={variants}
                transition={{ duration: 0.3 }}
                onAnimationComplete={handleAnimationComplete}
            >
                {/* Header */}
                <div className="bg-black text-white px-6 py-4 border-b-2 border-white">
                    <h2 className="text-[24px] font-bold">{currentQuest?.name || "Quest"}</h2>
                    <p className="text-[16px] mt-2 text-gray-300">{currentQuest?.description || ""}</p>
                </div>

                {/* Editor */}
                <div className="flex-1 overflow-hidden">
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

                {/* Footer with buttons */}
                <div className="border-t-2 border-white flex bg-black">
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

                {/* Results */}
                <div className="bg-black text-white px-6 py-4 border-t border-white/20 max-h-[220px] overflow-auto">
                    {submitError && (
                        <div className="text-red-300 text-[16px]">
                            {submitError}
                        </div>
                    )}

                    {submitResult && (
                        <div className="text-[16px]">
                            <div className="font-bold">
                                Verdict:{" "}
                                {submitResult.status === "accepted"
                                    ? "Accepted"
                                    : submitResult.status === "wrong_answer"
                                        ? "Wrong Answer"
                                        : submitResult.status === "time_limit"
                                            ? "Time Limit"
                                            : submitResult.status === "runtime_error"
                                                ? "Runtime Error"
                                                : submitResult.status}
                                {typeof submitResult.runtimeMs === "number" ? ` (${submitResult.runtimeMs}ms)` : ""}
                            </div>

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
            </motion.div>
        )}
        </>
    );
}