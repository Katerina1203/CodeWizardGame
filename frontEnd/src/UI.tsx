import { TextBox } from "./components/GameElements/TextBox";
import { CodeEditor } from "./components/GameElements/CodeEditor";
import { useEffect } from "react";
import { mockData } from "./constants/mockData";
import { npcsAtom, store, backgroundImageUrlAtom, isBackgroundLoadedAtom } from "./store";
import { useQuery } from "@tanstack/react-query";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

function UI() {

  // Fetch the background image from backend
  const { data: backgroundBlob, isSuccess } = useQuery({
    queryKey: ["background"],
    queryFn: async () => {
      const response = await fetch(`${BACKEND_URL}/api/takeBackground`);
      if (!response.ok) {
        throw new Error("Failed to fetch background");
      }
      return response.blob();
    },
    staleTime: Infinity, // Background doesn't change often
  });

  useEffect(() => {
    // Initialize NPCs data in store
    store.set(npcsAtom, mockData.npcs);
  }, []);

  useEffect(() => {
    if (isSuccess && backgroundBlob) {
      // Create object URL from blob
      const imageUrl = URL.createObjectURL(backgroundBlob);
      store.set(backgroundImageUrlAtom, imageUrl);
      store.set(isBackgroundLoadedAtom, true);
      console.log("Background image loaded:", imageUrl);
    }
  }, [isSuccess, backgroundBlob]);

  return (
    <>
      <TextBox />
      <CodeEditor />
    </>
  );
};

export default UI;
