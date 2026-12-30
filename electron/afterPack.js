/* Embute o ícone personalizado e os dados do produto no .exe mesmo
   compilando fora do Windows (sem Wine/rcedit), usando o resedit. */
const fs = require('fs');
const path = require('path');

exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== 'win32') return;
  const exePath = path.join(context.appOutDir, 'Retro Arcade.exe');
  const icoPath = path.join(context.packager.projectDir, 'build', 'icon.ico');
  try {
    const { NtExecutable, NtExecutableResource, Resource, Data } = require('resedit');
    const exe = NtExecutable.from(fs.readFileSync(exePath));
    const res = NtExecutableResource.from(exe);
    const iconFile = Data.IconFile.from(fs.readFileSync(icoPath));
    Resource.IconGroupEntry.replaceIconsForResource(
      res.entries, 1, 1033, iconFile.icons.map((i) => i.data));
    try {
      const vi = Resource.VersionInfo.fromEntries(res.entries)[0];
      if (vi) {
        vi.setStringValues({ lang: 1033, codepage: 1200 }, {
          ProductName: 'Retro Arcade',
          FileDescription: 'Retro Arcade — central de jogos clássicos',
          CompanyName: 'A.P Studio Dev',
          LegalCopyright: 'Desenvolvido por A.P Studio Dev',
          OriginalFilename: 'Retro Arcade.exe'
        });
        const v = require('../package.json').version.split('.').map(Number);
        vi.setFileVersion(v[0]||6, v[1]||1, v[2]||0, 0);
        vi.setProductVersion(v[0]||6, v[1]||1, v[2]||0, 0);
        vi.outputToResourceEntries(res.entries);
      }
    } catch (e) { console.warn('afterPack: versão não gravada:', e.message); }
    res.outputResource(exe);
    fs.writeFileSync(exePath, Buffer.from(exe.generate()));
    console.log('afterPack: ícone personalizado embutido no .exe');
  } catch (e) {
    console.warn('afterPack: não consegui embutir o ícone:', e.message);
  }
};
