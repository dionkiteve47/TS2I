import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../core/language.service';
import { LocalizePipe } from '../../core/localize.pipe';
import { MediaUrlPipe } from '../../core/media-url.pipe';
import { SrcsetPipe } from '../../core/srcset.pipe';
import { Project } from '../../core/models';
import { categoryLabel } from '../../core/project-categories';
import { IconComponent } from '../ui/icon/icon.component';

/**
 * A réalisation as a card: photo, then a strip like a drawing's title block.
 * `row`: on phones the card becomes a compact list row (thumbnail beside the
 * text) — a full-width photo card per project makes the grid ~4× longer.
 */
@Component({
  selector: 'app-project-card',
  imports: [RouterLink, LocalizePipe, MediaUrlPipe, SrcsetPipe, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './project-card.component.html',
  styleUrl: './project-card.component.scss',
  host: { '[class.is-large]': 'large()', '[class.is-row]': 'row()' },
})
export class ProjectCardComponent {
  readonly project = input.required<Project>();
  readonly large = input(false);
  readonly row = input(false);
  readonly lang = inject(LanguageService);

  readonly link = computed(() => this.lang.link(`/realisations/${this.project().slug}`));
  readonly category = computed(() => categoryLabel(this.project().category));
  readonly sizes = computed(() =>
    this.row()
      ? '(min-width: 1200px) 40vw, (min-width: 768px) 50vw, 112px'
      : '(min-width: 1200px) 40vw, (min-width: 768px) 50vw, 85vw',
  );
}
