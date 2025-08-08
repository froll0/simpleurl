/*
* Fast URL access
*/
class SimpleURL {
    constructor(url) {
        try {
            if (url instanceof URL) {
                this.location = url;
            } else if (typeof url === 'string') {
                this.location = new URL(url);
            } else if (!url && typeof window !== 'undefined' && window.location) {
                this.location = new URL(window.location.href);
            } else {
                // For Node.js environment where window is not defined, and no URL is passed.
                // We can't default to anything meaningful, so we should throw.
                if (typeof url === 'undefined') {
                    throw new Error('URL must be provided in a non-browser environment.');
                }
                this.location = new URL(url);
            }
        } catch (e) {
            SimpleURL.#error('invalid', { variableName: 'url', value: url, error: e.message });
        }
    }

    /*
     * Private utility
     */

    static #varType(variable) {
        return Object.prototype.toString.call(variable).slice(8, -1);
    }

    static #objToArray(object) {
        if (SimpleURL.#varType(object) === 'Object') {
            return Object.values(object);
        }
        return object;
    }

    static #error(type, extra) {
        let errorMsg;
        switch (type) {
            case 'invalid':
                errorMsg = `Invalid parameter: ${extra.variableName}. Got ${SimpleURL.#varType(extra.value)} for value: ${extra.value}. ${extra.error || ''}`;
                break;
            case 'custom':
                errorMsg = extra;
                break;
            default:
                errorMsg = 'Generic error';
                break;
        }
        console.error(`SimpleURL Error: ${errorMsg}`);
        // Returning false for backward compatibility with original design
        return false;
    }

    /*
     * Class methods
     */

    get(params) {
        const urlParams = new URLSearchParams(this.location.search);
        if (typeof params === 'string') {
            return urlParams.get(params);
        }

        const paramsArray = SimpleURL.#objToArray(params);
        if (Array.isArray(paramsArray)) {
            return paramsArray.map(param => urlParams.get(param));
        }

        return null;
    }

    add(params) {
        if (SimpleURL.#varType(params) !== 'Object' || params === null) {
            return SimpleURL.#error('invalid', { variableName: 'params', variableType: 'object', value: params });
        }

        for (const param in params) {
            if (Object.hasOwnProperty.call(params, param)) {
                this.location.searchParams.append(param, params[param]);
            }
        }

        return this;
    }

    remove(params) {
        const paramsToRemove = Array.isArray(params) ? params : [params];
        paramsToRemove.forEach(param => {
            this.location.searchParams.delete(param);
        });
        return this;
    }

    replace(paramsRemove, paramsAdd) {
        this.remove(paramsRemove);
        this.add(paramsAdd);
        return this;
    }

    change(params) {
        if (SimpleURL.#varType(params) !== 'Object' || params === null) {
            return SimpleURL.#error('invalid', { variableName: 'params', variableType: 'object', value: params });
        }

        for (const param in params) {
             if (Object.hasOwnProperty.call(params, param)) {
                this.location.searchParams.set(param, params[param]);
            }
        }

        return this;
    }

    build(params) {
        const buildedUrl = new URL(this.location.origin + this.location.pathname);

        if (SimpleURL.#varType(params) === 'Object' && params !== null) {
            for (const param in params) {
                if (Object.hasOwnProperty.call(params, param)) {
                    buildedUrl.searchParams.append(param, params[param]);
                }
            }
            return buildedUrl.href;
        } else {
            return SimpleURL.#error('invalid', { variableName: 'params', variableType: 'object', value: params });
        }
    }

    clean() {
        this.location.search = '';
        return this;
    }

    value() {
        return this.location.href;
    }
}

module.exports = SimpleURL;
