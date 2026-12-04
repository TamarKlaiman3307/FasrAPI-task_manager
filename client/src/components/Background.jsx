import { useEffect, useRef } from "react";

function Background() {
    const stageRef = useRef(null);

    useEffect(() => {
        const stage = stageRef.current;

        let tx = 0, ty = 0, cx = 0, cy = 0;
        let active = false;
        let animationId;

        function set(x, y) {
            tx = Math.max(-1, Math.min(1, x));
            ty = Math.max(-1, Math.min(1, y));
            active = true;
        }

        function handlePointer(e) {
            set(
                (e.clientX / window.innerWidth) * 2 - 1,
                (e.clientY / window.innerHeight) * 2 - 1
            );
        }

        window.addEventListener("pointermove", handlePointer);

        const start = performance.now();

        function frame(now) {
            if (!active) {
                const t = (now - start) / 1000;
                tx = Math.sin(t * 0.25) * 0.8;
                ty = Math.cos(t * 0.19) * 0.6;
            }

            cx += (tx - cx) * 0.06;
            cy += (ty - cy) * 0.06;

            stage.style.setProperty("--mx", cx);
            stage.style.setProperty("--my", cy);

            animationId = requestAnimationFrame(frame);
        }

        animationId = requestAnimationFrame(frame);

        return () => {
            window.removeEventListener("pointermove", handlePointer);
            cancelAnimationFrame(animationId);
        };
    }, []);

    return (
        <div className="stage" ref={stageRef}>
            <div className="grid g3"></div>
            <div className="grid g1"></div>
            <div className="grid g2"></div>
            <div className="shade"></div>
        </div>
    );
}

export default Background;