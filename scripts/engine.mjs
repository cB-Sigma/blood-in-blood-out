// A thin wrapper around the Blood module, shared by the page and the bot.
export const OPS = { Move: 0, Hit: 1, Guard: 2, Give: 3, Hustle: 4, Arm: 5, Bribe: 6 };
export function wrap(instance) {
  const x = instance.exports, SIZE = 65536;
  x.__wasm_call_ctors?.();
  const ptr = x.blood_alloc(SIZE, 16) >>> 0;
  const read = n => { if (!n) throw new Error('empty reply from Blood'); return JSON.parse(new TextDecoder().decode(new Uint8Array(x.memory.buffer, ptr, n >>> 0))); };
  return {
    start: (chapter, perks, dead, blooded) => x.bibo_new(chapter, perks, dead, blooded),
    free: h => x.bibo_free(h),
    play: (h, op, a, b) => x.bibo_play(h, OPS[op], a, b),
    endBeat: h => x.bibo_end_beat(h),
    undo: h => x.bibo_undo(h),
    view: h => read(x.bibo_view(h, ptr, SIZE)),
    oath: (loopholes, answers) => read(x.bibo_oath(loopholes, answers, ptr, SIZE)),
  };
}
