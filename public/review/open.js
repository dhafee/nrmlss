async function openFile() {
  const page = document.body.dataset.page;
  const status = document.querySelector("#status");
  const content = document.querySelector("#content");
  const fragment = location.hash.slice(1);
  if (!/^[a-f0-9]{64}$/.test(fragment)) {
    status.textContent = "Please open the full link, including everything after the #.";
    return;
  }
  try {
    const bytes = Uint8Array.from(fragment.match(/../g), pair => parseInt(pair, 16));
    const key = await crypto.subtle.importKey("raw", bytes, "AES-GCM", false, ["decrypt"]);
    if (page === "pitch") status.textContent = "Loading founder pitch (11 MB)…";
    const response = await fetch(page + ".bin");
    if (!response.ok) throw Error();
    const data = new Uint8Array(await response.arrayBuffer());
    const clear = await crypto.subtle.decrypt({name: "AES-GCM", iv: data.subarray(0,12)}, key, data.subarray(12));
    if (page === "pitch") {
      const url = URL.createObjectURL(new Blob([clear], {type:"video/mp4"}));
      content.innerHTML = '<div class="identity"><h1>Meet the founder</h1></div><video controls playsinline preload="auto" aria-label="NRMLSS founder pitch"></video><footer>01:41 <a download="NRMLSS-pitch.mp4">Download video ↓</a></footer>';
      content.querySelector("video").src = url;
      content.querySelector("a").href = url;
    } else {
      const doc = new DOMParser().parseFromString(new TextDecoder().decode(clear), "text/html");
      content.append(...doc.body.children);
      const footer = document.createElement("footer");
      footer.innerHTML = 'NRMLSS <button>Print or save PDF</button>';
      footer.querySelector("button").onclick = () => window.print();
      content.append(footer);
    }
    content.hidden = false;
    status.remove();
  } catch {
    status.textContent = "Couldn’t open this file. Check your connection and try the complete link again.";
  }
}
window.addEventListener("hashchange", () => location.reload());
openFile();
