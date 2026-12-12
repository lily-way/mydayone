'use strict';

// ==================================================
// Global State
// ==================================================

const S = window.STORY;
const app = document.querySelector('#app');
const restart = document.querySelector('#restart');

let generation = 0;
let question = 0;
let disposeTyping = () => {};

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));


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

    disposeTyping();

    app.innerHTML = html;
    restart.hidden = false;

    return generation;
}


// ==================================================
// Welcome Screen
// ==================================================

function welcome() {
    screen(`
        <section class="welcome">
            <div>
                <div class="eyebrow">
                    Friendship starts here
                </div>

                <h1>
                    Find your<br>
                    day one.
                </h1>

                <p class="lede">
                    Making friends isn't always easy.
                    Finding someone who truly gets you should be.
                </p>

                <p>
                    mydayone matches you with someone based on who you
                    are, not what you look like. No photos, no swiping,
                    no pressure. Just meaningful conversations.
                </p>

                <div class="steps">

                    <div class="step">
                        <b>01</b>
                        <div>
                            <strong>Tell us about yourself</strong>
                            <small>
                                Take a short personality questionnaire.
                            </small>
                        </div>
                    </div>

                    <div class="step">
                        <b>02</b>
                        <div>
                            <strong>Meet your match</strong>
                            <small>
                                Find someone on your wavelength.
                            </small>
                        </div>
                    </div>

                    <div class="step">
                        <b>03</b>
                        <div>
                            <strong>Make a real connection</strong>
                            <small>
                                One conversation at a time.
                            </small>
                        </div>
                    </div>

                </div>

                <button class="primary" id="start">
                    Find my day one →
                </button>
            </div>

            <div class="art" aria-hidden="true">

                <div class="sample">
                    do you ever feel like nobody really gets you?
                </div>

                <div class="sample right">
                    all the time actually
                </div>

                <div class="sample">
                    okay so it's not just me :)
                </div>

                <div class="art-caption">
                    Someone made for you.
                </div>

            </div>
        </section>
    `);

    restart.hidden = true;

    document.querySelector('#start').onclick = () => {
        question = 0;
        showQuestion();
    };
}


// ==================================================
// Scripted Typing Engine
// ==================================================

// Each physical character keypress reveals exactly one
// character of the predetermined text.
//
// The player's actual keystrokes are not stored or used.

function scriptedTyping(input, text, onReady, onSubmit) {
    let pos = 0;
    let done = false;

    const chars = Array.from(text);

    input.value = '';
    input.readOnly = false;

    input.setAttribute('autocomplete', 'off');
    input.setAttribute('spellcheck', 'false');


    // Update the displayed text and cursor position.
    function paint() {
        input.value = chars.slice(0, pos).join('');

        input.setSelectionRange(
            input.value.length,
            input.value.length
        );

        input.scrollTop = input.scrollHeight;

        onReady(pos === chars.length);
    }


    // Handle physical keyboard input.
    function key(event) {

        // Allow normal keyboard navigation.
        if (event.key === 'Tab') {
            return;
        }

        // Ignore keyboard shortcuts.
        if (event.ctrlKey || event.metaKey || event.altKey) {
            return;
        }

        // Prevent the actual pressed character from appearing.
        event.preventDefault();

        // Prevent holding down a key from advancing text.
        if (event.repeat) {
            return;
        }

        // Submit only when the message is complete.
        if (event.key === 'Enter') {

            if (pos === chars.length && !done) {
                done = true;
                onSubmit();
            }

            return;
        }

        // Remove one character.
        if (event.key === 'Backspace') {
            pos = Math.max(0, pos - 1);
        }

        // Reveal exactly one character.
        else if (event.key.length === 1) {
            pos = Math.min(chars.length, pos + 1);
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

    return {

        // Immediately reveal the entire message.
        fill() {
            pos = chars.length;
            paint();
        },

        cleanup
    };
}


// ==================================================
// Questionnaire
// ==================================================

function showQuestion() {
    const q = S.questions[question];

    const progress =
        (question + 1) / S.questions.length * 100;

    const isLastQuestion =
        question === S.questions.length - 1;


    screen(`
        <section class="card">

            <div class="row">

                <span class="eyebrow">
                    Getting to know you
                </span>

                <span class="hint">
                    ${question + 1} of ${S.questions.length}
                </span>

            </div>

            <div
                class="progress"
                role="progressbar"
                aria-valuemin="0"
                aria-valuemax="${S.questions.length}"
                aria-valuenow="${question + 1}"
            >
                <div style="width: ${progress}%"></div>
            </div>

            <h2 id="question"></h2>

            <p id="qhint"></p>

            <textarea
                id="answer"
                aria-labelledby="question"
                placeholder="Type your answer…"
            ></textarea>

            <div class="hint">
                Press any keys to reveal Jamie's answer.
            </div>

            <div class="actions">

                <button class="quiet" id="fill">
                    Reveal answer
                </button>

                <button class="primary" id="next" disabled>
                    ${
                        isLastQuestion
                            ? 'Find my match →'
                            : 'Continue →'
                    }
                </button>

            </div>

        </section>
    `);


    document.querySelector('#question').textContent = q.q;

    document.querySelector('#qhint').textContent =
        q.hint || 'Take a moment to think about what feels true to you.';


    const input = document.querySelector('#answer');
    const next = document.querySelector('#next');
    const fill = document.querySelector('#fill');

    let moving = false;


    // Advance to the next question or matching screen.
    function go() {
        if (moving || next.disabled) {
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


    const typing = scriptedTyping(
        input,
        q.a,
        ready => {
            next.disabled = !ready;
        },
        go
    );


    next.onclick = go;

    fill.onclick = () => {
        typing.fill();
    };

    input.focus();
}


// ==================================================
// Matching Screen
// ==================================================

async function match() {
    const token = screen(`
        <section class="card match">

            <div class="eyebrow">
                Finding your day one
            </div>

            <h2>
                Looking for your match…
            </h2>

            <p>
                Comparing personalities and shared values.
            </p>

            <div class="progress">
                <div style="width: 65%"></div>
            </div>

        </section>
    `);


    await sleep(1100);

    // Stop if the player has left this screen.
    if (token !== generation) {
        return;
    }


    screen(`
        <section class="card match">

            <div class="eyebrow">
                It's a match!
            </div>

            <div class="avatar" aria-hidden="true">
                A
            </div>

            <h2>
                Meet Alex.
            </h2>

            <span class="badge">
                ${S.compatibility}% compatibility
            </span>

            <p>
                Every great friendship starts with a hello.
            </p>

            <button id="chatstart" class="primary">
                Say hello →
            </button>

        </section>
    `);


    document.querySelector('#chatstart').onclick = chat;
}


// ==================================================
// Chat Interface
// ==================================================

function chat() {
    const token = screen(`
        <section class="chat">

            <!-- Conversation Sidebar -->

            <aside class="sidebar">

                <div class="eyebrow">
                    Your messages
                </div>

                <div class="contact">

                    <div class="avatar">
                        A
                    </div>

                    <div>
                        <strong>Alex</strong>
                        <small>98% compatibility</small>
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
                        <small>● Online</small>
                    </div>

                </div>


                <!-- Message History -->

                <div
                    class="log"
                    id="log"
                    role="log"
                    aria-live="polite"
                ></div>


                <!-- Typing Indicator -->

                <div
                    class="typing"
                    id="typing"
                    aria-live="polite"
                ></div>


                <!-- Message Composer -->

                <div class="composer">

                    <div
                        class="choices"
                        id="choices"
                    ></div>

                    <div class="compose-row">

                        <textarea
                            id="draft"
                            aria-label="Your message"
                            placeholder="Waiting for Alex…"
                            disabled
                        ></textarea>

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

                        <button
                            class="quiet"
                            id="reveal"
                            hidden
                        >
                            Reveal text
                        </button>

                    </div>

                </div>

            </div>

        </section>
    `);


    // ----------------------------------------------
    // Chat Elements
    // ----------------------------------------------

    const log = document.querySelector('#log');
    const status = document.querySelector('#typing');
    const draft = document.querySelector('#draft');
    const send = document.querySelector('#send');
    const choices = document.querySelector('#choices');
    const reveal = document.querySelector('#reveal');
    const hint = document.querySelector('#chatHint');


    // Check whether this chat session is still active.
    const alive = () => generation === token;


    // Scroll to the most recent message.
    function scroll() {
        log.scrollTop = log.scrollHeight;
    }


    // Append an element to the conversation history.
    function line(text, cls) {
        const node = el('div', cls, text);

        log.append(node);

        scroll();

        return node;
    }


    // ==============================================
    // Incoming Messages and Text Effects
    // ==============================================

    async function renderMessage(text) {
        const bubble = line('', 'bubble');

        // Recognized inline effect tags:
        //
        // {rewrite:old|new}
        // {scramble:text}
        // {glitch:text}

        const re = /\{(rewrite|scramble|glitch):([^{}]+)\}/g;

        let last = 0;
        let match;

        const effects = [];


        // Separate ordinary text from affected text.
        while ((match = re.exec(text))) {

            bubble.append(
                document.createTextNode(
                    text.slice(last, match.index)
                )
            );

            const span = el(
                'span',
                '',
                match[2].split('|')[0]
            );

            bubble.append(span);

            effects.push({
                span,
                kind: match[1],
                value: match[2]
            });

            last = re.lastIndex;
        }


        // Append any remaining ordinary text.
        bubble.append(
            document.createTextNode(text.slice(last))
        );

        scroll();


        // Execute the effects in order.
        for (const { span, kind, value } of effects) {

            await sleep(850);

            if (!alive()) {
                return;
            }


            // --------------------------------------
            // Rewrite Effect
            // --------------------------------------

            if (kind === 'rewrite') {
                const [old, final = ''] = value.split('|');


                // Delete the original phrase.
                for (let i = old.length; i >= 0; i--) {
                    span.textContent = old.slice(0, i);

                    await sleep(35);

                    if (!alive()) {
                        return;
                    }
                }


                // Type the replacement phrase.
                for (let i = 1; i <= final.length; i++) {
                    span.textContent = final.slice(0, i);

                    await sleep(45);

                    if (!alive()) {
                        return;
                    }
                }
            }


            // --------------------------------------
            // Glitch Effect
            // --------------------------------------

            else if (kind === 'glitch') {
                span.className = 'glitch';

                await sleep(350);

                if (!alive()) {
                    return;
                }

                span.className = '';
            }


            // --------------------------------------
            // Scramble Effect
            // --------------------------------------

            else {
                const symbols = '#%?012';

                for (let i = 0; i < 8; i++) {

                    span.textContent = Array.from(
                        value,
                        char => {
                            if (char === ' ') {
                                return char;
                            }

                            return symbols[
                                Math.floor(
                                    Math.random() * symbols.length
                                )
                            ];
                        }
                    ).join('');


                    await sleep(65);

                    if (!alive()) {
                        return;
                    }
                }

                // Restore the original text.
                span.textContent = value;
            }
        }
    }


    // ==============================================
    // Outgoing Player Messages
    // ==============================================

    function player(text) {
        return new Promise(resolve => {

            if (!alive()) {
                return resolve();
            }


            // Enable the message composer.
            draft.disabled = false;
            draft.placeholder = 'Type a message…';

            hint.textContent =
                'Press any keys, then Enter to send.';

            reveal.hidden = false;

            let sent = false;


            // Submit the completed message.
            function submit() {

                if (sent || send.disabled || !alive()) {
                    return;
                }

                sent = true;

                typing.cleanup();


                // Add the player's message to the chat.
                line(text, 'bubble me');


                // Reset the composer while waiting.
                draft.value = '';
                draft.disabled = true;
                draft.placeholder = 'Waiting for Alex…';

                send.disabled = true;
                reveal.hidden = true;

                hint.textContent = '';

                resolve();
            }


            // Start scripted typing.
            const typing = scriptedTyping(
                draft,
                text,
                ready => {
                    send.disabled = !ready;
                },
                submit
            );


            send.onclick = submit;

            reveal.onclick = () => {
                typing.fill();
            };

            draft.focus();
        });
    }


    // ==============================================
    // Story Engine
    // ==============================================

    async function run(name) {

        for (const step of S.scenes[name]) {

            if (!alive()) {
                return;
            }


            // --------------------------------------
            // Date Separator / Time Skip
            // --------------------------------------

            if (step.type === 'date') {

                line(step.text, 'date');

                await sleep(300);
            }


            // --------------------------------------
            // Incoming Friend Message
            // --------------------------------------

            else if (step.type === 'friend') {

                status.textContent = 'Alex is typing…';

                await sleep(step.delay || 700);

                if (!alive()) {
                    return;
                }

                status.textContent = '';

                await renderMessage(step.text);
            }


            // --------------------------------------
            // Outgoing Player Message
            // --------------------------------------

            else if (step.type === 'player') {

                await player(step.text);
            }


            // --------------------------------------
            // Dialogue Choice
            // --------------------------------------

            else if (step.type === 'choice') {

                const option = await new Promise(resolve => {

                    hint.textContent =
                        'Choose how to respond.';


                    for (const o of step.options) {

                        const choiceButton = button(
                            o.label,
                            () => {
                                choices.replaceChildren();
                                resolve(o);
                            },
                            ''
                        );

                        choices.append(choiceButton);
                    }
                });


                if (!alive()) {
                    return;
                }


                // Type the selected response.
                await player(option.text);


                // Jump to the selected story branch.
                return run(option.next);
            }


            // --------------------------------------
            // Ending
            // --------------------------------------

            else if (step.type === 'end') {

                line(step.text, 'date');

                hint.textContent =
                    'End of the mechanics demo. Restart to try another choice.';
            }
        }
    }


    // Begin the introductory conversation.
    run('intro');
}


// ==================================================
// Navigation
// ==================================================

restart.onclick = welcome;

document.querySelector('#home').onclick = event => {
    event.preventDefault();
    welcome();
};


// ==================================================
// Initialize Game
// ==================================================

welcome();
