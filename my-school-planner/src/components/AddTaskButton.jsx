import PlusIcon from "../assets/icons/Filled/plus_fill.svg"; // <-- added import

export default function AddTaskButton({ onClick }) {
    return (
        <button
            onClick={onClick}
            type="button"
            className="fixed bottom-24 z-[300] flex h-15 w-15 items-center justify-center rounded-full bg-[#07A9BA]/70 backdrop-blur-xs text-white"
            style={{
                right: "max(calc((100vw - 430px) / 2 + 24px), 24px)",
            }}
        >
            <img src={PlusIcon} alt="Add" className="w-5 h-5" />
        </button>
    );
}
