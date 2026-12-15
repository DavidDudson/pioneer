import { inject, Injectable } from '@angular/core';
import { BundleBody, bundlePath, ContentManifest } from '@pioneer/rules/rule-elements';
import type { BundleFile, BundlePath } from '@pioneer/rules/rule-elements';
import type { ContentPackId, PackId } from '@pioneer/rules/sdk';
import type { ContentLocale } from '@pioneer/shared/kernel';
import { CONTENT_LOCALE } from '@pioneer/shared/web';

import { CONTENT_BUNDLE_STORE, manifestKey } from './bundle-store';
import type { StoredKey } from './bundle-store';
import { CONTENT_DELIVERY } from './content-delivery';

/** The manifest of no packs. */
const NO_PACKS: ContentManifest = { packs: [] };

/** Every key a manifest read in `locale` keeps in the store: itself and each bundle it names. */
function currentKeys(manifest: ContentManifest, locale: ContentLocale): ReadonlySet<StoredKey> {
  const paths = manifest.packs.flatMap((pack) =>
    [
      pack.file,
      ...pack.kinds.flatMap((kind) => [kind.mechanics, kind.names, ...kind.descriptions.map(({ file }) => file)]),
    ].map((file) => bundlePath(pack.id, file)),
  );

  return new Set<StoredKey>([manifestKey(locale), ...paths]);
}

/**
 * Content as the browser holds it (content-model.md, "Delivery to the browser"). The manifest is read once a session;
 * a bundle is fetched once ever, kept by path (its hash is in the name), and served from the store after. Bundles no
 * current manifest names are evicted. Offline, the last manifest read stands in, so every kind kept still loads.
 * Text is read in the viewer's content locale (`CONTENT_LOCALE`): a manifest is kept for each locale read this session,
 * and only the locale in use keeps its text bundles in the store, so a switch downloads text and never mechanics.
 *
 * The store is a cache: when it fails, content is fetched as if nothing were kept.
 */
@Injectable({ providedIn: 'root' })
export class ContentBundleCache {
  readonly #delivery = inject(CONTENT_DELIVERY);
  readonly #store = inject(CONTENT_BUNDLE_STORE);
  readonly #locale = inject(CONTENT_LOCALE);
  readonly #manifests = new Map<ContentLocale, Promise<ContentManifest>>();
  /** Homebrew manifests and bundles of this session, kept in memory only: they are private to the signed-in user. */
  readonly #homebrewManifests = new Map<string, Promise<ContentManifest>>();
  readonly #homebrewBodies = new Map<BundlePath, Promise<BundleBody>>();
  /**
   * Official bundles being read or fetched right now. The sheet builds a dozen registries at once, each asking for the
   * same files, so a second ask for a bundle in flight joins the first rather than fetching it again.
   */
  readonly #bundlesInFlight = new Map<BundlePath, Promise<BundleBody>>();
  /** Every background keep started so far; each never rejects. */
  #keeping: Promise<void> = Promise.resolve();

  /** Resolves once the store writes and evictions the cache started in the background have finished. */
  public async kept(): Promise<void> {
    await this.#keeping;
  }

  /** The current manifest, read once a session. A failed read is not kept, so the next ask tries again. */
  public async manifest(): Promise<ContentManifest> {
    const locale = this.#locale();
    const manifest = this.#manifests.get(locale) ?? this.#readManifest(locale);
    this.#manifests.set(locale, manifest);

    try {
      return await manifest;
    } catch (error) {
      if (this.#manifests.get(locale) === manifest) {
        this.#manifests.delete(locale);
      }

      throw error;
    }
  }

  /**
   * Drops the session's manifest, so the next ask reads it again: for when a bundle it names is gone (a re-seed since
   * it was read, or another tab evicted it).
   */
  public forgetManifest(): void {
    this.#manifests.clear();
  }

  /**
   * The bundles of the homebrew `packs` the user may read, with the packs they extend, read once a session for each
   * set. Never kept in the store: homebrew is not public, so it is not left in the browser after the session. A failed
   * read is not kept, so the next ask tries again.
   */
  public async homebrewManifest(packs: ReadonlyArray<ContentPackId>): Promise<ContentManifest> {
    if (packs.length === 0) {
      return NO_PACKS;
    }

    const locale = this.#locale();
    const key = `${locale}|${[...new Set(packs)].toSorted().join(',')}`;
    const manifest = this.#homebrewManifests.get(key) ?? this.#delivery.homebrewManifest(packs, locale);
    this.#homebrewManifests.set(key, manifest);

    try {
      return await manifest;
    } catch (error) {
      if (this.#homebrewManifests.get(key) === manifest) {
        this.#homebrewManifests.delete(key);
      }

      throw error;
    }
  }

  /** A homebrew bundle's body, fetched once a session. */
  public async homebrewBundle(pack: PackId, file: BundleFile): Promise<BundleBody> {
    const path = bundlePath(pack, file);
    const body = this.#homebrewBodies.get(path) ?? this.#delivery.homebrewBundle(pack, file);
    this.#homebrewBodies.set(path, body);

    try {
      return await body;
    } catch (error) {
      if (this.#homebrewBodies.get(path) === body) {
        this.#homebrewBodies.delete(path);
      }

      throw error;
    }
  }

  /** Drops every homebrew manifest and bundle of the session, so the next ask reads them again. */
  public forgetHomebrew(): void {
    this.#homebrewManifests.clear();
    this.#homebrewBodies.clear();
  }

  /** Drops `files` of `pack` from the store, so the next ask fetches them again. */
  public async forget(pack: PackId, files: ReadonlyArray<BundleFile>): Promise<void> {
    try {
      await this.#store.remove(files.map((file) => bundlePath(pack, file)));
    } catch {
      // Nothing more to do: the store already fails, so reads miss and fetch anyway.
    }
  }

  /** A bundle's body: from the store when kept, else fetched and kept. Asks made while it is read share one read. */
  public async bundle(pack: PackId, file: BundleFile): Promise<BundleBody> {
    const path = bundlePath(pack, file);
    const reading = this.#bundlesInFlight.get(path) ?? this.#readOrFetch(pack, file, path);
    this.#bundlesInFlight.set(path, reading);

    try {
      return await reading;
    } finally {
      if (this.#bundlesInFlight.get(path) === reading) {
        this.#bundlesInFlight.delete(path);
      }
    }
  }

  async #readOrFetch(pack: PackId, file: BundleFile, path: BundlePath): Promise<BundleBody> {
    const kept = await this.#read(path);

    if (kept !== undefined) {
      return kept;
    }

    const body = await this.#delivery.bundle(pack, file);
    await this.#write(path, body);

    return body;
  }

  async #readManifest(locale: ContentLocale): Promise<ContentManifest> {
    try {
      const manifest = await this.#delivery.manifest(locale);
      // Kept in the background: only the next session reads it, and the sheet's content waits on this answer.
      this.#keeping = this.#keepAfter(this.#keeping, manifest, locale);

      return manifest;
    } catch (error) {
      const kept = ContentManifest.safeParse(await this.#read(manifestKey(locale)));

      if (kept.success) {
        return kept.data;
      }

      throw error;
    }
  }

  /** Starts keeping `manifest` now, and finishes once `earlier` keeps have too. */
  async #keepAfter(earlier: Promise<void>, manifest: ContentManifest, locale: ContentLocale): Promise<void> {
    await Promise.all([earlier, this.#keep(manifest, locale)]);
  }

  /** Keeps `manifest` for offline starts, then removes the bundles it no longer names. */
  async #keep(manifest: ContentManifest, locale: ContentLocale): Promise<void> {
    // A read that finishes after a locale switch must not clear what the new locale kept.
    if (locale !== this.#locale()) {
      return;
    }

    await this.#write(manifestKey(locale), BundleBody.parse(manifest));

    // A switch during the write makes this locale inactive; its eviction must not remove the active manifest.
    if (locale !== this.#locale()) {
      return;
    }

    await this.#evict(manifest, locale);
  }

  /** Removes every bundle `manifest` no longer names, and the manifests of the other locales. */
  async #evict(manifest: ContentManifest, locale: ContentLocale): Promise<void> {
    const current = currentKeys(manifest, locale);

    try {
      const kept = await this.#store.keys();
      const stale = kept.filter((key) => !current.has(key));

      if (stale.length > 0) {
        await this.#store.remove(stale);
      }
    } catch {
      // Stale bundles cost space, not correctness; the next session tries again.
    }
  }

  async #read(key: StoredKey): Promise<BundleBody | undefined> {
    try {
      return await this.#store.read(key);
    } catch {
      return undefined;
    }
  }

  async #write(key: StoredKey, body: BundleBody): Promise<void> {
    try {
      await this.#store.write(key, body);
    } catch {
      // Not kept: the next visit fetches it again.
    }
  }
}
