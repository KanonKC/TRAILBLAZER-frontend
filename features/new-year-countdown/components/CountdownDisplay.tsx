import { CSSProperties } from "react";
import { effectsToFilter, fillTextCss, paintToCss, splitSeconds } from "../countdown";
import { fontStyle } from "../fonts";
import { CountdownStyle } from "../types";

interface CountdownDisplayProps {
    style: CountdownStyle;
    secondsLeft: number;
    finishedMessage: string | null;
}

/** The countdown itself, drawn the same way in the overlay and in the settings preview. */
export function CountdownDisplay({ style, secondsLeft, finishedMessage }: CountdownDisplayProps) {
    const { background, stroke } = style;
    const content = secondsLeft === 0 && finishedMessage
        ? <span className="whitespace-nowrap">{finishedMessage}</span>
        : <Units secondsLeft={secondsLeft} />;

    return (
        <div
            role="timer"
            className="relative flow-root w-max leading-none"
            style={{
                ...fontStyle(style.font_family),
                fontSize: style.font_size,
                padding: background.enabled ? "0.4em 0.6em" : undefined,
            }}
        >
            {background.enabled && (
                <div
                    aria-hidden
                    className="absolute inset-0 overflow-hidden"
                    style={{
                        borderRadius: background.border_radius,
                        border: background.border_width
                            ? `${background.border_width}px solid ${background.border_color}`
                            : undefined,
                    }}
                >
                    {/* Its own layer, so opacity fades the fill and leaves the border solid */}
                    <div
                        className="absolute inset-0"
                        style={{ backgroundImage: paintToCss(background.fill), opacity: background.opacity / 100 }}
                    />
                </div>
            )}
            {/* Both text layers share this padding so they line up. It keeps Thai vowels and script tails
                inside the area the gradient paints, and the negative margin cancels it out of the layout */}
            <div className="relative -m-[0.25em]" style={{ filter: effectsToFilter(style) }}>
                {stroke.enabled && (
                    // The outline is a second copy behind the text: a stroke is centred on the glyph edge,
                    // so drawing it on the text itself would eat into thin letters
                    <div
                        aria-hidden
                        className="absolute inset-0 p-[0.25em]"
                        style={{
                            color: stroke.color,
                            WebkitTextStroke: `${stroke.width * 2}px ${stroke.color}`,
                            strokeLinejoin: "round",
                        } as CSSProperties}
                    >
                        {content}
                    </div>
                )}
                <div className="relative p-[0.25em]" style={fillTextCss(style.fill)}>{content}</div>
            </div>
        </div>
    );
}

function Units({ secondsLeft }: { secondsLeft: number }) {
    const { days, hours, minutes, seconds } = splitSeconds(secondsLeft);
    const units = [
        { label: "วัน", value: days },
        { label: "ชั่วโมง", value: hours },
        { label: "นาที", value: minutes },
        { label: "วินาที", value: seconds },
    ];

    return (
        <div className="flex gap-[0.4em]">
            {units.map(({ label, value }) => (
                <div key={label} className="flex flex-col items-center">
                    <span className="flex">
                        {/* A fixed cell per digit, so the row does not jitter in fonts with uneven digit widths */}
                        {String(value).padStart(2, "0").split("").map((digit, index) => (
                            <span key={index} className="w-[1.05ch] text-center">{digit}</span>
                        ))}
                    </span>
                    <span className="mt-[0.5em] whitespace-nowrap text-[0.26em]">{label}</span>
                </div>
            ))}
        </div>
    );
}
