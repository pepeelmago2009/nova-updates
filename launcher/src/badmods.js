// Mods que Nova ya no usa y que rompen el arranque si quedan sueltos en la carpeta mods.
// Nuit (cielos de los packs) se quito en la 1.0.41. Si alguno de sus jars queda en mods (porque el
// jugador lo movio ahi o lo puso en "mods propios"), y sus versiones no coinciden, Fabric no deja
// arrancar ("Incompatible mods found"). Aqui se apartan a <instancia>/mods-desactivados (no se borran).
const fs = require('fs');
const path = require('path');

/** ids de fabric.mod.json que se apartan siempre. */
const BLOCKED = /^nuit([_-].*)?$/i;

function modId(jar) {
  try {
    const entry = new (require('adm-zip'))(jar).getEntry('fabric.mod.json');
    if (!entry) return null;
    const json = JSON.parse(entry.getData().toString('utf8').replace(/[\u0000-\u001f]+/g, ' '));
    return typeof json.id === 'string' ? json.id : null;
  } catch {
    return null;
  }
}

/** Mueve los jars bloqueados de modsDir a ../mods-desactivados. Devuelve los nombres movidos. */
function quarantine(modsDir) {
  const moved = [];
  let files;
  try { files = fs.readdirSync(modsDir).filter((n) => n.toLowerCase().endsWith('.jar')); } catch { return moved; }
  const out = path.join(path.dirname(modsDir), 'mods-desactivados');
  for (const name of files) {
    const jar = path.join(modsDir, name);
    const id = modId(jar);
    if (!id || !BLOCKED.test(id)) continue;
    try {
      fs.mkdirSync(out, { recursive: true });
      const dest = path.join(out, name);
      fs.rmSync(dest, { force: true });
      fs.renameSync(jar, dest);
      moved.push(name);
    } catch {
      try { fs.rmSync(jar, { force: true }); moved.push(name); } catch { /* no se pudo */ }
    }
  }
  return moved;
}

module.exports = { quarantine, BLOCKED };
