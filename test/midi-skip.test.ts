import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GameClock } from '../src/audio/clock.ts';
import { RecordingSynth } from '../src/audio/synth.ts';
import { DEFAULT_JUDGE_CONFIG } from '../src/game/judge.ts';
import { PlaySession } from '../src/game/session.ts';
import { MidiInput } from '../src/input/midiInput.ts';
import { buildChart } from '../src/midi/chart.ts';
import { parseSong } from '../src/midi/parse.ts';
import { needsKeyboardBanner } from '../src/ui/keyboardBanner.ts';
import { FakeAccess, stubMidi } from './helpers/fakeMidi.ts';

afterEach(() => vi.unstubAllGlobals());

function page(access: FakeAccess) {
  stubMidi(access);
  const save = vi.fn();
  const midi = new MidiInput({ load: () => null, save });
  midi.onChange = () => midi.autoSelect(null);
  return { midi, save };
}

describe('skipping keyboard setup', () => {
  it.each(['already attached', 'plugged in during play'])('hears the first phrase with an Oxygen %s', async (when) => {
    const access = new FakeAccess([['through', 'Midi Through Port-0']]);
    const plug = () => {
      access.plug('one', 'Oxygen 25 MIDI 1');
      access.plug('two', 'Oxygen 25 MIDI 2');
      access.plug('three', 'Oxygen 25 MIDI 3');
    };
    if (when === 'already attached') plug();
    const { midi, save } = page(access);
    await midi.request();
    midi.autoSelect(null);
    midi.skipSetup();
    expect(midi.selectedId).toBeNull(); // no new lowest-C gate for the next song
    expect(needsKeyboardBanner(midi)).toBe(false);

    // The same song as the skipped-setup hill, with deterministic time and the real judge.
    const song = parseSong(readFileSync('public/songs/five-finger.mid'));
    const chart = buildChart(song, { parts: [{ track: 0, channel: 0 }], window: { low: 48, high: 72 }, difficulty: 'easy' });
    let now = 10_000;
    const session = new PlaySession({
      chart, clock: new GameClock(() => now), judgeConfig: DEFAULT_JUDGE_CONFIG, rate: 1,
      inputOffsetMs: 0, synth: new RecordingSynth(), relative: true, visibleSeconds: 1,
      barSeconds: 1, autoplay: null, hint: '',
    });
    midi.onEvent = (ev) => session.handleInput(ev);
    if (when === 'plugged in during play') plug();
    expect(midi.selectedId).toBeNull();
    expect(access.inputs.get('through')!.connection).toBe('closed');
    const keys = access.inputs.get('two')!;
    keys.noteOn(60, 0); // an old key release cannot claim the keyboard
    expect(save).not.toHaveBeenCalled();
    for (const note of chart.notes.slice(0, 4)) {
      now += (note.time - session.now()) * 1000;
      session.update();
      keys.noteOn(note.pitch, 90, now);
      keys.noteOn(note.pitch, 0, now + 100);
    }
    expect(midi.selectedId).toBe('two');
    expect(midi.usingComputerKeys).toBe(false);
    expect(save).toHaveBeenCalledExactlyOnceWith({ id: 'two', name: 'Oxygen 25 MIDI 2' });
    expect(session.judge.combo).toBe(4);
    expect(session.noteVisuals.slice(0, 4).map((v) => v.state)).toEqual(['hit', 'hit', 'hit', 'hit']);
  });

  it('waits for a note even if permission arrives after the skip and a saved port is available', async () => {
    const access = new FakeAccess([['keys', 'Oxygen 25']]);
    const { midi } = page(access);
    const received = vi.fn();
    midi.onEvent = received;
    const pending = midi.request();
    midi.skipSetup();
    await pending;
    expect(midi.autoSelect('keys')).toBeNull();
    access.inputs.get('keys')!.noteOn(60);
    expect(received).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ pitch: 60, type: 'on' }), 'keys');
  });

  it('ignores a pedal, drums, controls, virtual ports and stale disconnected keys', async () => {
    const access = new FakeAccess([['through', 'Midi Through Port-0'], ['keys', 'Oxygen 25']]);
    const { midi, save } = page(access);
    await midi.request();
    midi.select('through'); // even a previously opened virtual port cannot take over
    save.mockClear();
    midi.skipSetup();
    const keys = access.inputs.get('keys')!;
    keys.onmidimessage!({ data: Uint8Array.of(0xb0, 64, 127), timeStamp: 1 });
    keys.onmidimessage!({ data: Uint8Array.of(0x99, 60, 100), timeStamp: 2 });
    access.plug('ctrl', 'Oxygen DAW').noteOn(60);
    access.inputs.get('through')!.noteOn(60);
    access.unplug('keys');
    keys.noteOn(60);
    expect(midi.selectedId).toBeNull();
    expect(save).not.toHaveBeenCalled();
    access.plug('keys', 'Oxygen 25').noteOn(64);
    expect(midi.selectedId).toBe('keys');
  });

  it('never overrides a deliberate computer-only choice, even on another skip', async () => {
    const access = new FakeAccess([['keys', 'Oxygen 25']]);
    const { midi, save } = page(access);
    await midi.request();
    midi.autoSelect(null);
    midi.skipSetup();
    midi.useComputerKeys();
    midi.skipSetup();
    access.inputs.get('keys')!.noteOn(60);
    access.plug('new', 'Digital Piano').noteOn(62);
    expect(midi.selectedId).toBeNull();
    expect(save).not.toHaveBeenCalled();
    expect(midi.select('keys')).toBe('keys');
  });
});
