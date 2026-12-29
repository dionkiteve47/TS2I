import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, catchError, map, of, shareReplay, tap } from 'rxjs';
import { ApiService } from '../core/api.service';
import { MediaAsset } from '../core/models';

/** One selectable image, from either source. */
export interface AssetItem {
  path: string;
  label: string;
  /** Group shown as a tab/heading in the picker. */
  folder: string;
  /** Uploaded assets can be deleted; shipped ones cannot. */
  mediaId?: string;
}

interface AssetManifest {
  items: Array<{ path: string; filename: string; label: string; folder: string }>;
}

/**
 * Backs the image picker with two sources:
 *  - the site's shipped photos (`public/assets`, via the build-time manifest)
 *  - images the admin uploaded (backend media library)
 *
 * Uploads are cached in a signal so a freshly uploaded image shows up in every
 * open picker without a refetch.
 */
@Injectable({ providedIn: 'root' })
export class AssetLibraryService {
  private readonly http = inject(HttpClient);
  private readonly api = inject(ApiService);

  /** Images shipped with the site — static for the life of the build. */
  private readonly shipped$: Observable<AssetItem[]> = this.http
    .get<AssetManifest>('/assets/asset-manifest.json')
    .pipe(
      map((m) =>
        (m.items ?? []).map((i) => ({ path: i.path, label: i.label, folder: i.folder })),
      ),
      catchError(() => of([] as AssetItem[])),
      shareReplay({ bufferSize: 1, refCount: false }),
    );

  readonly shipped = signal<AssetItem[]>([]);
  readonly uploads = signal<AssetItem[]>([]);
  /** Uploaded videos — the shipped manifest only indexes images. */
  readonly videos = signal<AssetItem[]>([]);
  readonly loaded = signal(false);

  /** Loads both sources once; subsequent calls are no-ops. */
  load(): void {
    if (this.loaded()) return;
    this.loaded.set(true);
    this.shipped$.subscribe((items) => this.shipped.set(items));
    this.refreshUploads();
  }

  refreshUploads(): void {
    this.api
      .listMedia()
      .pipe(catchError(() => of([] as MediaAsset[])))
      .subscribe((list) => {
        this.uploads.set(list.filter(isImage).map(toItem));
        this.videos.set(list.filter(isVideo).map(toItem));
      });
  }

  /** Uploads a file and returns its public path, refreshing the cached list. */
  upload(file: File): Observable<AssetItem> {
    return this.api.uploadMedia(file).pipe(
      map(toItem),
      tap((item) => {
        const target = file.type.startsWith('video/') ? this.videos : this.uploads;
        target.set([item, ...target()]);
      }),
    );
  }
}

const isImage = (m: MediaAsset) => (m.mime ?? '').startsWith('image/');
const isVideo = (m: MediaAsset) => (m.mime ?? '').startsWith('video/');

const toItem = (m: MediaAsset): AssetItem => ({
  path: m.path,
  label: m.filename,
  folder: 'uploads',
  mediaId: m.id,
});
