import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { GifListItemComponent } from './gif-list-item/gif-list-item.component';
import { CommonModule } from '@angular/common';
import { Gif } from '../../interfaces/gif.interface';

@Component({
  selector: 'gif-list',
  standalone: true,
  imports: [GifListItemComponent, CommonModule],
  templateUrl: './gif-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GifListComponent {

  public gifs = input.required<Gif[]>();

}
