import { useState, useCallback } from "react";

export default function useToast() {
    const [toast, setToast] = useState(null);

    const showToast = useCallback((message, onUndo) => {
        setToast({ message, onUndo });

        setTimeout(() => {
            setToast(null);
        }, 4000);
    }, []);

    return { toast, showToast, closeToast: () => setToast(null) };
}
