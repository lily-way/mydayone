'use strict';

// Each scene owns its timers and listeners. Dead scenes never resume.
class Playback {
    constructor(root, rate) {
        this.root = root;
        this.rate = rate;
        this.paused = false;
        this.controller = new AbortController();
        this.signal = this.controller.signal;
        this.tasks = new Map();
        this.elapsed = 0;
        this.origin = performance.now();
    }

    now() {
        return this.elapsed + (this.paused ? 0 : (performance.now() - this.origin) * this.rate);
    }

    wait(ms) {
        return new Promise(resolve => {
            if (this.signal.aborted) return;
            const task = { due: this.now() + ms, resolve };
            this.schedule(task);
        });
    }

    schedule(task) {
        const finish = () => {
            this.tasks.delete(task);
            task.resolve();
        };
        const remaining = (task.due - this.now()) / this.rate;
        this.tasks.set(task, this.paused ? null : setTimeout(finish, Math.max(0, remaining)));
    }

    syncAnimations(node = this.root) {
        for (const animation of node.getAnimations({ subtree: true })) {
            animation.playbackRate = this.rate;
            if (this.paused) animation.pause();
            else if (animation.playState === 'paused') animation.play();
        }
    }

    configure(rate, paused) {
        this.elapsed = this.now();
        this.origin = performance.now();
        this.rate = rate;
        this.paused = paused;
        for (const [task, timer] of this.tasks) {
            clearTimeout(timer);
            this.schedule(task);
        }
        this.syncAnimations();
    }

    stop() {
        this.controller.abort();
        for (const timer of this.tasks.values()) clearTimeout(timer);
        this.tasks.clear();
        for (const animation of this.root.getAnimations({ subtree: true })) {
            animation.cancel();
        }
    }
}
