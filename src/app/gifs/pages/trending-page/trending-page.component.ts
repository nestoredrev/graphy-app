import { AfterViewInit, ChangeDetectionStrategy, Component,ElementRef,inject,OnDestroy,signal, viewChild } from '@angular/core';
import { GifListComponent } from "../../components/gif-list/gif-list.component";
import { GifsService } from '../../services/gifs.service';
import { catchError, from, Subject, takeUntil, tap } from 'rxjs';
import { Gif } from '../../interfaces/gif.interface';
import { CommonModule } from '@angular/common';
import { ScrollStateService } from 'src/app/shared/services/scroll-state.service';

@Component({
  selector: 'app-trending-page',
  standalone: true,
  imports: [GifListComponent, CommonModule],
  templateUrl: './trending-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export  default class TrendingPageComponent implements OnDestroy, AfterViewInit {

  private destroy$ = new Subject<void>(); // Emisor para detener suscripciones

  public gifService = inject(GifsService);
  private scrollStateService = inject(ScrollStateService);
  public giphyGifs = signal<Gif[]>([]);
  public scrollDivRef = viewChild<ElementRef<HTMLDivElement>>('groupDiv');
  public trendingGifsLoading = signal(false);

  constructor() {
    this.gifService.loadTrendingGifs( ).pipe(
      takeUntil(this.destroy$), // Cancela al destruir el componente
      tap( res => {
        if(!res || res.length === 0){
          console.warn('No se encontraron gifs!');
        }
      }),
      catchError((err) => {
        console.error( `Error al obtener gifs: ${ err.error.meta.msg } con status: ${ err.error.meta.status }!` );
        return from([]);
      })
    ).subscribe( res => {
      res.map( data => {

            this.giphyGifs.update( previousValue => [...previousValue,{
                id: data.id,
                title: data.title,
                url: data.url
            }])
          })

      });

    }

    // incializar el scroll de la pantalla por donde la hemos dejado
    ngAfterViewInit(): void {
      const scrollDiv = this.scrollDivRef()?.nativeElement;
      if( !scrollDiv ) return;
      scrollDiv.scrollTop = this.scrollStateService.trendingScrollState();
    }

    onScroll( event: Event ){
      const scrollDiv = this.scrollDivRef()?.nativeElement;
      if( !scrollDiv ) return;

      // valor de scroll en pixeles 
      const scrollTop = scrollDiv.scrollTop; 
      // el alto de la pantalla
      const clientHeight = scrollDiv.clientHeight; 
      /*Altura maxima de scroll y al sumar el scrollTop + clientHeight y se acerca al valor
      de scrollHeight hay que cargar los siguientes elementos para el scrollInfinito*/
      const scrollHeight = scrollDiv.scrollHeight;

      // console.log({ scrollTotal: scrollTop + clientHeight, scrollHeight });

      // +300 pixeles para dar margen cuando estemos cerca al fondo de la pantall
      const isAtBottom = scrollTop + clientHeight + 300 >= scrollHeight; 
      this.scrollStateService.trendingScrollState.set(scrollTop);
      if( isAtBottom ) {
        if (this.trendingGifsLoading()) return;

        this.trendingGifsLoading.set(true);

        this.gifService.loadTrendingGifs().subscribe(res => {
          this.trendingGifsLoading.set(false);
        });
      }
      

    }

    ngOnDestroy(): void {
      this.destroy$.next();
      this.destroy$.complete(); // Limpieza del Subject
    }
  }
