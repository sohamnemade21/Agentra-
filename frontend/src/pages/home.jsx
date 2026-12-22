import { Workflow } from "lucide-react";
import React from "react";


function Home() {
    return (
        <div className="relative flex h-dvh flex-col overflow-hidden bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,#2b2f3a_0%,#191b21_55%,#121317_100%)] text-white">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center, transparent_40%,rgba(0,0,0,0.35)_100%)]"/>

            <header className='z-30 flex h-16 shrink-0 items-center justify-between px-4 sm:px-6'>

                <Link>
                <span><Workflow/></span>
                <span>Agentra</span>
                
                </Link>

            </header>

        </div>
    )
}

export default Home;