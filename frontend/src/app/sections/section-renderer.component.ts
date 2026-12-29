import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { SectionData } from '../core/models';
import { ContactBlockSectionComponent } from './contact-block-section/contact-block-section.component';
import { CtaBannerSectionComponent } from './cta-banner-section/cta-banner-section.component';
import { FaqSectionComponent } from './faq-section/faq-section.component';
import { FeatureGridSectionComponent } from './feature-grid-section/feature-grid-section.component';
import { GalleryGridSectionComponent } from './gallery-grid-section/gallery-grid-section.component';
import { HeroSectionComponent } from './hero-section/hero-section.component';
import { MaterialsTableSectionComponent } from './materials-table-section/materials-table-section.component';
import { PageHeaderSectionComponent } from './page-header-section/page-header-section.component';
import { ProcessChainSectionComponent } from './process-chain-section/process-chain-section.component';
import { ProjectsShowcaseSectionComponent } from './projects-showcase-section/projects-showcase-section.component';
import { SectorsStripSectionComponent } from './sectors-strip-section/sectors-strip-section.component';
import { ServiceSelectorSectionComponent } from './service-selector-section/service-selector-section.component';
import { SplitFeatureSectionComponent } from './split-feature-section/split-feature-section.component';

/**
 * Section `type` → component. Adding a type = a component, a case here, an entry
 * in admin/section-catalog.ts and its shape in docs/CONTENT-MODEL.md (the
 * `new-section-type` skill walks through all four).
 */
@Component({
  selector: 'app-section-renderer',
  imports: [
    HeroSectionComponent,
    PageHeaderSectionComponent,
    ServiceSelectorSectionComponent,
    ProcessChainSectionComponent,
    ProjectsShowcaseSectionComponent,
    MaterialsTableSectionComponent,
    SplitFeatureSectionComponent,
    FeatureGridSectionComponent,
    SectorsStripSectionComponent,
    GalleryGridSectionComponent,
    FaqSectionComponent,
    CtaBannerSectionComponent,
    ContactBlockSectionComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './section-renderer.component.html',
})
export class SectionRendererComponent {
  readonly sections = input<SectionData[]>([]);
}
