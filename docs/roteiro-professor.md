# Roteiro simplificado: evoluindo para CRUD

## Objetivo da aula

Levar o projeto de “tela com componentes” até um CRUD completo de produtos com `json-server`, mostrando cada camada em ordem:

1. contrato de dados
2. acesso HTTP (service)
3. lista
4. salvar (criar/editar)
5. excluir

## 0) Setup rápido

```bash
npm install
npm run api            # json-server em http://localhost:3000
npm start              # Angular em http://localhost:4200
```

Se a porta 4200 estiver ocupada:

```bash
npm start -- --port 4201
```

---

## Comandos do terminal (scripts do projeto)

```bash
npm install
npm start
npm run api
npm run build
npm run test
npm run watch
```

- `npm install`: instala as dependências.
- `npm start`: inicia o Angular em `http://localhost:4200`.
- `npm run api`: inicia o `json-server` em `http://localhost:3000`.
- `npm run build`: gera o build de produção em `dist/`.
- `npm run test`: executa os testes unitários.
- `npm run watch`: build contínuo em modo de desenvolvimento.

---

## 1) Estrutura de API fake (`db.json`)

Crie/garanta o arquivo abaixo:

```json
{
  "produtos": [
    {
      "id": "1",
      "nome": "Notebook Dell",
      "descricao": "Notebook Dell Inspiron 15",
      "preco": 2500
    },
    {
      "id": "2",
      "nome": "Mouse Logitech",
      "descricao": "Mouse sem fio",
      "preco": 450
    }
  ]
}
```

---

## 2) Modelo e tipagem (`src/app/models/produto.ts`)

```ts
export interface Produto {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
}

export type ProdutoPayload = Omit<Produto, 'id'>;
```

---

## 3) Service (onde vive o CRUD da API) (`src/app/services/produto.service.ts`)

```ts
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Produto, ProdutoPayload } from '../models/produto';

@Injectable({
  providedIn: 'root',
})
export class ProdutoService {
  private readonly apiUrl = 'http://localhost:3000/produtos';
  private readonly http = inject(HttpClient);

  listar(): Observable<Produto[]> {
    return this.http.get<Produto[]>(this.apiUrl);
  }

  criar(produto: ProdutoPayload): Observable<Produto> {
    return this.http.post<Produto>(this.apiUrl, produto);
  }

  atualizar(id: string, produto: ProdutoPayload): Observable<Produto> {
    return this.http.put<Produto>(`${this.apiUrl}/${id}`, { id, ...produto });
  }

  excluir(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
```

---

## 4) Componente de lista (`src/app/components/produto-list/produto-list.ts`)

```ts
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Produto } from '../../models/produto';
import { ProdutoService } from '../../services/produto.service';

@Component({
  selector: 'app-produto-list',
  imports: [CurrencyPipe],
  templateUrl: './produto-list.html',
  styleUrl: './produto-list.css',
})
export class ProdutoList {
  @Input() set atualizacao(value: number) {
    if (value > 0) {
      this.carregarProdutos();
    }
  }
  @Output() editarProduto = new EventEmitter<Produto>();

  produtos: Produto[] = [];

  private readonly produtoService = inject(ProdutoService);

  constructor() {
    this.carregarProdutos();
  }

  carregarProdutos(): void {
    this.produtoService.listar().subscribe((produtos) => {
      this.produtos = produtos;
    });
  }

  editar(produto: Produto): void {
    this.editarProduto.emit({ ...produto });
  }

  excluir(produto: Produto): void {
    this.produtoService.excluir(produto.id).subscribe(() => {
      this.carregarProdutos();
    });
  }
}
```

```html
<section class="card" id="produtos">
  <h2>Produtos cadastrados</h2>

  @if (produtos.length === 0) {
  <p>Nenhum produto cadastrado.</p>
  } @else {
  <table>
    <thead>
      <tr>
        <th>ID</th>
        <th>Nome</th>
        <th>Descrição</th>
        <th>Preço</th>
        <th>Ações</th>
      </tr>
    </thead>

    <tbody>
      @for (produto of produtos; track produto.id) {
      <tr>
        <td>{{ produto.id }}</td>
        <td>{{ produto.nome }}</td>
        <td>{{ produto.descricao }}</td>
        <td>{{ produto.preco | currency: 'BRL' }}</td>
        <td>
          <button type="button" (click)="editar(produto)">Editar</button>
          <button type="button" class="button-danger" (click)="excluir(produto)">Excluir</button>
        </td>
      </tr>
      }
    </tbody>
  </table>
  }
</section>
```

---

## 5) Formulário de criar/editar (`src/app/components/produto-form/produto-form.ts`)

```ts
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Produto, ProdutoPayload } from '../../models/produto';
import { ProdutoService } from '../../services/produto.service';

@Component({
  selector: 'app-produto-form',
  imports: [FormsModule],
  templateUrl: './produto-form.html',
  styleUrl: './produto-form.css',
})
export class ProdutoForm {
  @Output() produtoSalvo = new EventEmitter<void>();
  @Output() edicaoCancelada = new EventEmitter<void>();

  titulo = 'Novo produto';
  produto = { nome: '', descricao: '', preco: null as number | null };
  produtoEditandoId: string | null = null;

  private readonly produtoService = inject(ProdutoService);

  @Input() set produtoParaEditar(produto: Produto | undefined) {
    if (!produto) {
      return;
    }

    this.titulo = 'Editar produto';
    this.produtoEditandoId = produto.id;
    this.produto = {
      nome: produto.nome,
      descricao: produto.descricao,
      preco: produto.preco,
    };
  }

  salvar(): void {
    const payload: ProdutoPayload = {
      nome: this.produto.nome,
      descricao: this.produto.descricao,
      preco: Number(this.produto.preco),
    };

    const id = this.produtoEditandoId;
    const requisicao = id
      ? this.produtoService.atualizar(id, payload)
      : this.produtoService.criar(payload);

    requisicao.subscribe(() => {
      this.limparFormulario();
      this.produtoSalvo.emit();
    });
  }

  cancelar(): void {
    this.limparFormulario();
    this.edicaoCancelada.emit();
  }

  private limparFormulario(): void {
    this.titulo = 'Novo produto';
    this.produtoEditandoId = null;
    this.produto = { nome: '', descricao: '', preco: null };
  }
}
```

```html
<section class="card" id="formulario">
  <h2>{{ titulo }}</h2>

  <form class="form" (ngSubmit)="salvar()">
    <label>
      Nome
      <input type="text" name="nome" placeholder="Ex: Notebook Dell" [(ngModel)]="produto.nome" />
    </label>
    <label>
      Descrição
      <input
        name="descricao"
        placeholder="Ex: Notebook Dell Inspiron 15"
        [(ngModel)]="produto.descricao"
      />
    </label>
    <label>
      Preço
      <input
        type="number"
        name="preco"
        step="0.01"
        placeholder="3500"
        [(ngModel)]="produto.preco"
      />
    </label>

    <div class="actions">
      <button type="submit">{{ produtoEditandoId ? 'Atualizar' : 'Cadastrar' }}</button>

      @if (produtoEditandoId) {
      <button type="button" class="button-secondary" (click)="cancelar()">Cancelar</button>
      }
    </div>
  </form>
</section>
```

---

## 6) Composição da tela (`src/app/app.ts` + `src/app/app.html`)

```ts
import { Component } from '@angular/core';
import { Navbar } from './components/navbar/navbar';
import { ProdutoForm } from './components/produto-form/produto-form';
import { ProdutoList } from './components/produto-list/produto-list';
import { Produto } from './models/produto';

@Component({
  selector: 'app-root',
  imports: [Navbar, ProdutoForm, ProdutoList],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  produtoSelecionado?: Produto;
  atualizacaoLista = 0;

  selecionarProduto(produto: Produto): void {
    this.produtoSelecionado = produto;
  }

  produtoFoiSalvo(): void {
    this.produtoSelecionado = undefined;
    this.atualizacaoLista++;
  }

  cancelarEdicao(): void {
    this.produtoSelecionado = undefined;
  }
}
```

```html
<app-navbar />
<main class="page">
  <app-produto-form
    [produtoParaEditar]="produtoSelecionado"
    (produtoSalvo)="produtoFoiSalvo()"
    (edicaoCancelada)="cancelarEdicao()"
  />
  <app-produto-list [atualizacao]="atualizacaoLista" (editarProduto)="selecionarProduto($event)" />
</main>
```

---

## 7) Habilitar HTTP no Angular (`src/app/app.config.ts`)

```ts
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    { provide: LOCALE_ID, useValue: 'pt-BR' },
  ],
};
```

---

## 8) Observação de "evolução didática"

Ensine em 5 minutos assim:

1. Começar pela lista (`listar`) só para mostrar dados lendo a API.
2. Adicionar o formulário com `criar` e testar POST.
3. Reaproveitar o mesmo form para edição com `atualizar`.
4. Adicionar botão de excluir e fechar ciclo CRUD.
5. Reforçar que service isola HTTP; formulário/lista só emite/recebe eventos.

Para a aula de validação/formatação, sugerir só depois:

- `required` nos campos
- mensagem de sucesso/erro
- spinner de carregamento
- modal de confirmação de exclusão

## 9) Arquivos de suporte (se precisar)

Certifique-se de que `src/app/app.config.ts` e `src/main.ts` estejam assim:

```ts
// src/main.ts
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

registerLocaleData(localePt);

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
```

```html
<!-- src/app/components/navbar/navbar.html -->
<nav class="navbar">
  <div class="navbar-brand">
    <h1>Gerenciador de Produtos</h1>
  </div>
  <div class="navbar-links">
    <a href="#produtos" class="nav-link">Listar Produtos</a>
    <a href="#formulario" class="nav-link nav-link-primary">+ Novo Produto</a>
  </div>
</nav>
```

```ts
// src/app/components/navbar/navbar.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-navbar',
  imports: [],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {}
```

Se não estiver no projeto ainda, adicione também no `package.json`:

```json
"scripts": {
  "api": "json-server db.json --port 3000",
  "start": "ng serve",
  ...
}
```
