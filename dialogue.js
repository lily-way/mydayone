'use strict';

const events = ['typingStart', 'typing', 'typingComplete', 'send',
    'messageAppear', 'choiceSelected', 'sceneStart', 'idle'];
const actions = ['friend', 'typing', 'stopTyping', 'wait', 'edit', 'effect',
    'delete', 'system', 'date', 'sequence'];

// A phrase can finish in a temporary draft, even if it never gets sent.
// Count non-overlapping matches, reopening a range if it gets erased.
function phraseThreshold(plan, phrase, occurrence) {
    let visible = '';
    let lastEnd = 0;
    for (const [index, action] of plan.entries()) {
        if (action.erase) {
            visible = visible.slice(0, -action.char.length);
            lastEnd = Math.min(lastEnd, visible.length);
        } else {
            visible += action.char;
            if (visible.length - lastEnd >= phrase.length && visible.endsWith(phrase)) {
                if (--occurrence === 0) return index + 1;
                lastEnd = visible.length;
            }
        }
    }
    return -1;
}

// Compile thresholds once, against the scripted message, never the keyboard.
function compileTriggers(list, context, plan = []) {
    if (list == null) return [];
    if (!Array.isArray(list)) {
        console.warn('Expected a trigger array', list);
        return [];
    }
    return list.flatMap(trigger => {
        const invalid = () => {
            console.warn('Invalid trigger', trigger);
            return [];
        };
        if (!events.includes(trigger?.on)) return invalid();
        const allowed = context === 'player' ? events.slice(0, 4).concat('idle') : [context];
        if (!allowed.includes(trigger.on)) return invalid();
        const steps = [trigger.action ?? trigger.actions].flat();
        if (!steps.length || steps.some(s => !actions.includes(s?.type))) return invalid();
        for (const key of ['delay', 'duration']) {
            if (trigger[key] != null && (!Number.isFinite(trigger[key]) || trigger[key] < 0)) {
                return invalid();
            }
        }
        let threshold;
        if (trigger.on === 'typing') {
            const { character, progress, phrase, occurrence = 1 } = trigger;
            if ([character, progress, phrase].filter(v => v != null).length !== 1) return invalid();
            const length = plan.length;
            if (phrase != null) {
                if (typeof phrase !== 'string' || !phrase || !Number.isInteger(occurrence) || occurrence < 1) {
                    return invalid();
                }
                threshold = phraseThreshold(plan, phrase, occurrence);
            } else if (progress != null) {
                if (!Number.isFinite(progress) || progress < 0 || progress > 1) return invalid();
                threshold = Math.max(1, Math.ceil(length * progress));
            } else threshold = character;
            if (!Number.isInteger(threshold) || threshold < 1 || threshold > length) return invalid();
        }
        return [{ ...trigger, steps, threshold, fired: false }];
    });
}

class Dialogue {
    constructor(clock) {
        this.clock = clock;
        this.messages = new Map();
        this.pending = new Set();
        this.day = 0;
        this.indicator = 0;
        for (const id of ['log', 'typing', 'draft', 'preview', 'send', 'choices']) {
            this[id] = document.getElementById(id);
        }
    }

    async run(name, start = 0) {
        const steps = S.scenes[name];
        if (!steps) return console.warn('Missing scene', name);
        if (!start) this.emit(compileTriggers(S.sceneTriggers?.[name], 'sceneStart'), 'sceneStart');
        for (let index = start; index < steps.length; index++) {
            const step = steps[index];
            if (this.clock.signal.aborted) return;
            if (step.type === 'choice') {
                const option = await this.choose(step);
                if (step.final) this.enterEnding(index, option);
                await this.player(option);
                if (option.next) {
                    this.hideTyping();
                    this.clock.stop();
                    this.pending.clear();
                    this.clock = playback = new Playback(app, speed);
                    return this.run(option.next);
                }
            } else if (step.type === 'chapter') {
                await this.chapter(step);
            } else if (step.type === 'player') await this.player(step, index);
            else if (step.type === 'end') {
                if (step.credits) await this.credits();
                else if (step.text) this.line(step, 'date');
                return;
            } else await this.execute(step, index);
        }
    }

    // Allow background cues to run during dialogue, then finish before a time skip.
    track(job) {
        this.pending.add(job);
        job.finally(() => this.pending.delete(job));
    }

    async fade(chat, opacity, duration) {
        const skip = document.querySelector('#skip-fades');
        if (!duration || skip?.checked || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const animation = chat.animate({ opacity }, { duration, fill: 'forwards' });
        this.clock.syncAnimations(chat);
        const finish = () => {
            if (skip.checked && !this.clock.paused) animation.finish();
        };
        skip?.addEventListener('change', finish);
        try {
            await animation.finished;
        } catch (error) {
            if (!this.clock.signal.aborted) throw error;
        } finally {
            skip?.removeEventListener('change', finish);
            animation.cancel();
        }
    }

    // A previewed chapter already has a row when its conversation ends.
    addChapter(panel, step, next) {
        const list = panel.querySelector('#chapter-history');
        const previous = list.lastElementChild;
        if (previous?.dataset.chapter === String(step.number)) {
            if (step.nextChapter) this.addChapter(panel, step.nextChapter, next);
            return;
        }
        if (previous) {
            previous.removeAttribute('aria-current');
            previous.querySelector('h1').removeAttribute('id');
        }

        const date = this.calendarDate(step.day);
        const stamp = el('time');
        stamp.dateTime = date.toISOString().slice(0, 10);
        const label = date.toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', timeZone: 'UTC'
        });
        stamp.append(el('strong', '', label), el('span', '', date.getUTCFullYear()));

        const row = el('li');
        row.dataset.chapter = step.number;
        row.setAttribute('aria-current', 'step');
        const details = el('div', 'chapter-details');
        const heading = el('h1', '', `Chapter ${step.number}`);
        heading.id = 'chapter-title';
        details.append(heading);
        row.append(stamp, details, next);
        list.append(row);
        if (step.nextChapter) this.addChapter(panel, step.nextChapter, next);
    }

    async chapter(step) {
        const { signal } = this.clock;
        while (this.pending.size) await Promise.all(this.pending);
        if (signal.aborted) return;
        this.hideTyping();

        const chat = this.log.closest('.chat');
        const panel = document.querySelector('#chapter');
        const next = panel.querySelector('#chapter-continue');
        if (!chat.hidden) {
            await this.fade(chat, [1, 0], step.fadeOut ?? S.chapterTiming.fadeOut);
            if (signal.aborted) return;
            chat.hidden = true;
        }

        this.addChapter(panel, step, next);
        panel.hidden = false;
        next.focus();
        await new Promise(resolve => {
            const proceed = () => {
                if (this.clock.paused) return;
                next.removeEventListener('click', proceed);
                resolve();
            };
            next.addEventListener('click', proceed, { signal });
        });
        if (signal.aborted) return;

        this.resumeDay(step);
        panel.hidden = true;
        chat.hidden = false;
        this.scroll();
        await this.fade(chat, [0, 1], step.fadeIn ?? S.chapterTiming.fadeIn);
    }

    calendarDate(day) {
        const date = new Date(S.startDate + 'T00:00:00Z');
        date.setUTCDate(date.getUTCDate() + day - 1);
        return date;
    }

    resumeDay(step) {
        if (step.nextChapter) this.log.replaceChildren(this.typing);
        const day = step.nextChapter?.day ?? step.nextDay ?? step.day;
        if (day === this.day && !step.nextChapter) return;
        this.day = day;
        const label = this.calendarDate(day).toLocaleDateString('en-US', {
            month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'
        });
        this.line({ text: label }, 'date');
    }

    emit(triggers, event, previous, position) {
        for (const t of triggers) {
            if (t.on !== event || (t.fired && !t.repeat && !t.repeatable)) continue;
            if (event === 'typing' && !(previous < t.threshold && position >= t.threshold)) continue;
            t.fired = true;
            this.track(this.sequence(t.steps, t.delay));
        }
    }

    async sequence(steps, delay = 0) {
        const clock = this.clock;
        if (delay) await clock.wait(delay);
        for (const step of steps) {
            if (clock.signal.aborted) return;
            await this.execute(step);
        }
    }

    scroll() {
        this.log.scrollTop = this.log.scrollHeight;
    }

    line(step, cls) {
        const node = el('div', cls, step.text);
        if (step.id) {
            if (this.messages.has(step.id)) console.warn('Duplicate message ID', step.id);
            this.messages.set(step.id, node);
        }
        this.typing.before(node);
        this.scroll();
        return node;
    }

    hideTyping() {
        this.indicator++;
        this.typing.hidden = true;
    }

    async showTyping(duration) {
        const ticket = ++this.indicator;
        this.typing.hidden = false;
        this.clock.syncAnimations(this.typing);
        this.scroll();
        if (duration != null) {
            await this.clock.wait(duration);
            if (ticket === this.indicator) this.hideTyping();
        }
    }

    async friend(step, index) {
        const clock = this.clock;
        const typing = step.typing ?? S.timing.typing;
        if (typing) await this.showTyping(typing);
        this.hideTyping();
        const { fragment, jobs } = Effects.prepare(step.text);
        const node = this.line({ id: step.id }, 'bubble');
        if (index != null) this.onMessage?.(index, node);
        const origin = clock.now();
        const content = fragment.textContent;
        if (!step.speed) node.append(fragment);
        this.scroll();
        this.emit(compileTriggers(step.triggers, 'messageAppear'), 'messageAppear');
        if (step.speed) {
            for (const c of content) {
                if (!node.isConnected) return;
                node.append(c);
                this.scroll();
                await clock.wait(step.speed);
            }
            node.replaceChildren(fragment);
        }
        const effects = Effects.play(clock, jobs, origin);
        const hold = clock.wait(step.hold ?? S.timing.hold);
        if (step.waitForEffects === false) this.track(effects);
        else await effects;
        await hold;
    }

    target(id) {
        if (id === 'draft') return this.draft.disabled ? null : this.preview;
        if (id === 'latestFriendMessage') {
            return [...this.log.querySelectorAll('.bubble:not(.me):not(#typing)')].at(-1);
        }
        if (id === 'latestPlayerMessage') return [...this.log.querySelectorAll('.me')].at(-1);
        return this.messages.get(id);
    }

    async execute(step, index) {
        const clock = this.clock;
        const delay = step.at ?? step.delay ?? (step.type === 'friend' ? S.timing.delay : 0);
        if (delay) await clock.wait(delay);
        switch (step.type) {
            case 'friend': return this.friend(step, index);
            case 'rematch': return this.rematch(step.contact);
            case 'auto': return this.autoMessage(step.text);
            case 'wait': return clock.wait(step.duration);
            case 'typing':
                if (step.duration === 0 || step.show === false) return this.hideTyping();
                return this.showTyping(step.duration);
            case 'stopTyping': return this.hideTyping();
            case 'date':
            case 'system':
                this.line(step, 'date');
                break;
            case 'sequence': return this.sequence(step.actions);
            case 'delete':
            case 'edit':
            case 'effect': {
                const node = this.target(step.target);
                if (!node?.isConnected) return console.warn('Missing target', step.target);
                if (step.reveal) {
                    node.scrollIntoView({ block: 'center' });
                    await clock.wait(step.reveal);
                }
                if (step.target === 'draft') this.preview.hidden = false;
                if (step.type === 'delete') {
                    if (node === this.preview) node.replaceChildren();
                    else node.remove();
                    this.messages.delete(step.target);
                } else {
                    const job = Effects.modify(clock, node, step);
                    if (step.edited) node.classList.add('edited');
                    if (step.waitForEffects === false) this.track(job);
                    else await job;
                }
                break;
            }
            default: console.warn('Unknown command', step);
        }
    }

    // Keep the blackout inside the playback root so pause, speed and stop apply.
    curtain() {
        if (!this.cover) {
            this.cover = el('div', 'blackout');
            app.append(this.cover);
        }
        return this.cover;
    }

    async blackout() {
        document.querySelector('header').inert = true;
        help.open = false;
        const cover = this.curtain();
        const from = Number(cover.style.opacity || 0);
        cover.style.opacity = 1;
        await this.fade(cover, [from, 1], 1600);
    }

    async rematch(contact) {
        const { clock } = this;
        await this.blackout();
        if (clock.signal.aborted) return;
        const chat = this.log.closest('.chat');
        chat.hidden = true;
        this.log.replaceChildren(this.typing);
        this.messages.clear();
        await clock.wait(3000);
        const status = el('div', 'session-status');
        status.setAttribute('role', 'status');
        status.append(el('p', '', 'User session terminated.'));
        this.cover.append(status);
        await clock.wait(950);
        status.append(el('p', '', 'Persona generation complete.'));
        await clock.wait(2200);
        status.remove();

        const panel = el('section', 'panel');
        panel.innerHTML = `
            <h1 class="panel-title">You've got a new match!</h1>
            <div class="content match" role="status">
                <div class="avatar" aria-hidden="true"></div>
                <div><strong></strong><small>Compatibility: ${S.compatibility}%</small></div>
            </div>`;
        panel.querySelector('.avatar').textContent = contact[0];
        panel.querySelector('strong').textContent = contact;
        app.prepend(panel);
        help.hidden = true;
        await this.fade(this.cover, [1, 0], 700);
        if (clock.signal.aborted) return;
        this.cover.remove();
        this.cover = null;
        await clock.wait(2600);
        panel.remove();
        for (const node of chat.querySelectorAll('.avatar')) node.textContent = contact[0];
        for (const node of chat.querySelectorAll('.contact strong, .chathead strong')) node.textContent = contact;
        this.typing.setAttribute('aria-label', contact + ' is typing');
        chat.classList.add('automated');
        chat.hidden = false;
        await clock.wait(800);
    }

    async autoMessage(text) {
        for (const char of text) {
            await this.clock.wait(55);
            this.draft.value += char;
            this.draft.scrollTop = this.draft.scrollHeight;
        }
        await this.clock.wait(350);
        this.draft.value = '';
        this.line({ text }, 'bubble me');
    }

    async credits() {
        await this.blackout();
        if (this.clock.signal.aborted) return;
        const card = el('section', 'credits');
        card.innerHTML = `
            <h1>Thanks for Playing!</h1>
            <p>If you haven't already, try making a different choice to see how the story could have ended.</p>
            <p>If you've already played both endings, feel free to close this tab to exit the game!</p>`;
        const replay = button('Return to Choice', () => {
            if (!this.clock.paused && !this.clock.signal.aborted) this.returnToChoice();
        }, 'return-choice');
        card.append(replay);
        app.replaceChildren(this.cover);
        this.cover.append(card);
        await this.fade(card, [0, 1], 850);
        if (!this.clock.signal.aborted) replay.focus();
    }

    choose(step) {
        const triggers = compileTriggers(step.triggers, 'choiceSelected');
        return new Promise(resolve => {
            for (const option of step.options) {
                const choice = el('button', '', option.label ?? option.text);
                choice.addEventListener('click', () => {
                    if (this.clock.paused) return;
                    this.choices.replaceChildren();
                    this.emit(triggers, 'choiceSelected');
                    resolve(option);
                }, { signal: this.clock.signal });
                this.choices.append(choice);
            }
            this.scroll();
            if (this.debugBranch) {
                const index = step.options.findIndex(option => option.next === this.debugBranch);
                this.choices.children[index]?.click();
                this.debugBranch = null;
            }
        });
    }

    player(step, index) {
        const { draft, preview, send, clock } = this;
        const plan = typingPlan(step.text);
        const triggers = compileTriggers(step.triggers, 'player', plan);
        const holdAt = step.draftHold || step.beforeErase ? plan.findIndex(action => action.erase) : -1;
        let replies = [];
        let completedText = '';
        let previous = 0;
        let revision = 0;
        draft.disabled = false;
        draft.placeholder = 'Type a message…';

        // A display-only copy keeps draft effects independent of key progress.
        const update = (ready, position, text) => {
            completedText = ready ? text : '';
            send.disabled = !ready || step.discard === true;
            if (step.fadeWhileTyping && position) this.curtain().style.opacity = 0.55 * position / plan.length;
            if (position === previous) return;
            const ticket = ++revision;
            if (!plan[position - 1].erase) {
                preview.append(plan.slice(previous, position).map(action => action.char).join(''));
            } else {
                preview.textContent = draft.value;
                preview.hidden = true;
            }
            if (position === holdAt) {
                const hint = document.querySelector('#chatHint');
                draft.readOnly = true;
                const start = this.log.childElementCount - 1;
                if (!step.beforeErase) hint.textContent = '…';
                const pause = step.beforeErase ? this.sequence(step.beforeErase) : clock.wait(step.draftHold);
                pause.then(() => {
                    if (clock.signal.aborted) return;
                    replies = Array.from(this.log.children).slice(start, -1);
                    draft.readOnly = false;
                    hint.textContent = '';
                });
            }
            if (!previous) this.emit(triggers, 'typingStart');
            this.emit(triggers, 'typing', previous, position);
            if (ready) this.emit(triggers, 'typingComplete');
            previous = position;
            preview.scrollTop = draft.scrollTop;
            for (const t of triggers.filter(t => t.on === 'idle')) {
                clock.wait(t.duration ?? S.timing.idle).then(() => {
                    if (revision === ticket) this.emit([t], 'idle');
                });
            }
        };

        return new Promise(resolve => {
            const finish = () => {
                revision++;
                cleanup();
                send.onclick = null;
                send.disabled = draft.disabled = true;
                draft.value = draft.placeholder = '';
                preview.hidden = true;
                preview.replaceChildren();
                if (step.discard) return resolve();
                const node = this.line({ ...step, text: completedText }, 'bubble me');
                if (index != null) this.onMessage?.(index, node, replies);
                this.emit(triggers, 'send');
                resolve();
            };
            const submit = () => {
                if (!send.disabled && !clock.paused && !clock.signal.aborted) finish();
            };
            const cleanup = scriptedTyping(draft, plan, (ready, position, text) => {
                update(ready, position, text);
                if (ready && step.discard) finish();
            }, submit);
            send.onclick = submit;
            draft.focus();
        });
    }
}
