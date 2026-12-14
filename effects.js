'use strict';

const Effects = (() => {
    const defaults = {
        delay: 850, eraseSpeed: 35, typeSpeed: 45, speed: 60,
        hold: 350, interval: 200, repeat: 1, intensity: 1,
        glitch: 300, scramble: 600, flicker: 400, fade: 500,
        shake: 400, blur: 600, ...window.STORY.effectDefaults
    };
    const visuals = ['glitch', 'shake', 'flicker', 'blur', 'fade', 'strike'];
    const names = [...visuals, 'rewrite', 'replace', 'scramble', 'leak', 'cycle', 'pause'];

    // Split only at the current nesting level.
    function parts(text) {
        let depth = 0;
        const result = [''];
        for (const c of text) {
            if (c === '{') depth++;
            if (c === '}') depth--;
            if (!depth && c === '|') result.push('');
            else result[result.length - 1] += c;
        }
        return result;
    }

    function parse(text, parent, jobs) {
        let start = 0;
        while (start < text.length) {
            const open = text.indexOf('{', start);
            if (open < 0) {
                parent.append(text.slice(start));
                break;
            }
            parent.append(text.slice(start, open));
            let end = open + 1;
            let depth = 1;
            while (depth && end < text.length) {
                if (text[end] === '{') depth++;
                if (text[end] === '}') depth--;
                end++;
            }
            const body = text.slice(open + 1, end - 1);
            const colon = body.indexOf(':');
            if (depth || colon < 0) {
                parent.append(text.slice(open, end));
                start = end;
                continue;
            }
            const [name, ...attrs] = body.slice(0, colon).trim().split(/\s+/);
            const options = {};
            for (const attr of attrs) {
                const [key, value] = attr.split('=');
                if (Number.isFinite(+value) && +value >= 0) options[key] = +value;
                else console.warn('Invalid effect parameter', attr);
            }
            const [first, ...rest] = parts(body.slice(colon + 1));
            const span = document.createElement('span');
            parent.append(span);
            if (name === 'pause') options.duration = Number(first) || 0;
            else parse(first, span, jobs);
            if (names.includes(name)) jobs.push({ name, span, options, rest });
            else console.warn('Unknown effect', name);
            start = end;
        }
    }

    function prepare(text) {
        const fragment = document.createDocumentFragment();
        const jobs = [];
        parse(text, fragment, jobs);
        return { fragment, jobs };
    }

    async function perform(clock, job) {
        const { name, span, options, rest } = job;
        const o = { ...defaults, ...options };
        const duration = options.duration ?? defaults[name];
        const wait = ms => clock.wait(ms);
        if (name === 'pause') return wait(duration);
        if (!span.isConnected) return;
        const original = span.textContent;
        const final = rest.at(-1) ?? original;
        const hold = options.hold ?? options.duration ?? defaults.hold;
        // Branches retain the history. Settle interrupted animations there.
        const settle = () => {
            if (!span.isConnected) return;
            span.classList.remove('fx-' + name);
            if (name === 'fade') span.style.opacity = '0';
            else if (name === 'strike') span.classList.add('fx-strike');
            else if (!visuals.includes(name)) span.textContent = final;
        };
        clock.signal.addEventListener('abort', settle, { once: true });
        try {
            await animate();
        } finally {
            clock.signal.removeEventListener('abort', settle);
        }

        async function animate() {
            for (let n = 0; n < o.repeat; n++) {
                if (n) await wait(o.interval);
                if (!span.isConnected) return;
                if (visuals.includes(name)) {
                    span.style.setProperty('--strength', o.intensity);
                    span.style.setProperty('--duration', duration + 'ms');
                    span.style.setProperty('--period', (options.speed ?? 120) + 'ms');
                    span.classList.add('fx-' + name);
                    clock.syncAnimations(span);
                    if (name === 'strike') return;
                    await wait(duration);
                    span.classList.remove('fx-' + name);
                    if (name === 'fade' && n + 1 === o.repeat) span.style.opacity = '0';
                } else if (name === 'scramble') {
                    const saved = [...span.childNodes];
                    const until = clock.now() + duration;
                    while (clock.now() < until && span.isConnected) {
                        span.textContent = Array.from(original, c =>
                            /\s/.test(c) ? c : String.fromCharCode(65 + Math.floor(Math.random() * 26))
                        ).join('');
                        await wait(Math.min(o.speed, until - clock.now()));
                    }
                    span.replaceChildren(...saved);
                } else if (name === 'rewrite') {
                    const chars = Array.from(original);
                    span.textContent = original;
                    if (options.hold) await wait(options.hold);
                    while (chars.length && span.isConnected) {
                        await wait(options.eraseSpeed ?? options.speed ?? defaults.eraseSpeed);
                        chars.pop();
                        span.textContent = chars.join('');
                    }
                    for (const c of final) {
                        if (!span.isConnected) return;
                        await wait(options.typeSpeed ?? options.speed ?? defaults.typeSpeed);
                        span.textContent += c;
                    }
                } else {
                    const phrases = name === 'cycle' ? [original, ...rest] : [original, final];
                    for (let i = 0; i < phrases.length; i++) {
                        span.textContent = phrases[i];
                        if (i < phrases.length - 1 && name !== 'replace') await wait(hold);
                    }
                }
            }
        }
    }

    // Absolute cues share an origin but never hold up the sequential lane.
    function play(clock, jobs, origin = clock.now()) {
        let sequence = Promise.resolve();
        const independent = [];
        for (const job of jobs) {
            const { at, delay } = job.options;
            if (at != null) {
                independent.push(clock.wait(at + origin - clock.now()).then(() => perform(clock, job)));
            } else {
                sequence = sequence.then(async () => {
                    const ms = delay ?? (job.name === 'pause' ? 0 : defaults.delay);
                    if (ms) await clock.wait(ms);
                    await perform(clock, job);
                });
            }
        }
        const finished = Promise.all([sequence, ...independent]);
        // Rewinding can retain a bubble before its delayed replacement starts.
        const settlePending = () => {
            for (const { span, rest } of jobs) {
                if (rest.length && span.isConnected) span.textContent = rest.at(-1);
            }
        };
        if (!jobs.some(job => job.rest.length)) return finished;
        clock.signal.addEventListener('abort', settlePending, { once: true });
        return finished.finally(() => clock.signal.removeEventListener('abort', settlePending));
    }

    function locate(text, phrase, occurrence = 1) {
        let index = -1;
        for (let i = 0; i < occurrence; i++) {
            index = text.indexOf(phrase, i ? index + phrase.length : 0);
            if (index < 0) break;
        }
        return index;
    }

    // A DOM range can span plain text and earlier inline effects.
    function wrap(node, phrase, occurrence) {
        const index = locate(node.textContent, phrase, occurrence);
        if (index < 0 || !phrase) return null;
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        let offset = 0;
        while (walker.nextNode()) {
            const part = walker.currentNode;
            const end = offset + part.length;
            if (index >= offset && index < end) range.setStart(part, index - offset);
            if (index + phrase.length <= end) {
                range.setEnd(part, index + phrase.length - offset);
                const span = document.createElement('span');
                span.append(range.extractContents());
                range.insertNode(span);
                return span;
            }
            offset = end;
        }
    }

    async function modify(clock, node, step) {
        const name = !step.effect || step.effect === 'instant' ? 'replace' : step.effect;
        if (!names.includes(name)) return console.warn('Unknown effect', name);
        const phrase = step.find ?? step.phrase ?? node.textContent;
        const span = wrap(node, phrase, step.occurrence);
        if (!span) return console.warn('Missing phrase', phrase);
        const rest = step.values ?? [step.replace ?? step.text ?? phrase];
        await perform(clock, { name, span, rest, options: step });
    }

    return { prepare, play, modify, locate, defaults };
})();
