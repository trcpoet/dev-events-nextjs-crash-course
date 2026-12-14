'use client';

import Image from "next/image";
import posthog from "posthog-js";

const ExploreBtn = () => {
    const handleExplore = () => {
        posthog.capture("event_exploration_started");
    };

    return (
        <button type="button" id="explore-btn" className="mt-7 mx-auto" onClick={handleExplore}>
            <a href="#events">
                Explore Events
                <Image src="/icons/arrow-down.svg" alt="arrow-down" width={24} height={24} />
            </a>
        </button>
    )
}

export default ExploreBtn

// Separate component for the Explore Button because it is associated with event listeners, that have to happen on the client side.