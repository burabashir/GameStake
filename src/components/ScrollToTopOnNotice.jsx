
import { useEffect } from "react";

function ScrollToTopOnNotice() {
    useEffect(() => {
        const observer = new MutationObserver(() => {
            const notice = document.querySelector(".game-message");

            if (notice) {
                window.scrollTo({
                    top: 0,
                    left: 0,
                    behavior: "smooth"
                });
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true
        });

        return () => observer.disconnect();
    }, []);

    return null;
}

export default ScrollToTopOnNotice;
