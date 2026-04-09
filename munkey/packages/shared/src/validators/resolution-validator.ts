import { ResolutionContent, ValidationResult, ValidationError, ValidationWarning, Country } from '../types';
import { PREAMBULATORY_PHRASES, OPERATIVE_PHRASES } from '../constants/phrases';
import countriesData from '../constants/countries.json';

const countries = countriesData as Country[];

/** Build a lookup set of all valid country names + aliases (lowercased). */
function buildCountryLookup(): Set<string> {
    const set = new Set<string>();
    for (const c of countries) {
        set.add(c.name.toLowerCase());
        set.add(c.shortName.toLowerCase());
        for (const alias of c.aliases) {
            set.add(alias.toLowerCase());
        }
    }
    return set;
}

const COUNTRY_LOOKUP = buildCountryLookup();

function isValidCountry(name: string): boolean {
    return COUNTRY_LOOKUP.has(name.toLowerCase());
}

/**
 * BR-6: Resolution validation algorithm.
 * Deterministic — runs identically on frontend and backend.
 */
export function validateResolution(
    content: ResolutionContent,
    customPreambulatory: string[] = [],
    customOperative: string[] = [],
): ValidationResult {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    const allPreambulatory = [...PREAMBULATORY_PHRASES, ...customPreambulatory];
    const allOperative = [...OPERATIVE_PHRASES, ...customOperative];

    // BR-6.2: Header validation
    if (!content.committeeName?.trim()) {
        errors.push({ section: 'header', message: 'Committee name is required.' });
    }
    if (!content.topic?.trim()) {
        errors.push({ section: 'header', message: 'Topic is required.' });
    }
    if (!content.sponsors || content.sponsors.length === 0) {
        errors.push({ section: 'header', message: 'At least one sponsor is required.' });
    }

    // Validate country names in sponsors + signatories
    const allCountries = [...(content.sponsors ?? []), ...(content.signatories ?? [])];
    const seen = new Set<string>();
    for (const name of allCountries) {
        const lower = name.toLowerCase();
        if (!isValidCountry(name)) {
            errors.push({ section: 'country', message: `Invalid country name: "${name}".` });
        }
        if (seen.has(lower)) {
            errors.push({ section: 'country', message: `Duplicate country: "${name}".` });
        }
        seen.add(lower);
    }

    // BR-6.3: Preambulatory clause validation
    for (let i = 0; i < (content.preambulatoryClause ?? []).length; i++) {
        const clause = content.preambulatoryClause[i];
        const text = clause.text.trim();

        const startsWithPhrase = allPreambulatory.some((p) => text.startsWith(p));
        if (!startsWithPhrase) {
            errors.push({
                section: 'preambulatory',
                clauseIndex: i,
                message: `Preambulatory clause ${i + 1} must start with a recognized preambulatory phrase.`,
            });
        }

        if (!text.endsWith(',')) {
            errors.push({
                section: 'preambulatory',
                clauseIndex: i,
                message: `Preambulatory clause ${i + 1} must end with a comma.`,
            });
        }
    }

    // BR-6.4: Operative clause validation
    const opClauses = content.operativeClauses ?? [];
    for (let i = 0; i < opClauses.length; i++) {
        const clause = opClauses[i];
        const text = clause.text.trim();

        if (clause.number !== i + 1) {
            errors.push({
                section: 'operative',
                clauseIndex: i,
                message: `Operative clause ${i + 1} has incorrect numbering (found ${clause.number}).`,
            });
        }

        const startsWithPhrase = allOperative.some((p) => text.startsWith(p));
        if (!startsWithPhrase) {
            errors.push({
                section: 'operative',
                clauseIndex: i,
                message: `Operative clause ${i + 1} must start with a recognized operative phrase.`,
            });
        }

        const isLast = i === opClauses.length - 1;
        if (isLast && !text.endsWith('.')) {
            errors.push({
                section: 'operative',
                clauseIndex: i,
                message: 'Last operative clause must end with a period.',
            });
        } else if (!isLast && !text.endsWith(';')) {
            errors.push({
                section: 'operative',
                clauseIndex: i,
                message: `Operative clause ${i + 1} must end with a semicolon.`,
            });
        }
    }

    if (opClauses.length === 0) {
        warnings.push({ section: 'operative', message: 'No operative clauses found.' });
    }

    return { valid: errors.length === 0, errors, warnings };
}
