# Casos de Difusão - Simulador da Célula de Arnold

## Caso 1: Contradifusão Equimolar

### Conceito Físico
Na contradifusão equimolar, os componentes A e B se difundem em direções opostas com fluxos molares iguais em magnitude:
- **N_A = -N_B** (fluxos molares iguais e opostos)
- Não há fluxo convectivo líquido
- A concentração total permanece constante

### Equação Governante
```
∂C_A/∂t = D_AB * ∂²C_A/∂z²
∂C_B/∂t = D_AB * ∂²C_B/∂z²
```

### Condições de Contorno
- z = 0: C_A = C_A0, C_B = 0
- z = L: C_A = 0, C_B = C_B0

### Aplicações
- Destilação
- Troca iônica
- Processos onde não há acúmulo líquido de massa

---

## Caso 2: Lei de Stefan (Gás Estagnado)

### Conceito Físico
O componente A se difunde através do componente B estagnado:
- **N_B = 0** (B não se move)
- **N_A ≠ 0** (apenas A se difunde)
- Há convecção devido ao movimento líquido

### Equação Governante
```
∂y_A/∂t = D_AB * ∂²y_A/∂z² + (D_AB/y_B) * (∂y_A/∂z)²
```

Onde:
- y_A = fração molar de A
- y_B = fração molar de B = 1 - y_A

### Fluxo Molar
```
N_A = -D_AB * (P/RT) * (1/y_Bm) * ∂y_A/∂z
```

Onde y_Bm é a média logarítmica de y_B.

### Aplicações
- Evaporação de líquidos
- Absorção de gases
- Secagem

---

## Caso 3: Difusão Pseudo-Estacionária

### Conceito Físico
Difusão através de uma interface móvel entre duas fases:
- **Interface móvel** entre líquido (A) e gás (B)
- **Perfil pseudo-estacionário** na fase gasosa
- **Contorno móvel** que se desloca com velocidade constante

### Características
- Região líquida: concentração constante de A
- Região gasosa: perfil exponencial de concentração
- Interface se move com velocidade v_interface

### Equação da Interface
```
z_interface(t) = z_0 + v_interface * t
```

### Perfil de Concentração (Região Gasosa)
```
C_A(z,t) = C_A0 * exp(-α * (z - z_interface)/L)
```

### Aplicações
- Sublimação
- Cristalização
- Processos de mudança de fase
- Crescimento de filmes

---

## Parâmetros do Simulador

### Parâmetros Físicos
- **Temperatura**: 298 K
- **Pressão**: 1.0 atm
- **Coeficiente de Difusão**: 1.5×10⁻⁵ m²/s
- **Altura da Célula**: 0.1 m (10 cm)

### Parâmetros Específicos do Caso 3
- **Posição Inicial da Interface**: 5 cm
- **Velocidade da Interface**: 0.1 cm/s
- **Densidade A**: 1000 kg/m³
- **Densidade B**: 800 kg/m³

## Visualização

### Elementos Visuais
1. **Célula de Arnold**: Estrutura principal
2. **Partículas**: Representação molecular dos componentes
3. **Perfis de Concentração**: Gráficos laterais
4. **Setas de Fluxo**: Direção e magnitude dos fluxos
5. **Interface Móvel** (Caso 3): Linha tracejada laranja

### Informações Exibidas
- Tempo de simulação
- Fluxos molares de A e B
- Posição da interface (Caso 3)
- Status da simulação

## Controles

### Simulação
- **Play**: Iniciar simulação
- **Pause**: Pausar simulação
- **Reset**: Reiniciar simulação

### Parâmetros Ajustáveis
- Temperatura (250-400 K)
- Pressão (0.5-2.0 atm)
- Coeficiente de difusão (0.5-5.0 ×10⁻⁵ m²/s)
- Altura da célula (5-20 cm)
- Concentrações iniciais (0.1-1.0)
- Velocidade de simulação (0.1x-3.0x)