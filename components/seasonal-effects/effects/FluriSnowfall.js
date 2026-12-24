
import { useEffect } from "react";

export default function FluriSnowfall({
    enabled = false,
    settings = {},
}) {
    useEffect(() => {
        if (!enabled) return;

        let snowInstance;
        let cancelled = false;

        const startSnowfall = async () => {
            try {
                const { createFallingSnow } = await import(
                    "@fluritheme/falling-snow"
                );

                if (cancelled) return;

                const depth = Math.min(
                    40,
                    Math.max(4, Number(settings.pileHeight ?? 12))
                );

                snowInstance = createFallingSnow({
                    preset: "steady",
                    amount: 0.8,
                    size: 1,
                    speed: 1,
                    wind: settings.wind === false ? 0 : 0.15,
                    style: "mixed",
                    color: "#ffffff",
                    settle: true,
                    surfaces: "h1, h2",
                    depth,
                    ground: true,
                    melt: 90,
                    interactive: settings.cursorMelting !== false,
                    toggle: false,
                    adaptive: true,
                    zIndex: 55,
                });
            } catch (error) {
                console.error("Fluri snowfall initialization failed:", error);
            }
        };

        startSnowfall();

        return () => {
            cancelled = true;
            snowInstance?.destroy();
        };
    }, [
        enabled,
        settings.pileHeight,
        settings.wind,
        settings.cursorMelting,
    ]);

    return null;
}
