import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'th-home-page',
  template: `<h1>Terraform Hero</h1>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage { }
