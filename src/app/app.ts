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
