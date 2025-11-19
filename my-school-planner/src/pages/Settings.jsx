import ashley from "../assets/ashley.png";

export default function Settings() {
    return (
        <div className="flex flex-col px-6 pt-8 pb-32 font-[Inter] text-[#005F66]">

            {/* --- Title --- */}
            <h1 className="text-2xl font-bold text-center mb-2">Settings</h1>

            {/* --- SECTION: Profile --- */}
            <p className="text-lg font-semibold mb-3">Profile</p>

            {/* --- Profile Card --- */}
            <div className="flex items-center gap-4 bg-[#DDF7F8] rounded-[24px] p-4 mb-6">
                <img
                    src={ashley}
                    alt="Profile"
                    className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                    <p className="font-semibold text-[15px] text-[#005F66]">Ashley Tan</p>
                    <p className="text-sm text-[#4B9EA3]">@ashleytan</p>
                </div>
            </div>

            {/* --- Profile actions --- */}
            <ul className="space-y-5 mb-10">
                <li className="cursor-pointer hover:opacity-70 transition">Edit Profile Picture</li>
                <li className="cursor-pointer hover:opacity-70 transition">Change Name</li>
                <li className="cursor-pointer hover:opacity-70 transition">Change Username</li>
                <li className="cursor-pointer hover:opacity-70 transition text-[#B93838] font-semibold">Log out</li>
            </ul>

            {/* --- SECTION: Help --- */}
            <p className="text-lg font-semibold mb-3">Help</p>

            <ul className="space-y-5">
                <li className="cursor-pointer hover:opacity-70 transition">FAQ</li>
                <li className="cursor-pointer hover:opacity-70 transition">Contact Support</li>
            </ul>

        </div>
    );
}
