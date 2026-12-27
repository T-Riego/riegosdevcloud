// One URL per document for Three's loader cache. The GLB is unchanged after inflation.
const original = "/models/riegos/duotone.glb";
async function getModel() {
  if (!("DecompressionStream" in window)) return original;
  try {
    const response = await fetch(original + ".pack", { priority: "low" });
    if (!response.ok) return original;
    const bytes = response.body.pipeThrough(new DecompressionStream("gzip"));
    return URL.createObjectURL(await new Response(bytes).blob());
  } catch {
    return original;
  }
}
export const modelUrl = await getModel();
