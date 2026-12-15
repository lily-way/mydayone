'use strict';

// ==================================================
// Global State
// ==================================================

const S = window.STORY;
const app = document.querySelector('#app');
const help = document.querySelector('#help');
const typingSpeed = document.querySelector('#typing-speed');
const backMessage = document.querySelector('#back-message');

let generation = 0;
let question = 0;
let disposeTyping = () => {};

let playback;
let speed = 1;
let currentTest = welcome;
const debug = new URLSearchParams(location.search).get('debug') === '1';

function stopPlayback() {
    disposeTyping();
    disposeTyping = () => {};
    playback?.stop();
    playback = null;
}


// ==================================================
// Utility Functions
// ==================================================

function el(tag, cls, text) {
    const node = document.createElement(tag);

    if (cls) {
        node.className = cls;
    }

    if (text !== undefined) {
        node.textContent = text;
    }

    return node;
}


function button(label, fn, cls = 'primary') {
    const btn = el('button', cls, label);

    btn.type = 'button';
    btn.addEventListener('click', fn);

    return btn;
}


function screen(html) {
    generation++;

    stopPlayback();
    playback = new Playback(app, speed);
    if (debug) document.querySelector('#pause').textContent = 'Pause';

    document.querySelector('header').inert = false;
    app.innerHTML = html;
    help.hidden = false;
    help.open = false;
    backMessage.disabled = true;
    backMessage.onclick = null;

    return generation;
}


// ==================================================
// Welcome Screen
// ==================================================

function welcome() {
    currentTest = welcome;
    screen(`
        <section class="panel welcome">
            <h1 class="panel-title">Welcome to mydayone</h1>
            <div class="content">
                <p>Find a new friend who shares your interests and chat one-on-one.</p>
                <p>Answer six short questions about yourself and what you’re looking for in a friend. We’ll use your answers to suggest a match.</p>
                <button class="primary" id="start">Get started</button>
            </div>
        </section>
    `);

    help.hidden = true;

    document.querySelector('#start').onclick = () => {
        questionnaire();
    };
}


// ==================================================
// Scripted Typing Engine
// ==================================================

// Only the script decides whether the next key inserts or erases.
function typingPlan(text) {
    const actions = [];
    const insert = value => {
        for (const char of value) actions.push({ char, erase: false });
    };
    let cursor = 0;
    for (const match of text.matchAll(/\{retype:([^{}]*\|[^{}]*)\}/g)) {
        const [tag, body] = match;
        const [original, ...revisions] = body.split('|');
        insert(text.slice(cursor, match.index));
        insert(original);
        let current = Array.from(original);
        for (const revision of revisions) {
            const next = Array.from(revision);
            // Two-part tags erase exactly the marked text. In a chain, keep
            // the prefix shared by each pair of drafts (abotu → about → this).
            let keep = 0;
            if (revisions.length > 1) {
                while (keep < current.length && current[keep] === next[keep]) keep++;
            }
            for (let i = current.length - 1; i >= keep; i--) {
                actions.push({ char: current[i], erase: true });
            }
            insert(next.slice(keep));
            current = next;
        }
        cursor = match.index + tag.length;
    }
    insert(text.slice(cursor));
    return actions;
}

function scriptedTyping(input, actions, onReady, onSubmit) {
    let pos = 0;
    let done = false;
    const visible = [];

    input.value = '';
    input.readOnly = false;

    input.setAttribute('autocomplete', 'off');
    input.setAttribute('spellcheck', 'false');


    // Update the displayed text and cursor position.
    function paint() {
        input.value = visible.join('');

        input.setSelectionRange(
            input.value.length,
            input.value.length
        );

        input.scrollTop = input.scrollHeight;

        onReady(pos === actions.length, pos, input.value);
    }


    // Handle physical keyboard input.
    function key(event) {

        // Allow normal keyboard navigation.
        if (event.key === 'Tab') {
            return;
        }

        // Block native deletion even for modified Backspace shortcuts.
        const backspace = event.key === 'Backspace';
        if (backspace) event.preventDefault();

        // Ignore keyboard shortcuts.
        if (event.ctrlKey || event.metaKey || event.altKey) {
            return;
        }

        // Prevent the actual pressed character from appearing.
        event.preventDefault();

        // Prevent holding down a key from advancing text.
        if (event.repeat || input.readOnly || playback?.paused) {
            return;
        }

        // Submit only when the message is complete.
        if (event.key === 'Enter') {

            if (pos === actions.length && !done) {
                done = true;
                onSubmit();
            }

            return;
        }

        if (pos === actions.length) return;
        if (!backspace && Array.from(event.key).length !== 1) return;

        // Stop at corrections so scripted pauses and revisions stay visible.
        const erase = actions[pos].erase;
        const speed = typingSpeed.value;
        const limit = speed === 'word' ? actions.length : pos + Number(speed);
        let sawWord = false;
        while (pos < limit && pos < actions.length && actions[pos].erase === erase) {
            const char = actions[pos].char;
            if (speed === 'word' && /\S/.test(char)) {
                if (sawWord && /\s/.test(actions[pos - 1].char)) break;
                sawWord = true;
            }
            if (erase) visible.pop();
            else visible.push(char);
            pos++;
        }
        paint();
    }


    // Prevent native input events from modifying the text.
    // These handlers do not advance the scripted dialogue.
    function preventInput(event) {
        event.preventDefault();
    }


    // Register input handlers.
    input.addEventListener('keydown', key);
    input.addEventListener('beforeinput', preventInput);
    input.addEventListener('paste', preventInput);


    // Remove handlers when leaving the current input.
    function cleanup() {
        input.removeEventListener('keydown', key);
        input.removeEventListener('beforeinput', preventInput);
        input.removeEventListener('paste', preventInput);
    }


    disposeTyping = cleanup;

    paint();

    return cleanup;
}


// ==================================================
// Questionnaire
// ==================================================

function questionnaire() {
    currentTest = questionnaire;
    question = 0;
    showQuestion();
}

function showQuestion() {
    const q = S.questions[question];

    const isLastQuestion =
        question === S.questions.length - 1;

    screen(`
        <section class="panel">
            <div class="panel-title">
                <h1>Create your profile</h1>
                <span class="hint">Question ${question + 1} of ${S.questions.length}</span>
            </div>
            <progress aria-label="Profile progress"
                      max="${S.questions.length}" value="${question + 1}"></progress>

            <div class="content">
                <h2 id="question"></h2>
                <textarea
                    id="answer"
                    aria-labelledby="question"
                    placeholder="Type your answer…"
                ></textarea>
                <div class="actions">
                    <button class="primary" id="next" disabled>
                        ${isLastQuestion ? 'Find my match' : 'Continue'}
                    </button>
                </div>
            </div>
        </section>
    `);

    document.querySelector('#question').textContent = q.q;

    const input = document.querySelector('#answer');
    const next = document.querySelector('#next');

    let moving = false;

    function go() {
        if (moving || next.disabled || playback.paused) {
            return;
        }

        moving = true;

        disposeTyping();

        question++;

        if (question < S.questions.length) {
            showQuestion();
        } else {
            match();
        }
    }

    scriptedTyping(
        input,
        typingPlan(q.a),
        ready => {
            next.disabled = !ready;
        },
        go
    );

    next.onclick = go;

    input.focus();
}

// ==================================================
// Matching Screen
// ==================================================

async function match() {
    const token = screen(`
        <section class="panel">
            <h1 class="panel-title">Your match</h1>
            <div class="content match" role="status">
                <span class="spinner" aria-hidden="true"></span>
                Finding your match…
            </div>
        </section>
    `);


    await playback.wait(S.timing.match);

    // Stop if the player has left this screen.
    if (token !== generation) {
        return;
    }


    screen(`
        <section class="panel">
            <h1 class="panel-title">Your match</h1>
            <div class="content match">
                <div class="avatar" aria-hidden="true">A</div>
                <div>
                    <strong>Alex</strong>
                    <small>${S.compatibility}% compatibility</small>
                </div>
                <button id="chatstart" class="primary">Message Alex</button>
            </div>
        </section>
    `);


    document.querySelector('#chatstart').onclick = chat;
}


// ==================================================
// Chat Interface
// ==================================================

function chat() {
    openScene('scene');
}

function openScene(name, start = 0, history = [], origin = start, debugBranch = null, replay = null) {
    currentTest = () => openScene(name, origin);
    const startsWithChapter = S.scenes[name]?.[start]?.type === 'chapter';
    screen(`
        <section class="chat" ${startsWithChapter ? 'hidden' : ''}>

            <!-- Conversation Sidebar -->

            <aside class="sidebar">

                <h1>Messages</h1>

                <div class="contact">

                    <div class="avatar">
                        A
                    </div>

                    <div>
                        <strong>Alex</strong>
                        <small>${S.compatibility}% compatibility</small>
                    </div>

                </div>

            </aside>


            <!-- Main Conversation -->

            <div class="chatpane">

                <div class="chathead">

                    <div class="avatar">
                        A
                    </div>

                    <div>
                        <strong>Alex</strong>
                        <small>Online</small>
                    </div>

                </div>


                <!-- Message History -->

                <div
                    class="log"
                    id="log"
                    role="log"
                    aria-live="polite"
                >
                    <div id="typing" class="typing bubble" role="status"
                         aria-label="Alex is typing" hidden>
                        <i></i><i></i><i></i>
                    </div>
                </div>

                <!-- Message Composer -->

                <div class="composer">

                    <div
                        class="choices"
                        id="choices"
                    ></div>

                    <div class="compose-row">

                        <div class="draft-field">
                            <textarea id="draft" aria-label="Your message" disabled></textarea>
                            <div id="preview" aria-hidden="true" hidden></div>
                        </div>

                        <button
                            id="send"
                            class="primary"
                            disabled
                        >
                            Send
                        </button>

                    </div>

                    <div class="row">

                        <small
                            class="hint"
                            id="chatHint"
                        ></small>

                    </div>

                </div>

            </div>

        </section>

        <section id="chapter" aria-labelledby="chapter-title" hidden>
            <div class="chapter-banner">
                <strong>${S.protagonist} &amp; ${S.friend}</strong>
            </div>
            <ol id="chapter-history" aria-label="Chapters"></ol>
            <button class="primary" id="chapter-continue">Continue</button>
        </section>
    `);

    const dialogue = new Dialogue(playback);
    dialogue.debugBranch = debugBranch;
    if (name === 'scene') {
        // Reuse completed bubbles, with fresh timers and composer for the replay.
        const panel = document.querySelector('#chapter');
        let previous = origin - 1;
        for (const { index, node, replies } of [...history, { index: start }]) {
            for (const step of S.scenes[name].slice(previous + 1, index)) {
                if (step.type !== 'chapter') continue;
                dialogue.addChapter(panel, step, panel.querySelector('#chapter-continue'));
                dialogue.resumeDay(step);
            }
            if (node) {
                dialogue.typing.before(...replies, node);
                const id = S.scenes[name][index].id;
                if (id) dialogue.messages.set(id, node);
            }
            previous = index;
        }
        dialogue.scroll();
        backMessage.disabled = !history.length;
        dialogue.onMessage = (index, node, replies = []) => {
            // Restore edits and replay unsent-draft replies with their player turn.
            const edit = S.scenes[name][index].triggers?.find(t =>
                t.on === 'send' && t.action?.type === 'edit');
            const target = edit && dialogue.target(edit.action.target);
            const original = target && target.cloneNode(true);
            history.push({ index, node, replies, target, original });
            backMessage.disabled = false;
        };
        backMessage.onclick = () => {
            const last = history.pop();
            if (last.original) last.target.replaceChildren(...last.original.childNodes);
            openScene(name, last.index, history, origin);
        };

        // The choice stays a checkpoint. Ending indices belong to a different scene.
        dialogue.enterEnding = (decision, option, messages = []) => {
            dialogue.returnToChoice = () => openScene(name, decision, history.slice(), origin);
            dialogue.onMessage = (index, node, replies = []) => {
                messages.push({ index, node, replies });
            };
            backMessage.disabled = false;
            backMessage.onclick = () => {
                const last = messages.pop();
                if (!last) return dialogue.returnToChoice();
                openScene(name, decision, history, origin, null, { option, messages, index: last.index });
            };
        };
        if (replay) {
            dialogue.enterEnding(start, replay.option, replay.messages);
            dialogue.line(replay.option, 'bubble me');
            for (const { node, replies } of replay.messages) dialogue.typing.before(...replies, node);
            dialogue.scroll();
            return dialogue.run(replay.option.next, replay.index);
        }
    }
    dialogue.run(name, start);
}

document.querySelector('#restart').onclick = welcome;
document.addEventListener('click', event => {
    if (!help.contains(event.target)) help.open = false;
});
document.addEventListener('keydown', event => {
    if (help.open && event.key === 'Escape') {
        help.open = false;
        help.querySelector('summary').focus();
    }
});
document.querySelector('#home').onclick = event => {
    event.preventDefault();
    welcome();
};

window.addEventListener('pagehide', stopPlayback);
window.addEventListener('pageshow', event => {
    if (event.persisted) currentTest();
});

if (debug) {
    const bar = el('nav', 'debug');
    bar.setAttribute('aria-label', 'Developer tests');
    const demo = () => openScene('effects');
    const pause = button('Pause', () => {
        playback.configure(speed, !playback.paused);
        pause.textContent = playback.paused ? 'Resume' : 'Pause';
        if (!playback.paused) app.querySelector('textarea:enabled')?.focus();
    }, 'quiet');
    pause.id = 'pause';
    const rates = el('select');
    rates.setAttribute('aria-label', 'Playback speed');
    for (const value of [0.5, 1, 2]) {
        rates.add(new Option(value + '×', value, false, value === speed));
    }
    rates.onchange = () => {
        speed = Number(rates.value);
        playback.configure(speed, playback.paused);
        if (!playback.paused) app.querySelector('textarea:enabled')?.focus();
    };
    const chapters = el('select');
    chapters.setAttribute('aria-label', 'Jump to chapter without earlier history');
    chapters.add(new Option('Jump to chapter (empty history)', ''));
    for (const [name, steps] of Object.entries(S.scenes)) {
        steps.forEach((step, index) => {
            if (step.type !== 'chapter') return;
            const option = new Option(`${name} · Chapter ${step.number} · Day ${step.day}`);
            option.dataset.scene = name;
            // A closing card previews the chapter that starts after Continue.
            const transition = steps.findIndex(s => s.nextChapter?.number === step.number);
            const fallback = step.nextChapter && step.number === 1 ? 0 : index;
            option.dataset.start = transition < 0 ? fallback : transition;
            chapters.add(option);
            if (step.nextChapter && !steps.some(s => s.type === 'chapter' && s.number === step.nextChapter.number)) {
                const last = option.cloneNode();
                last.text = `${name} · Chapter ${step.nextChapter.number} · Day ${step.nextChapter.day}`;
                last.dataset.start = index;
                chapters.add(last);
            }
        });
    }
    const decision = S.scenes.scene.findIndex(step => step.final);
    if (decision >= 0) {
        for (const [label, branch] of [['Final choice', ''], ['Acceptance', 'acceptance'], ['Confrontation', 'confrontation']]) {
            const option = new Option(label);
            option.dataset.branch = branch;
            chapters.add(option);
        }
    }
    function testEnding(branch) {
        const history = S.scenes.scene.slice(decision - 3, decision).map((step, offset) => ({
            index: decision - 3 + offset, node: el('div', 'bubble', step.text), replies: []
        }));
        openScene('scene', decision, history, decision - 3, branch);
        currentTest = () => testEnding(branch);
    }
    chapters.onchange = () => {
        const { scene, start, branch } = chapters.selectedOptions[0].dataset;
        if (branch !== undefined) testEnding(branch);
        if (scene) openScene(scene, Number(start));
        chapters.selectedIndex = 0;
    };
    chapters.hidden = chapters.length === 1;

    const skip = el('input');
    skip.type = 'checkbox';
    skip.id = 'skip-fades';
    const label = el('label');
    label.append(skip, ' Skip fades');
    bar.append(
        button('Questionnaire', questionnaire, 'quiet'),
        button('Alex test', chat, 'quiet'),
        button('Effects demo', demo, 'quiet'),
        button('Restart test', () => currentTest(), 'quiet'),
        button('Replay effects', demo, 'quiet'),
        pause, rates, chapters, label
    );
    app.before(bar);
    new ResizeObserver(() => {
        document.body.style.setProperty('--debug-height', bar.offsetHeight + 'px');
    }).observe(bar);
}

welcome();
