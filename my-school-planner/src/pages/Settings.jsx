import { FiImage, FiEdit2, FiUser, FiLogOut, FiHelpCircle, FiMail } from "react-icons/fi";
import ashley from "../assets/ashley.png";

export default function Settings() {
    return (
        <div className="flex flex-col px-6 pt-8 pb-32 font-[Inter] text-[#005F66] select-none">

            {/* --- Title --- */}
            <h1 className="text-[22px] font-bold text-center mb-6">Settings</h1>

            {/* --- Profile Card --- */}
            <div className="bg-[#DDF7F8] rounded-2xl p-5 mb-8 flex items-center gap-4">
                <img
                    src={ashley}
                    alt="Profile"
                    className="w-14 h-14 rounded-full object-cover border-[2px] border-teal-700"
                />
                <div className="flex-1">
                    <p className="font-bold text-[#005F66] text-[16px] tracking-tight">Ashley Tan</p>
                    <p className="text-sm text-[#4B9EA3]">@ashleytan</p>
                </div>
            </div>

            {/* --- Section Heading --- */}
            <p className="text-[15px] font-semibold text-[#4B9EA3] mb-2">Account</p>

            {/* --- Profile Actions --- */}
            <div className="bg-white rounded-2xl shadow-sm divide-y divide-[#E6F3F4] overflow-hidden mb-8">
                <SettingRow icon={<FiImage />} label="Edit Profile Picture" />
                <SettingRow icon={<FiEdit2 />} label="Change Name" />
                <SettingRow icon={<FiUser />} label="Change Username" />
                <SettingRow icon={<FiLogOut />} label="Log out" danger />
            </div>

            {/* --- Help Section --- */}
            <p className="text-[15px] font-semibold text-[#4B9EA3] mb-2">Help & Support</p>

            <div className="bg-white rounded-2xl shadow-sm divide-y divide-[#E6F3F4] overflow-hidden">
                <SettingRow icon={<FiHelpCircle />} label="FAQ" />
                <SettingRow icon={<FiMail />} label="Contact Support" />
            </div>
        </div>
    );
}

/* --- Reusable Row Component --- */
function SettingRow({ icon, label, danger }) {
    return (
        <div
            className={`flex items-center gap-4 px-4 py-4 cursor-pointer transition active:scale-[0.98] hover:bg-[#F4FEFF]`}
        >
            <span className="text-[20px] text-[#017484]">{icon}</span>
            <span className={`flex-1 text-[15px] ${danger ? "text-[#B93838] font-semibold" : "text-[#005F66]"}`}>
                {label}
            </span>
        </div>
    );
}
