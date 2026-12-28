import util from "node:util";

class Pseudolocalizer {
    /**
     * Instantiates a Pseudolocalizer
     * @constructor
     * @param {number} relativeScale - Governs the relative size of the generated pseudolocalized string with respect to some input
     * @param {string} prefix - The character that defines the start of a pseudolocalization
     * @param {string} postfix - The character that defines the end of a pseudolocalization
     * @param {string} prePad - The characters between the prefix and the input added to meet the length determined by relativeScale
     * @param {string} postPad - The characters between the postfix and the input added to meet the length determined by relativeScale
     */
    constructor(relativeScale, prefix, postfix, prePad, postPad) {
        if (relativeScale && (typeof relativeScale !== "number" || relativeScale < 0.5)) {
            throw new Error(util.format("relativeScale should be greater than 0.5, but is \"%s\" instead", relativeScale));
        }

        this.relativeScale = relativeScale || 1.33;
        this.prefix = prefix !== undefined ? prefix : "ʕつ";
        this.postfix = postfix !== undefined ? postfix : "ʔつ";
        this.prePad = prePad !== undefined ? prePad : "•";
        this.postPad = postPad !== undefined ? postPad : "•";
    }

    /**
     * A convenience constructor featuring Chinese, Japansese and Korean characters
     * @constructor
     * @param {number} relativeScale - Governs the relative size of the generated pseudolocalized string with respect to some input
     * @param {string} prefix - The character that defines the start of a pseudolocalization
     * @param {string} postfix - The character that defines the end of a pseudolocalization
     * @param {string} prePad - The characters between the prefix and the input added to meet the length determined by relativeScale
     * @param {string} postPad - The characters between the postfix and the input added to meet the length determined by relativeScale
     */
    static CJK(relativeScale, prefix, postfix, prePad, postPad) {
        const open = "\uFF5F";
        const close = "\uFF60";
        const CJKPadding = "纬横糸씨"; // From "纬", "横糸" and "씨"
        return new Pseudolocalizer(relativeScale || 0.8, prefix || open, postfix || close, prePad || CJKPadding, postPad || CJKPadding);
    }

    /**
     * A convenience constructor featuring Latin, Cyrillic and Greek characters
     * @constructor
     * @param {number} relativeScale - Governs the relative size of the generated pseudolocalized string with respect to some input
     * @param {string} prefix - The character that defines the start of a pseudolocalization
     * @param {string} postfix - The character that defines the end of a pseudolocalization
     * @param {string} prePad - The characters between the prefix and the input added to meet the length determined by relativeScale
     * @param {string} postPad - The characters between the postfix and the input added to meet the length determined by relativeScale
     */
    static LCG(relativeScale, prefix, postfix, prePad, postPad) {
        const open = "«";
        const close = "»";
        const LCGPadding = "sгυ"; // From "subtegmine", "гав" and "υφάδι"
        return new Pseudolocalizer(relativeScale || 1.3, prefix || open, postfix || close, prePad || LCGPadding, postPad || LCGPadding);
    }

    /**
     * A convenience constructor featuring Arabic, Farsi (Persian?) and Bengali characters
     * @constructor
     * @param {number} relativeScale - Governs the relative size of the generated pseudolocalized string with respect to some input
     * @param {string} prefix - The character that defines the start of a pseudolocalization
     * @param {string} postfix - The character that defines the end of a pseudolocalization
     * @param {string} prePad - The characters between the prefix and the input added to meet the length determined by relativeScale
     * @param {string} postPad - The characters between the postfix and the input added to meet the length determined by relativeScale
     */
    static AFB(relativeScale, prefix, postfix, prePad, postPad) {
        const open = "『";
        const close = "』";
        const AFBPadding = "نپব"; // From "نسيج" and "پود" and "বুনন"
        return new Pseudolocalizer(relativeScale || 1.5, prefix || open, postfix || close, prePad || AFBPadding, postPad || AFBPadding);
    }

    /**
     * A convenience constructor featuring a mix of characters
     * @constructor
     * @param {number} relativeScale - Governs the relative size of the generated pseudolocalized string with respect to some input
     * @param {string} prefix - The character that defines the start of a pseudolocalization
     * @param {string} postfix - The character that defines the end of a pseudolocalization
     * @param {string} prePad - The characters between the prefix and the input added to meet the length determined by relativeScale
     * @param {string} postPad - The characters between the postfix and the input added to meet the length determined by relativeScale
     */
    static mix(relativeScale, prefix, postfix, prePad, postPad) {
        return new Pseudolocalizer(relativeScale || 1.5, prefix || "\uFF62", postfix || "\uFF63", prePad || "\u00DF\u04DC\u06A3", postPad || "\u2B53\u4EB6\uACA1");
    }

    /**
     * @param {string} string - The string to be pseudolocalized
     * @returns {string} - A pseudolocalized string
     */
    pseudolocalize(string) {
        if ((typeof string) !== "string") {
            throw new Error(util.format("Argument \"%s\" should be of type \"string\", but is \"%s\" instead", string, typeof string));
        }

        let computedPrePad = this.prePad;
        let computedPostPad = this.postPad;
        let stringLength = string.length;
        const pseudoStringLength = ~~(string.length * this.relativeScale);
        let paddingLength = ~~((pseudoStringLength - this.prefix.length - this.postfix.length - stringLength) / 2);

        if (paddingLength < 1) {
            stringLength = 1;
            paddingLength = 1;
            computedPrePad = generatePadding(computedPrePad, paddingLength);
            computedPostPad = generatePadding(computedPostPad, paddingLength);
        } else {
            computedPrePad = generatePadding(computedPrePad, paddingLength);
            computedPostPad = generatePadding(computedPostPad, paddingLength);
        }

        return this.prefix + computedPrePad + string.slice(0, stringLength) + computedPostPad + this.postfix;
    }

    /**
     * @param {object} object - The object containing strings to be pseudolocalized
     * @param {boolean|Array|object} [schema] - Optional schema marking which nested values to pseudolocalize
     * @returns {object} - A new object containing pseudolocalized strings
     */
    pseudolocalizeObject(object, schema) {
        if ((typeof object) !== "object") {
            throw new Error(util.format("Argument \"%s\" should be of type \"object\", but is \"%s\" instead", object, typeof object));
        }

        if (schema !== undefined) {
            return applySchema(this, object, schema);
        }

        var pseudolocalized = {};
        for (var property in object) {
            if (Object.prototype.hasOwnProperty.call(object, property)) {
                pseudolocalized[property] = this.pseudolocalize(object[property]);
            }
        }
        return pseudolocalized;
    }
}

/**
 * @param {string} padding - The string to be duplicated
 */
function* paddingGenerator(padding) {
    var computedPadding = padding;
    while (true) {  
        computedPadding += computedPadding;
        yield computedPadding;
    }
}

/**
 * @param {string} padding - The base string to be duplicated to create the padding string
 * @param {number} length - The length of the desired string
 */
function generatePadding(padding, length) {
    const padded = paddingGenerator(padding);
    while (padding.length < length) {
        padding = padded.next().value;
    }
    return padding.slice(0, length);
}

/**
 * Walks a value alongside a localization schema, leaving unmarked fields intact.
 * @param {Pseudolocalizer} pseudolocalizer - Instance used to pseudolocalize marked strings
 * @param {*} value - The value at the current schema node
 * @param {boolean|Array|object} schema - true to localize, false to keep, [sub] for arrays, {key: sub} for objects
 * @returns {*} - A new structure with marked strings pseudolocalized
 */
function applySchema(pseudolocalizer, value, schema) {
    if (schema === true) {
        return pseudolocalizer.pseudolocalize(value);
    }

    if (schema === false) {
        return value;
    }

    if (Array.isArray(schema)) {
        if (schema.length !== 1) {
            throw new Error(util.format("Array schema should contain exactly one element schema, but has %d instead", schema.length));
        }
        if (!Array.isArray(value)) {
            throw new Error(util.format("Argument \"%s\" should be an array to match schema", value));
        }
        return value.map(item => applySchema(pseudolocalizer, item, schema[0]));
    }

    if (schema !== null && typeof schema === "object") {
        if (value === null || typeof value !== "object" || Array.isArray(value)) {
            throw new Error(util.format("Argument \"%s\" should be a plain object to match schema", value));
        }
        const pseudolocalized = {};
        for (const property in value) {
            if (Object.prototype.hasOwnProperty.call(value, property)) {
                pseudolocalized[property] = Object.prototype.hasOwnProperty.call(schema, property)
                    ? applySchema(pseudolocalizer, value[property], schema[property])
                    : value[property];
            }
        }
        return pseudolocalized;
    }

    throw new Error(util.format("Schema should be a boolean, array, or object, but is \"%s\" instead", schema === null ? "null" : typeof schema));
}

export { Pseudolocalizer };
export default Pseudolocalizer;
