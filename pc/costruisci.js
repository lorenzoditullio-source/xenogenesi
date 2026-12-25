// Costruisce l'installatore per Windows: pc/dist/Installa-Xenogenesi-<versione>.exe

const path = require('node:path'), { build, Platform, Arch } = require('electron-builder'), prepara = require('./prepara.js'), { version } = require('../package.json');

prepara();
build({
  projectDir: __dirname, publish: 'never', targets: Platform.WINDOWS.createTarget('nsis', Arch.x64),
  config: {
    appId: 'gioco.xenogenesi', productName: 'Xenogenesi', copyright: 'Xenogenesi', extraMetadata: { version }, publish: null,
    directories: { output: 'dist' }, files: ['main.js', 'gioco/**/*'], electronLanguages: ['it', 'en-US'],
    win: { icon: 'icona.png' },
    /* un doppio clic e parte: si installa per l'utente corrente, senza chiedere i permessi di amministratore */
    nsis: { oneClick: true, perMachine: false, createDesktopShortcut: true, createStartMenuShortcut: true, shortcutName: 'Xenogenesi', installerLanguages: ['it_IT'], language: '1040', deleteAppDataOnUninstall: true, packElevateHelper: false, artifactName: 'Installa-Xenogenesi-${version}.${ext}' }
  }
}).then(f => console.log(f.join('\n')), e => { console.error(e); process.exit(1); });
