import { ChangeDetectionStrategy, Component, inject, OnDestroy, signal } from '@angular/core';
import { GifListComponent } from "../../components/gif-list/gif-list.component";
import { GifsService } from '../../services/gifs.service';
import { Gif } from '../../interfaces/gif.interface';
import { tap, catchError, from, of, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-search-page',
  standalone: true,
  imports: [GifListComponent],
  templateUrl: './search-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class SearchPageComponent implements OnDestroy {

  private destroy$ = new Subject<void>(); // Emisor para detener suscripciones

  private gifsService = inject(GifsService);
  public gifs = signal<Gif[]>([]);

  public onSearch( query:string ){

    this.gifsService.searchGifs(query).pipe(
      takeUntil(this.destroy$), // Cancela al destruir el componente
      tap ( res => {
        if( !res || res.length === 0){
          console.warn('NO HAY DATOS QUE MOSTRAR');
        }
      }),
      catchError((err) => {
        console.error( `Error al obtener gifs: ${ err.error.meta.msg } con status: ${ err.error.meta.status }!` );
        return from([]);
      })
    )
    .subscribe( res => {
      
      this.gifs.set( res );

    });
    
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete(); // Limpieza del Subject
  }

}
