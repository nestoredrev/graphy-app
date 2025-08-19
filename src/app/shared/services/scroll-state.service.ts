import { Injectable, signal } from '@angular/core';

@Injectable({providedIn: 'root'})
export class ScrollStateService {
    
    public trendingScrollState = signal<number>(0);

    //Un ejemplo para controlar el scroll de cada pagina es definirse un Record
    // para no tener una señal por cada pagina
    public pageScrollState: Record<string, number> = {
        'page1': 0,
        'page2': 0,
        'aboutPage': 500,
        'trendingPage': 1000
    }
    
}