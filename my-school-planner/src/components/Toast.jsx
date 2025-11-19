import { useEffect, useState } from "react";

export default function Toast({ toast, onClose }) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (toast) {
            setTimeout(() => setVisible(true), 10);
        } else {
            setVisible(false);
        }
    }, [toast]);

    if (!toast) return null;

    function handleUndo() {
        if (toast.onUndo) toast.onUndo();

        setVisible(false);

        setTimeout(() => {
            onClose();
        }, 350);
    }

    return (
        <div
            style={{
                position: "fixed",
                bottom: "95px",
                left: "50%",
                transform: `translateX(-50%) translateY(${visible ? "0" : "12px"})`,
                opacity: visible ? 1 : 0,

                // ---- UPDATED COLORS ----
                background: "rgba(7,169,186,0.70)", // bg-[#07A9BA]/70
                backdropFilter: "blur(2px)", // backdrop-blur-xs equivalent

                color: "white",
                padding: "16px 24px",
                borderRadius: "100px",
                fontSize: "14px",
                fontWeight: 500,
                display: "flex",
                alignItems: "center",
                gap: "14px",

                width: "calc(100vw - 48px)",
                maxWidth: "380px",
                justifyContent: "space-between",

                boxShadow: "0px 8px 22px rgba(0,0,0,0.15)",
                transition: "all 0.35s cubic-bezier(0.18, 0.89, 0.32, 1.28)",
                zIndex: 999999,
            }}
        >
            🎉 {toast.message}

            {toast.onUndo && (
                <button
                    onClick={handleUndo}
                    style={{
                        marginLeft: "6px",
                        background: "rgba(255,255,255,0.25)",
                        padding: "6px 12px",
                        borderRadius: "100px",
                        cursor: "pointer",
                        fontSize: "12px",
                        fontWeight: 600,
                        border: "none",
                        outline: "none",
                        transition: "transform 0.2s ease",
                        color: "#fff",
                    }}
                    onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.92)")}
                    onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
                >
                    Undo
                </button>
            )}
        </div>
    );
}
