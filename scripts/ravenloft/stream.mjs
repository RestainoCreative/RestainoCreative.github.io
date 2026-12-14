// These helpers run in the game's module. One active section and two ahead
// keep the download moving while the game decodes the current rooms.
const compressed = new Set(['scene/world.json', 'pilgrim.bin', 'residents.bin']);
async function get(path) {
  const zipped = compressed.has(path);
  const response = await fetch(asset(path + (zipped ? '.pack' : '')));
  if (!response.ok) throw Error('Could not load ' + path + ' (' + response.status + ')');
  return zipped ? new Response(response.body.pipeThrough(new DecompressionStream('gzip'))) : response;
}
function halls(parts) {
  const waiting = [];
  let current,
    index = 0;
  function next() {
    while (waiting.length < 3 && index < parts.length) {
      const { file } = parts[index++];
      waiting.push(get(file).catch((error) => error));
    }
  }
  return new ReadableStream({
    async pull(controller) {
      for (;;) {
        if (!current) {
          next();
          if (!waiting.length) {
            controller.close();
            return;
          }
          const response = await waiting.shift();
          if (response instanceof Error) throw response;
          current = response.body.pipeThrough(new DecompressionStream('gzip')).getReader();
        }
        const { done, value } = await current.read();
        if (!done) {
          controller.enqueue(value);
          return;
        }
        current.releaseLock();
        current = null;
      }
    },
    cancel() {
      current?.cancel();
    },
  });
}
