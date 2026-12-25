import type { ForgeConfig } from '@electron-forge/shared-types';
import { MakerDMG } from '@electron-forge/maker-dmg';
import { FusesPlugin } from '@electron-forge/plugin-fuses';
import { VitePlugin } from '@electron-forge/plugin-vite';
import { FuseV1Options, FuseVersion } from '@electron/fuses';
import { join } from 'node:path';
import { adHocSignApp } from './scripts/ad-hoc-sign-app.mjs';

const name = 'Corgi Lesson Tracker';

/** Set by the release workflow. Without it, the app is signed ad hoc. */
const signingIdentity = process.env.CORGI_SIGNING_IDENTITY;

const config: ForgeConfig = {
  packagerConfig: {
    asar: true,
    name,
    appBundleId: 'com.khooeee.corgi-lesson-tracker',
    icon: './assets/icon',
    // Signs after the fuses are set, with the hardened runtime that notarizing needs.
    osxSign: signingIdentity
      ? { identity: signingIdentity, keychain: process.env.CORGI_SIGNING_KEYCHAIN, continueOnError: false }
      : undefined,
  },
  makers: [new MakerDMG({ icon: './assets/icon.icns' }, ['darwin'])],
  plugins: [
    new VitePlugin({
      build: [
        { entry: 'src/main.ts', config: 'vite.main.config.ts', target: 'main' },
        { entry: 'src/preload.ts', config: 'vite.preload.config.ts', target: 'preload' },
      ],
      renderer: [{ name: 'main_window', config: 'vite.renderer.config.ts' }],
    }),
    // Switches off Electron features the app does not use, so it only runs its own code.
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
  hooks: {
    // Packaging breaks the signature Electron ships with. Without a Developer ID, sign it ad hoc.
    postPackage: async (_config, { platform, outputPaths }) => {
      if (platform !== 'darwin' || signingIdentity) return;
      for (const outputPath of outputPaths) adHocSignApp(join(outputPath, `${name}.app`));
    },
  },
};

export default config;
