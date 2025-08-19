import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@environments/environment';
import { Observable, map, tap } from 'rxjs';
import type { GiphpyResponse } from '../interfaces/giphy.interface';
import type { Gif } from '../interfaces/gif.interface';
import { GifMapper } from '../mapper/gif.mapper';


const GIF_KEY = 'gifHistory';

const loadFromLocalStorage = () => {

  const gifsFromLocalStorage = localStorage.getItem(GIF_KEY) ?? '{}';
  const gifs = JSON.parse( gifsFromLocalStorage );
  return gifs; 

}


@Injectable({
  providedIn: 'root'
})
export class GifsService {

  public trendingGifs = signal<Gif[]>([]);
  public searchHistory = signal<Record<string, Gif[]>>( loadFromLocalStorage() );
  public searchHistoryKeys = computed(() => Object.keys(this.searchHistory()));
  
  // Agrupar los gif de 3 en 3 para el diseño Masonry ( diseño de estilo albañil sin dejar huecos )
  // [ [gif1, gif2, gif3], [gif4, gif5, gif6], [gif7, gif8, gif9] ]
  public trendingGifGroup = computed<Gif[][]>( () => {
    const groups = [];
    for (let i = 0; i < this.trendingGifs().length; i+=3) {
      groups.push ( this.trendingGifs().slice( i, i + 3 ) )
    }
    return groups;
  })


  private GIPHY_URL = environment.GIPHY_URL;
  private GIPHY_APIKEY = environment.GIPHY_APIKEY;
  private http = inject(HttpClient);
  private trendingPage = signal(0);
  trendingGifsLoading = signal(false);

  constructor() {}

  loadTrendingGifs():Observable<Gif[]>{
    return this.http.get<GiphpyResponse>(`${this.GIPHY_URL}/gifs/trending`,{
      params: {
        api_key: this.GIPHY_APIKEY,
        limit: 20,
        offset: this.trendingPage() * 20 // cargar las proximos 20 gifs o la siguiente pagina de gifs
      }
    }).pipe(
      map( ( {data} ) => {
        return GifMapper.mapGiphyItemsToGifArray( data );
      }),tap( gifs => {
        this.trendingPage.update( (currentPage) => currentPage + 1); // aumentar el offset para cargar los siguiente 20 gifs
        this.trendingGifs.update( currentGifs => [ ...currentGifs, ...gifs ] );
      })
    )
  }

  // !METODO TOTALMENTE VALIDO MAPEANDO LOS DATOS A MANO
  // searchGifs( query:string ){
  //   return this.http.get<GiphpyResponse>(`${this.GIPHY_URL}/gifs/search`,{
  //     params: {
  //       api_key: this.GIPHY_APIKEY,
  //       q: query,
  //       limit: 20
  //     }
  //   }).pipe(
  //     map( ({data}) => {
  //       return data.map ( item => {
  //         return {
  //           id: item.id,
  //           title: item.title,
  //           url: item.images.original.url
  //         }
  //       })
  //     })
  //   )
  // }

  // !METODO TOTALMENTE VALIDO UTILIZANDO UN MAPPER PARA DEJAR EL CODIGO MAS LIMPIO
  searchGifs( query:string ):Observable<Gif[]>{
    return this.http.get<GiphpyResponse>(`${this.GIPHY_URL}/gifs/search`,{
      params: {
        api_key: this.GIPHY_APIKEY,
        q: query,
        limit: 20
      }
    }).pipe(
      map( ( {data} ) => {
        return GifMapper.mapGiphyItemsToGifArray( data );
      }),
      tap( (res) => {
        this.searchHistory.update( prevHistory => ({  
          ...prevHistory, 
          [query.toLowerCase()] : res,
        }))
      }),
    )
  }

  // CADA VEZ QUE CAMBIA searchHistory SE DISPARA EL EFECTO
  saveGifsToLocalStorage = effect(() => {
    const historyString = JSON.stringify(this.searchHistory());
    localStorage.setItem(GIF_KEY, historyString);
  })


  getHistoryGifs(query:string):Gif[]{
    return this.searchHistory()[query] ?? [];
  }



}
