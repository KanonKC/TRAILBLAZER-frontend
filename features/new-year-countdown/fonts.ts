import {
    Anuphan,
    Bebas_Neue,
    Chakra_Petch,
    Charm,
    Itim,
    K2D,
    Kanit,
    Mali,
    Mitr,
    Orbitron,
    Press_Start_2P,
    Prompt,
    Sriracha,
} from "next/font/google";

// next/font needs literal options at module scope. Without preload, a browser downloads only the font it draws with.
const kanit = Kanit({ weight: "700", preload: false });
const prompt = Prompt({ weight: "700", preload: false });
const anuphan = Anuphan({ weight: "700", preload: false });
const mitr = Mitr({ weight: "600", preload: false });
const chakraPetch = Chakra_Petch({ weight: "700", preload: false });
const k2d = K2D({ weight: "700", preload: false });
const mali = Mali({ weight: "700", preload: false });
const itim = Itim({ weight: "400", preload: false });
const sriracha = Sriracha({ weight: "400", preload: false });
const charm = Charm({ weight: "700", preload: false });
const orbitron = Orbitron({ weight: "700", preload: false });
const bebasNeue = Bebas_Neue({ weight: "400", preload: false });
const pressStart2P = Press_Start_2P({ weight: "400", preload: false });

/** Every font a streamer can pick. Keep in sync with COUNTDOWN_FONT_FAMILIES in the backend. */
const FONTS = {
    Kanit: kanit,
    Prompt: prompt,
    Anuphan: anuphan,
    Mitr: mitr,
    "Chakra Petch": chakraPetch,
    K2D: k2d,
    Mali: mali,
    Itim: itim,
    Sriracha: sriracha,
    Charm: charm,
    Orbitron: orbitron,
    "Bebas Neue": bebasNeue,
    "Press Start 2P": pressStart2P,
};

export type CountdownFontFamily = keyof typeof FONTS;

export const COUNTDOWN_FONTS = Object.keys(FONTS) as CountdownFontFamily[];

/** The last three have no Thai letters, so Thai text falls through to Kanit. */
export function fontStyle(family: CountdownFontFamily) {
    const { fontFamily, fontWeight } = FONTS[family].style;
    return { fontFamily: `${fontFamily}, ${kanit.style.fontFamily}`, fontWeight };
}
