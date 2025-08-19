import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { GifsService } from '@services/gifs.service';
import { map } from 'rxjs';
import { GifListComponent } from '../../components/gif-list/gif-list.component';

@Component({
  selector: 'app-gif-history-page',
  standalone: true,
  imports: [GifListComponent],
  templateUrl: './gif-history-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class GifHistoryPageComponent {

  private gifsService = inject(GifsService);

  
  // !COMO OBTENER LOS PARAMETROS DE LA QUERY DE MANERA TRADICIONAL
  // public query:string = '';

  // public getQuery:Subscription = inject(ActivatedRoute).params.subscribe ( params => {
  //   this.query = params['query'];
  // });

  // !MANERA MAS LIMPIA Y MODERNA PARA OBTENER LOS PARAMETROS DE LAS URLs DINAMICAS
  // transforma un Observable a una Señal
  public query = toSignal(
    inject(ActivatedRoute).params.pipe(
      map( params => {
        return params['query']
      })
    )
  )
  
  public gifsByKey = computed( () => {    
    return this.gifsService.getHistoryGifs(this.query());
  })

}