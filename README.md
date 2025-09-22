# Simulador da Célula de Arnold

Um simulador visual interativo para demonstrar os processos de difusão na célula de Arnold, implementando os casos de contradifusão equimolar e difusão através de gás estagnado (Lei de Stefan).

## 📋 Características

### Funcionalidades Principais
- **Visualização em tempo real** dos processos de difusão
- **Dois modos de simulação**:
  - Caso 1: Contradifusão Equimolar
  - Caso 2: Difusão através de Gás Estagnado (Lei de Stefan)
- **Controles interativos** para ajuste de parâmetros
- **Animação de partículas** para visualização do movimento molecular
- **Gráficos de concentração** em tempo real
- **Interface responsiva** e moderna

### Parâmetros Ajustáveis
- Temperatura (273-373 K)
- Pressão total (0.5-2.0 atm)
- Coeficiente de difusão (0.1-5.0 ×10⁻⁵ m²/s)
- Altura da célula (5-20 cm)
- Concentrações iniciais dos componentes A e B
- Velocidade da simulação (0.1x-3.0x)

## 🚀 Como Usar

### Requisitos
- Navegador web moderno (Chrome, Firefox, Safari, Edge)
- Python 3.x (para servidor local)

### Execução
1. **Clone ou baixe os arquivos** para uma pasta local
2. **Abra um terminal** na pasta do projeto
3. **Execute o servidor local**:
   ```bash
   python -m http.server 8000
   ```
4. **Abra o navegador** e acesse: `http://localhost:8000`

### Controles da Interface

#### Painel de Controles
- **Tipo de Simulação**: Selecione entre contradifusão equimolar ou Lei de Stefan
- **Parâmetros Físicos**: Ajuste temperatura, pressão, coeficiente de difusão e altura
- **Concentrações**: Defina as concentrações iniciais dos componentes
- **Controles de Simulação**: Play, Pause, Reset e velocidade

#### Área de Visualização
- **Célula de Arnold**: Representação gráfica da célula com partículas animadas
- **Perfis de Concentração**: Gráfico lateral mostrando a distribuição espacial
- **Setas de Fluxo**: Indicadores visuais da direção e magnitude dos fluxos
- **Informações em Tempo Real**: Tempo, fluxos e status da simulação

## 🔬 Fundamentos Científicos

### Caso 1: Contradifusão Equimolar
- **Princípio**: Fluxos molares iguais e opostos (N_A,z = -N_B,z)
- **Aplicação**: Destilação, absorção com reação química
- **Equação**: N_A,z = -C·D_AB·(dy_A/dz)

### Caso 2: Lei de Stefan (Gás Estagnado)
- **Princípio**: Um componente é estagnado (N_B,z = 0)
- **Aplicação**: Evaporação, secagem, sublimação
- **Equação**: N_A,z = (CD_AB/(z₂-z₁))·ln((1-y_A2)/(1-y_A1))

## 📁 Estrutura do Projeto

```
Simulador TM/
├── index.html          # Interface principal
├── styles.css          # Estilização moderna e responsiva
├── simulation.js       # Lógica de simulação e visualização
└── README.md          # Documentação
```

## 🛠️ Implementação Técnica

### Tecnologias Utilizadas
- **HTML5 Canvas**: Para renderização gráfica em tempo real
- **JavaScript ES6+**: Lógica de simulação e interatividade
- **CSS3**: Interface moderna com gradientes e animações
- **Métodos Numéricos**: Diferenças finitas para resolução das EDPs

### Algoritmos Implementados
- **Discretização espacial**: 50 pontos de grade
- **Integração temporal**: Método de Euler explícito
- **Condições de contorno**: Concentrações fixas nos reservatórios
- **Visualização de partículas**: Movimento browniano com deriva

## 🎯 Objetivos Educacionais

Este simulador foi desenvolvido para:
- **Demonstrar visualmente** os conceitos de transferência de massa
- **Comparar** os dois casos fundamentais de difusão
- **Permitir experimentação** com diferentes parâmetros
- **Facilitar o entendimento** das equações de Stefan-Maxwell
- **Mostrar a influência** de temperatura, pressão e propriedades físicas

## 📊 Interpretação dos Resultados

### Perfis de Concentração
- **Linear**: Característico da contradifusão equimolar
- **Logarítmico**: Típico da Lei de Stefan
- **Evolução temporal**: Observe como os perfis se desenvolvem

### Fluxos Molares
- **Contradifusão**: N_A = -N_B (fluxos opostos e iguais)
- **Stefan**: N_A ≠ 0, N_B = 0 (apenas A se move)

### Efeitos dos Parâmetros
- **Temperatura**: Aumenta o coeficiente de difusão
- **Pressão**: Afeta a concentração molar total
- **Altura**: Influencia o gradiente de concentração

## 🔧 Personalização

O código é modular e pode ser facilmente modificado para:
- Adicionar novos casos de difusão
- Implementar diferentes geometrias
- Incluir reações químicas
- Modificar as condições de contorno
- Adicionar mais componentes

## 📚 Referências

- Bird, R.B., Stewart, W.E., Lightfoot, E.N. "Transport Phenomena"
- Cussler, E.L. "Diffusion: Mass Transfer in Fluid Systems"
- Taylor, R., Krishna, R. "Multicomponent Mass Transfer"

## 🤝 Contribuições

Contribuições são bem-vindas! Sinta-se à vontade para:
- Reportar bugs
- Sugerir melhorias
- Adicionar novas funcionalidades
- Melhorar a documentação

## 📄 Licença

Este projeto é de código aberto e está disponível para uso educacional e científico.

---

**Desenvolvido para demonstração educacional dos processos de difusão na Célula de Arnold**