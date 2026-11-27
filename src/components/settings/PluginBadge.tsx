/*
 * Vencord, a modification for Discord's desktop app
 * Copyright (c) 2022 Vendicated and contributors
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
*/

export function AddonBadge({ text, color }) {
    return (
        <div className="vc-addon-badge" style={{
            backgroundColor: color,
            justifySelf: "flex-end",
            marginLeft: "auto"
        }}>
            {text}
        </div>
    );
}

// Bycord: selo que mostra de onde o plugin veio.
const SOURCES = {
    vencord: { text: "Vencord", background: "#c084fc", color: "#2e1065" },
    equicord: { text: "Equicord", background: "#38bdf8", color: "#082f49" },
    bycord: { text: "Bycord", background: "#a3e635", color: "#1a2e05" },
    user: { text: "Seu", background: "#71717a", color: "#fafafa" },
} as const;

export function SourceBadge({ source }: { source?: keyof typeof SOURCES; }) {
    const s = source && SOURCES[source];
    if (!s) return null;
    return (
        <div className="vc-addon-badge" title={`Plugin do ${s.text}`} style={{ backgroundColor: s.background, color: s.color, marginLeft: 6 }}>
            {s.text}
        </div>
    );
}
