export default function AddTaskButton({ onClick }) {
    return (
        <button
            onClick={onClick}
            type="button"
            className="fixed bottom-[110px] z-[300] flex h-16 w-16 items-center justify-center rounded-full bg-[#07A9BA]/70 backdrop-blur-xs text-white text-[34px] shadow-[0_6px_18px_rgba(0,0,0,0.18)]"
            // single inline style because this calc is ugly as a class
            style={{
                right: "max(calc((100vw - 430px) / 2 + 24px), 24px)",
            }}
        >
            +
        </button>
    );
}
