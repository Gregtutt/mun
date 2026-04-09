import { ResolutionContent } from '../types';

/**
 * BR-6.7: Auto-formatter (moderate).
 * Corrects spacing, indentation, numbering, and clause-ending punctuation.
 * Does NOT change clause text content, country names, or phrase casing.
 */
export function formatResolution(content: ResolutionContent): ResolutionContent {
    return {
        ...content,
        committeeName: content.committeeName.trim(),
        topic: content.topic.trim(),
        sponsors: content.sponsors.map((s) => s.trim()),
        signatories: content.signatories.map((s) => s.trim()),
        preambulatoryClause: content.preambulatoryClause.map((clause) => {
            let text = clause.text.trim();
            // Ensure ends with comma
            text = text.replace(/[;.]$/, ',');
            if (!text.endsWith(',')) text += ',';
            return { text };
        }),
        operativeClauses: content.operativeClauses.map((clause, i, arr) => {
            let text = clause.text.trim();
            const isLast = i === arr.length - 1;

            // Fix ending punctuation
            if (isLast) {
                text = text.replace(/[;,]$/, '.');
                if (!text.endsWith('.')) text += '.';
            } else {
                text = text.replace(/[.,]$/, ';');
                if (!text.endsWith(';')) text += ';';
            }

            return {
                ...clause,
                number: i + 1, // Fix sequential numbering
                text,
                subClauses: clause.subClauses?.map((sub, si) => ({
                    ...sub,
                    letter: String.fromCharCode(97 + si), // a, b, c...
                    text: sub.text.trim(),
                    subSubClauses: sub.subSubClauses?.map((subsub, ssi) => ({
                        ...subsub,
                        numeral: toRomanNumeral(ssi + 1),
                        text: subsub.text.trim(),
                    })),
                })),
            };
        }),
    };
}

function toRomanNumeral(n: number): string {
    const numerals = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];
    return numerals[n - 1] ?? n.toString();
}
