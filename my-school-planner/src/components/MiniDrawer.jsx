// src/components/MiniDrawer.jsx
import { Drawer } from "vaul";

export default function MiniDrawer({ children, onClose }) {
    return (
        <Drawer.Root
            open
            onOpenChange={(o) => !o && onClose()}
            shouldScaleBackground={false}   // <-- THIS FIXES THE CATEGORY PAGE CLOSING EVERYTHING
            dismissible={true}              // clicking overlay closes ONLY this drawer
        >
            <Drawer.Portal>
                <Drawer.Overlay className="fixed inset-0 z-[9995] bg-black/10" />

                <Drawer.Content
                    className="fixed bottom-0 left-1/2 -translate-x-1/2
                    w-full max-w-[430px] bg-white rounded-t-2xl shadow-lg p-3 z-[9996]"
                    // Prevent clicks inside drawer from closing parent modal
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="mx-auto mt-2 h-[4px] w-[38px] bg-[#D6ECEE] rounded-full" />
                    {children}
                </Drawer.Content>
            </Drawer.Portal>
        </Drawer.Root>
    );
}
