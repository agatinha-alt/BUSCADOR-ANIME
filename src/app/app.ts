import { Component, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
//Component: transforma uma classe em um componente, ou seja, um pedaço de tela
//inject: pede ao Angular uma ferrmaneta pronta
//signal: cria uma variáavel "obervada". Quando o valor muda, a tela se a atualiza
//HttpCliente: faz as resquisições pela internet

interface Anime {
    // Molde que descreve o formato dos dados que a API devolve. Não executa nada, só ajuda o TypeScript a apontar erros

    id: string;
    attributes: {
        canonicalTitle: string;
        posterImage: { small: string; medium: string; large: string } | null;
        averageRating: string | null;
        episodeCount: number | null;
        ageRating: string | null;

    };

}
// id: string: identificador do anime
// attibutes: um objeto com os detalhes do anime 
// canonicalTitle: o nome do anime
// posterImage: a capa; small: é o endereço da versão pequena
// averaheRating: a nota média do anime 
// episodeCount: a quantidade de episódios do anime 
// ageRating: a classificação etária do anime
// |null: significa que o valor pode ser nulo, ou seja, não existir

@Component({
    selector: 'app-root',
    //selector: nome do componente, que será usado no HTML  
    templateUrl: './app.html',
    // templateUrl: endereço do arquivo HTML que contém o código do componente
    styleUrl: './app.css'
})
// styleUrl: endereço do arquivo CSS que contém o estilo do componente

export class App {
    //cria o componente e permite que outros arquivos o usem

    // Converte a nota (ex.: "88.85") para o formato 8.9
    nota(anime: Anime): string {
        const n = Number(anime.attributes.averageRating);
        return n ? (n / 10).toFixed(1) : '—';
    }
    // Converte a nota (ex.: "88.85") para o formato 8.9

    private http = inject(HttpClient);
    //guarda a ferramenta de requisição HTTP do Angular, que será usada para buscar os dados da API
    //private: so ela usa 

    todos = signal<Anime[]>([]);
    //a lista de resultados, que começa vazia, e será atualizada quando a API devolver os dados
    //Anime[] [e 'lista de animes, que é o tipo de dado que a API devolve]

    mensagem = signal('');
    //o aviso na tela, que começa vazio, e será atualizado quando a API devolver os dados

    ocultarAdulto = signal(true);




    animes = computed(() =>

        //A palavra computed precisa estar no import da primeira linha. Sem ela, dá erro.
        this.ocultarAdulto()
            ? this.todos().filter(a => a.attributes.ageRating !== 'R18')
            : this.todos()

    );

    buscar(valor: string) {
        //função que busca os animes na API, usando o valor digitado pelo usuário
        const nome = valor.trim();
        //remove os espaços em branco do começo e do fim do valor digitado pelo usuário
        this.todos.set([]);
        //apaga a busca anterior. 'this' significa 'desta classe'
        if (!nome) {
            //se o valor digitado for vazio, mostra uma mensagem e sai da função
            this.mensagem.set('Digite o nome de um anime');
            //set: atualiza o valor da variável observada, que atualiza a tela
            return;
            //return: sai da função sem fazer mais nada
        }
        this.mensagem.set('Buscando...');
        //mostra a mensagem de busca em andamento

        this.http.get<{ data: Anime[] }>(`https://kitsu.app/api/edge/anime`, {
            params: { 'filter[text]': nome, 'page[limit': 12 }
        })
            // .get<{ data: Anime[] }>(url, ...): faz uma requisição GET para a URL da API, e espera receber um objeto com uma propriedade 'data' que é uma lista de animes
            //filter[text]: nome: o texto a pesquisar
            //'page[limit]': 12: limita a quantidade de resultados a 12

            .subscribe({
                //dispara o pedido e diz o que fazer com a resposta. Sem ele, naa é enviado
                next: (resposta) => {
                    //next: função que é chamada quando a resposta chega
                    const lista = resposta.data.filter(a => a.attributes.ageRating !== 'R18');
                    //filter: remove conteúdo adulto da lista de resultados, que é o que a API devolve
                    this.todos.set(lista);
                    this.mensagem.set(lista.length ? '' : 'Nenhum anime encontrado');
                    //se a lista tiver resultados, apaga a mensagem; se não, mostra uma mensagem de erro
                },
                error: () => this.mensagem.set('Erro na busca. Tente novamente.')
                //error: função que é chamada quando a resposta dá erro, e mostra uma mensagem de erro


            });

    }
}
