import { toPng } from "html-to-image";
import { RECAP_FRAME_HEIGHT, RECAP_FRAME_WIDTH } from "../hooks/useRecapStory";

const IMAGE_PIXEL_RATIO = 2;
const CAPTURING_CLASS = "rc-capturing";

/** Buttons, the progress bar and the screen-reader status are controls, not part of the picture. */
function isPartOfPicture(node: Node): boolean {
    if (!(node instanceof HTMLElement)) return true;
    if (node.tagName === "BUTTON") return false;
    const role = node.getAttribute("role");
    return role !== "progressbar" && role !== "status";
}

function waitForNextFrame() {
    return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

/**
 * Renders the story frame as it looks once its entrance has finished and
 * downloads it as a PNG. The frame is scaled to fit the screen, so the image
 * is taken at the designed 390×844 size instead.
 */
export async function saveSlideImage(frameElement: HTMLElement, fileName: string): Promise<void> {
    // Finished state, not a frame from the middle of the entrance animation.
    frameElement.classList.add(CAPTURING_CLASS);
    try {
        await waitForNextFrame();
        const dataUrl = await toPng(frameElement, {
            width: RECAP_FRAME_WIDTH,
            height: RECAP_FRAME_HEIGHT,
            pixelRatio: IMAGE_PIXEL_RATIO,
            backgroundColor: getComputedStyle(frameElement).backgroundColor,
            style: { transform: "none", borderRadius: "0", border: "0" },
            filter: isPartOfPicture,
        });
        const downloadLink = document.createElement("a");
        downloadLink.href = dataUrl;
        downloadLink.download = fileName;
        downloadLink.click();
    } finally {
        frameElement.classList.remove(CAPTURING_CLASS);
    }
}
