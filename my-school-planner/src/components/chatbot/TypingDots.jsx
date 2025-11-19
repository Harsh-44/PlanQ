export default function TypingDots() {
    const dotStyle = {
        width: "6px",
        height: "6px",
        background: "#4B5563", // subtle gray
        borderRadius: "50%",
        margin: "0 4px",
        animation: "typingBounce 1.4s infinite ease-in-out",
        display: "inline-block"
    };

    return (
        <div style={{ display: "flex", alignItems: "center", gap: "4px", padding: "8px 12px" }}>
            {[0, 1, 2].map((i) => (
                <span
                    key={i}
                    style={{
                        ...dotStyle,
                        animationDelay: `${i * 0.2}s`
                    }}
                ></span>
            ))}

            {/* Inline keyframe injection */}
            <style>
                {`
                @keyframes typingBounce {
                    0%, 60%, 100% { transform: translateY(0); opacity: .4; }
                    30% { transform: translateY(-6px); opacity: 1; }
                }
                `}
            </style>
        </div>
    );
}
