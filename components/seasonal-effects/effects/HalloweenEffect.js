
const decorations = [
    {
        id: "bat-1",
        image: "/images/seasonal/halloween-bat.png",
        left: "5%",
        top: "18%",
        width: 105,
        duration: "24s",
        delay: "-5s",
        animation: "halloween-fly",
    },
    {
        id: "ghost-1",
        image: "/images/seasonal/halloween-ghost.png",
        left: "22%",
        top: "48%",
        width: 82,
        duration: "30s",
        delay: "-14s",
        animation: "halloween-drift",
    },
    {
        id: "pumpkin-1",
        image: "/images/seasonal/halloween-pumpkin.png",
        left: "82%",
        top: "72%",
        width: 105,
        duration: "28s",
        delay: "-8s",
        animation: "halloween-glow",
    },
    {
        id: "bat-2",
        image: "/images/seasonal/halloween-bat.png",
        left: "68%",
        top: "22%",
        width: 75,
        duration: "27s",
        delay: "-17s",
        animation: "halloween-fly",
    },
    {
        id: "ghost-2",
        image: "/images/seasonal/halloween-ghost.png",
        left: "90%",
        top: "35%",
        width: 72,
        duration: "32s",
        delay: "-10s",
        animation: "halloween-drift",
    },
    {
        id: "pumpkin-2",
        image: "/images/seasonal/halloween-pumpkin.png",
        left: "4%",
        top: "76%",
        width: 85,
        duration: "31s",
        delay: "-20s",
        animation: "halloween-glow",
    },
];

export default function HalloweenEffect({ enabled = true }) {
    if (!enabled) return null;

    return (
        <>
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 overflow-hidden"
                style={{ zIndex: 60 }}
            >
                {decorations.map((item) => (
                    <img
                        key={item.id}
                        src={item.image}
                        alt=""
                        draggable={false}
                        className={`halloween-decoration ${item.animation}`}
                        style={{
                            left: item.left,
                            top: item.top,
                            width: `${item.width}px`,
                            animationDuration: item.duration,
                            animationDelay: item.delay,
                        }}
                    />
                ))}
            </div>

            <style jsx>{`
                .halloween-decoration {
                    position: absolute;
                    height: auto;
                    object-fit: contain;
                    opacity: 0.82;
                    user-select: none;
                    -webkit-user-drag: none;
                    filter: drop-shadow(0 5px 12px rgba(0, 0, 0, 0.35));
                    will-change: transform;
                }

                .halloween-fly {
                    animation-name: halloween-fly;
                    animation-timing-function: ease-in-out;
                    animation-iteration-count: infinite;
                }

                .halloween-drift {
                    animation-name: halloween-drift;
                    animation-timing-function: ease-in-out;
                    animation-iteration-count: infinite;
                }

                .halloween-glow {
                    animation-name: halloween-glow;
                    animation-timing-function: ease-in-out;
                    animation-iteration-count: infinite;
                }

                @keyframes halloween-fly {
                    0%, 100% {
                        transform: translate3d(0, 0, 0) rotate(-5deg);
                    }
                    25% {
                        transform: translate3d(55px, -25px, 0) rotate(5deg);
                    }
                    50% {
                        transform: translate3d(100px, 15px, 0) rotate(-3deg);
                    }
                    75% {
                        transform: translate3d(45px, 35px, 0) rotate(4deg);
                    }
                }

                @keyframes halloween-drift {
                    0%, 100% {
                        transform: translate3d(0, 0, 0);
                    }
                    50% {
                        transform: translate3d(25px, -45px, 0);
                    }
                }

                @keyframes halloween-glow {
                    0%, 100% {
                        transform: translateY(0);
                        filter:
                            drop-shadow(0 0 8px rgba(255, 115, 0, 0.25));
                    }
                    50% {
                        transform: translateY(-8px);
                        filter:
                            drop-shadow(0 0 20px rgba(255, 115, 0, 0.65));
                    }
                }

                @media (max-width: 640px) {
                    .halloween-decoration {
                        opacity: 0.65;
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .halloween-decoration {
                        animation: none !important;
                    }
                }
            `}</style>
        </>
    );
}
