import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const credits = JSON.parse(readFileSync("src/app/app/visual/credits.json","utf8"));

function readModel(file) {
  const data = readFileSync("public/anatomy/" + file + ".glb");
  assert.equal(data.toString("ascii",0,4), "glTF");
  assert.equal(data.readUInt32LE(8), data.length);
  return JSON.parse(data.toString("utf8",20,20+data.readUInt32LE(12)));
}

for (const sex of ["male","female"]) {
  test(sex + " atlas meshes each have a matching credited detail model", () => {
    const entries = Object.entries(credits).filter(([, [id]]) => id.includes("-"+sex));
    const body = readModel("body-"+sex);
    const meshes = body.nodes.filter(node => node.mesh != null).map(node => node.name);
    assert.deepEqual(meshes.sort(), entries.map(([file]) => file).sort());
    for (const [file, [,authors]] of entries) {
      assert.ok(authors.length);
      assert.ok(readModel(file).meshes.length);
    }
  });
}
