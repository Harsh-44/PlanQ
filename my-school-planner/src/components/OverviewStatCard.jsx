// src/components/OverviewStatCard.jsx

export default function OverviewStatCard({ icon, label, value }) {
    return (
        <div className="flex-1 rounded-[22px] bg-[#F2FDFF] px-3 py-[14px]">
            <img
                src={icon}
                alt=""
                className="mb-2 h-[28px] w-[28px] object-contain"
            />
            <div className="text-[13px] text-[#4E7E84]">
                {value} {label}
            </div>
        </div>
    );
}
