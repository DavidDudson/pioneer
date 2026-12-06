import { ChangeDetectionStrategy, Component } from '@angular/core';

import { Shell } from '../layout/shell/shell.component';
import { ShellProbe } from './shell-probe';

/** An `fr-shell` showing a `ShellProbe`, to check what a page sees of its shell. */
@Component({
  selector: 'fr-shell-host',
  imports: [Shell, ShellProbe],
  templateUrl: './shell-host.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ShellHost {
  protected readonly brand = 'Pioneer';
}
