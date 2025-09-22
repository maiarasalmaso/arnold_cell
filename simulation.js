/**
 * Simulador da Célula de Arnold
 * Implementa os casos de contradifusão equimolar e difusão através de gás estagnado
 */

class ArnoldCellSimulator {
    constructor() {
        this.canvas = document.getElementById('simulationCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.chartCanvas = document.getElementById('concentrationChart');
        this.chartCtx = this.chartCanvas.getContext('2d');
        
        // Estado da simulação
        this.isRunning = false;
        this.isPaused = false;
        this.time = 0;
        this.animationId = null;
        
        // Parâmetros físicos
        this.parameters = {
            temperature: 298, // K
            pressure: 1.0, // atm
            diffusionCoeff: 1.5e-5, // m²/s
            cellHeight: 0.1, // m (10 cm)
            concA: 0.8, // fração molar inicial A
            concB: 0.8, // fração molar inicial B
            simulationType: 'equimolar'
        };
        
        // Parâmetros específicos para difusão pseudo-estacionária
        this.pseudoSteadyParams = {
            interfacePosition: 0.05, // posição inicial da interface (m)
            interfaceVelocity: 0.001, // velocidade da interface (m/s)
            densityA: 1000, // densidade do componente A (kg/m³)
            densityB: 800   // densidade do componente B (kg/m³)
        };
        
        // Constantes
        this.R = 8.314; // J/(mol·K)
        this.gridPoints = 50; // pontos de discretização
        
        // Arrays para armazenar perfis de concentração
        this.concentrationA = new Array(this.gridPoints);
        this.concentrationB = new Array(this.gridPoints);
        this.fluxA = 0;
        this.fluxB = 0;
        
        // Partículas para visualização
        this.particles = [];
        this.maxParticles = 200;
        
        this.initializeSimulation();
        this.setupEventListeners();
        this.updateDisplay();
    }
    
    /**
     * Inicializa as condições iniciais da simulação
     */
    initializeSimulation() {
        const dz = this.parameters.cellHeight / (this.gridPoints - 1);
        
        // Inicializar perfis de concentração
        for (let i = 0; i < this.gridPoints; i++) {
            const z = i * dz;
            const normalizedZ = z / this.parameters.cellHeight;
            
            if (this.parameters.simulationType === 'equimolar') {
                // Caso 1: Contradifusão equimolar - perfil linear inicial
                this.concentrationA[i] = this.parameters.concA * (1 - normalizedZ);
                this.concentrationB[i] = this.parameters.concB * normalizedZ;
            } else if (this.parameters.simulationType === 'stefan') {
                // Caso 2: Lei de Stefan - perfil logarítmico
                this.concentrationA[i] = this.parameters.concA * Math.exp(-normalizedZ);
                this.concentrationB[i] = this.parameters.concB;
            } else if (this.parameters.simulationType === 'pseudo-steady') {
                // Caso 3: Difusão pseudo-estacionária
                const interfacePos = this.pseudoSteadyParams.interfacePosition;
                if (z <= interfacePos) {
                    // Região A (líquido)
                    this.concentrationA[i] = this.parameters.concA;
                    this.concentrationB[i] = 0;
                } else {
                    // Região B (gás)
                    const relativePos = (z - interfacePos) / (this.parameters.cellHeight - interfacePos);
                    this.concentrationA[i] = this.parameters.concA * Math.exp(-relativePos * 2);
                    this.concentrationB[i] = this.parameters.concB * (1 - Math.exp(-relativePos));
                }
            }
        }
        
        // Inicializar partículas
        this.initializeParticles();
        this.time = 0;
    }
    
    /**
     * Inicializa as partículas para visualização
     */
    initializeParticles() {
        this.particles = [];
        const cellWidth = this.canvas.width * 0.6;
        const cellHeight = this.canvas.height * 0.8;
        const startX = (this.canvas.width - cellWidth) / 2;
        const startY = (this.canvas.height - cellHeight) / 2;
        
        for (let i = 0; i < this.maxParticles; i++) {
            const particle = {
                x: startX + Math.random() * cellWidth,
                y: startY + Math.random() * cellHeight,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                type: Math.random() < 0.5 ? 'A' : 'B',
                size: 3 + Math.random() * 2,
                opacity: 0.7 + Math.random() * 0.3
            };
            this.particles.push(particle);
        }
    }
    
    /**
     * Configura os event listeners para os controles
     */
    setupEventListeners() {
        // Controles de simulação
        document.getElementById('playBtn').addEventListener('click', () => this.startSimulation());
        document.getElementById('pauseBtn').addEventListener('click', () => this.pauseSimulation());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetSimulation());
        
        // Controles de parâmetros
        document.getElementById('temperature').addEventListener('input', (e) => {
            this.parameters.temperature = parseFloat(e.target.value);
            document.getElementById('tempValue').textContent = e.target.value;
            this.updateSimulation();
        });
        
        document.getElementById('pressure').addEventListener('input', (e) => {
            this.parameters.pressure = parseFloat(e.target.value);
            document.getElementById('pressValue').textContent = e.target.value;
            this.updateSimulation();
        });
        
        document.getElementById('diffusionCoeff').addEventListener('input', (e) => {
            this.parameters.diffusionCoeff = parseFloat(e.target.value) * 1e-5;
            document.getElementById('diffValue').textContent = e.target.value;
            this.updateSimulation();
        });
        
        document.getElementById('cellHeight').addEventListener('input', (e) => {
            this.parameters.cellHeight = parseFloat(e.target.value) / 100; // cm para m
            document.getElementById('heightValue').textContent = e.target.value;
            this.updateSimulation();
        });
        
        document.getElementById('concA').addEventListener('input', (e) => {
            this.parameters.concA = parseFloat(e.target.value);
            document.getElementById('concAValue').textContent = e.target.value;
            this.updateSimulation();
        });
        
        document.getElementById('concB').addEventListener('input', (e) => {
            this.parameters.concB = parseFloat(e.target.value);
            document.getElementById('concBValue').textContent = e.target.value;
            this.updateSimulation();
        });
        
        document.getElementById('speed').addEventListener('input', (e) => {
            document.getElementById('speedValue').textContent = e.target.value + 'x';
        });
        
        // Tipo de simulação
        document.querySelectorAll('input[name="simulationType"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.parameters.simulationType = e.target.value;
                
                // Mostrar/ocultar informações específicas do caso 3
                const interfaceContainer = document.getElementById('interfaceInfoContainer');
                if (interfaceContainer) {
                    interfaceContainer.style.display = 
                        e.target.value === 'pseudo-steady' ? 'flex' : 'none';
                }
                
                this.resetSimulation();
            });
        });
    }
    
    /**
     * Inicia a simulação
     */
    startSimulation() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.isPaused = false;
            document.getElementById('status').textContent = 'Executando';
            document.body.classList.add('simulation-running');
            document.body.classList.remove('simulation-paused');
            this.animate();
        }
    }
    
    /**
     * Pausa a simulação
     */
    pauseSimulation() {
        if (this.isRunning) {
            this.isPaused = true;
            this.isRunning = false;
            document.getElementById('status').textContent = 'Pausado';
            document.body.classList.add('simulation-paused');
            document.body.classList.remove('simulation-running');
            if (this.animationId) {
                cancelAnimationFrame(this.animationId);
            }
        }
    }
    
    /**
     * Reinicia a simulação
     */
    resetSimulation() {
        this.isRunning = false;
        this.isPaused = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        document.getElementById('status').textContent = 'Parado';
        document.body.classList.remove('simulation-running', 'simulation-paused');
        this.initializeSimulation();
        this.updateDisplay();
    }
    
    /**
     * Atualiza a simulação quando parâmetros mudam
     */
    updateSimulation() {
        if (!this.isRunning) {
            this.initializeSimulation();
            this.updateDisplay();
        }
    }
    
    /**
     * Loop principal de animação
     */
    animate() {
        if (!this.isRunning) return;
        
        const speed = parseFloat(document.getElementById('speed').value);
        const dt = 0.01 * speed; // passo de tempo
        
        this.updatePhysics(dt);
        this.updateParticles(dt);
        this.draw();
        this.updateDisplay();
        
        this.time += dt;
        
        this.animationId = requestAnimationFrame(() => this.animate());
    }
    
    /**
     * Atualiza a física da difusão
     */
    updatePhysics(dt) {
        const dz = this.parameters.cellHeight / (this.gridPoints - 1);
        const D = this.parameters.diffusionCoeff;
        const P = this.parameters.pressure * 101325; // Pa
        const T = this.parameters.temperature;
        const RT = this.R * T;
        
        // Arrays temporários para novos valores
        const newConcA = [...this.concentrationA];
        const newConcB = [...this.concentrationB];
        
        if (this.parameters.simulationType === 'equimolar') {
            // Caso 1: Contradifusão equimolar
            // N_A = -N_B (fluxos molares iguais e opostos)
            for (let i = 1; i < this.gridPoints - 1; i++) {
                const d2CAdz2 = (this.concentrationA[i+1] - 2*this.concentrationA[i] + this.concentrationA[i-1]) / (dz*dz);
                const d2CBdz2 = (this.concentrationB[i+1] - 2*this.concentrationB[i] + this.concentrationB[i-1]) / (dz*dz);
                
                newConcA[i] += D * d2CAdz2 * dt;
                newConcB[i] += D * d2CBdz2 * dt;
            }
            
            // Condições de contorno
            newConcA[0] = this.parameters.concA;
            newConcA[this.gridPoints-1] = 0;
            newConcB[0] = 0;
            newConcB[this.gridPoints-1] = this.parameters.concB;
            
            // Calcular fluxos (Lei de Fick)
            const dCAdz = (this.concentrationA[1] - this.concentrationA[0]) / dz;
            this.fluxA = -D * P / RT * dCAdz;
            this.fluxB = -this.fluxA; // contradifusão equimolar
            
        } else if (this.parameters.simulationType === 'stefan') {
            // Caso 2: Lei de Stefan (gás B estagnado)
            // N_B = 0, apenas A se difunde através de B estagnado
            for (let i = 1; i < this.gridPoints - 1; i++) {
                const yA = this.concentrationA[i];
                const yB = 1 - yA; // fração molar de B
                const dCAdz = (this.concentrationA[i+1] - this.concentrationA[i-1]) / (2*dz);
                const d2CAdz2 = (this.concentrationA[i+1] - 2*this.concentrationA[i] + this.concentrationA[i-1]) / (dz*dz);
                
                // Equação de Stefan: ∂yA/∂t = D * ∂²yA/∂z² + (D/yB) * (∂yA/∂z)²
                const diffusionTerm = D * d2CAdz2;
                const convectionTerm = D * (dCAdz * dCAdz) / Math.max(yB, 0.01); // evitar divisão por zero
                
                newConcA[i] += (diffusionTerm + convectionTerm) * dt;
                newConcA[i] = Math.max(0, Math.min(0.99, newConcA[i])); // limitar entre 0 e 0.99
            }
            
            // Condições de contorno para Stefan
            newConcA[0] = this.parameters.concA;
            newConcA[this.gridPoints-1] = 0;
            
            // B é estagnado (N_B = 0)
            for (let i = 0; i < this.gridPoints; i++) {
                newConcB[i] = 1 - newConcA[i];
            }
            
            // Calcular fluxo de A através de B estagnado
            const dCAdz = (this.concentrationA[1] - this.concentrationA[0]) / dz;
            const yBm = Math.log(newConcB[1] / newConcB[0]) / (newConcB[1] - newConcB[0]); // média logarítmica
            this.fluxA = -D * P / (RT * dz) * dCAdz / Math.max(yBm, 0.01);
            this.fluxB = 0; // gás estagnado
            
        } else if (this.parameters.simulationType === 'pseudo-steady') {
            // Caso 3: Difusão pseudo-estacionária com contorno móvel
            // Atualizar posição da interface
            this.pseudoSteadyParams.interfacePosition += this.pseudoSteadyParams.interfaceVelocity * dt;
            
            // Limitar a posição da interface
            this.pseudoSteadyParams.interfacePosition = Math.min(
                this.pseudoSteadyParams.interfacePosition, 
                this.parameters.cellHeight * 0.9
            );
            
            const interfaceIndex = Math.floor(this.pseudoSteadyParams.interfacePosition / dz);
            
            // Região líquida (z < interface)
            for (let i = 0; i <= interfaceIndex; i++) {
                newConcA[i] = this.parameters.concA;
                newConcB[i] = 0;
            }
            
            // Região gasosa (z > interface) - perfil pseudo-estacionário
            for (let i = interfaceIndex + 1; i < this.gridPoints; i++) {
                const z = i * dz;
                const relativeZ = (z - this.pseudoSteadyParams.interfacePosition) / 
                                 (this.parameters.cellHeight - this.pseudoSteadyParams.interfacePosition);
                
                // Perfil exponencial para difusão através de gás estagnado
                newConcA[i] = this.parameters.concA * Math.exp(-relativeZ * 3);
                newConcB[i] = 1 - newConcA[i];
            }
            
            // Calcular fluxo na interface móvel
            if (interfaceIndex < this.gridPoints - 1) {
                const dCAdz = (newConcA[interfaceIndex + 1] - newConcA[interfaceIndex]) / dz;
                this.fluxA = -D * P / RT * dCAdz;
                this.fluxB = 0;
            }
        }
        
        this.concentrationA = newConcA;
        this.concentrationB = newConcB;
    }
    
    /**
     * Atualiza as partículas para visualização
     */
    updateParticles(dt) {
        const cellWidth = this.canvas.width * 0.6;
        const cellHeight = this.canvas.height * 0.8;
        const startX = (this.canvas.width - cellWidth) / 2;
        const startY = (this.canvas.height - cellHeight) / 2;
        
        this.particles.forEach(particle => {
            // Movimento browniano
            particle.vx += (Math.random() - 0.5) * 0.5;
            particle.vy += (Math.random() - 0.5) * 0.5;
            
            // Adicionar deriva baseada no gradiente de concentração
            const relativeY = (particle.y - startY) / cellHeight;
            const gridIndex = Math.floor(relativeY * (this.gridPoints - 1));
            
            if (gridIndex >= 0 && gridIndex < this.gridPoints - 1) {
                if (particle.type === 'A') {
                    const gradient = (this.concentrationA[gridIndex + 1] - this.concentrationA[gridIndex]);
                    particle.vy -= gradient * 10; // força proporcional ao gradiente
                } else {
                    const gradient = (this.concentrationB[gridIndex + 1] - this.concentrationB[gridIndex]);
                    particle.vy -= gradient * 10;
                }
            }
            
            // Atualizar posição
            particle.x += particle.vx * dt * 50;
            particle.y += particle.vy * dt * 50;
            
            // Aplicar amortecimento
            particle.vx *= 0.98;
            particle.vy *= 0.98;
            
            // Condições de contorno - reflexão nas paredes
            if (particle.x <= startX || particle.x >= startX + cellWidth) {
                particle.vx *= -0.8;
                particle.x = Math.max(startX, Math.min(startX + cellWidth, particle.x));
            }
            
            if (particle.y <= startY || particle.y >= startY + cellHeight) {
                particle.vy *= -0.8;
                particle.y = Math.max(startY, Math.min(startY + cellHeight, particle.y));
            }
        });
    }
    
    /**
     * Desenha a simulação no canvas
     */
    draw() {
        // Limpar canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Desenhar célula de Arnold
        this.drawCell();
        
        // Desenhar partículas
        this.drawParticles();
        
        // Desenhar perfis de concentração
        this.drawConcentrationProfiles();
        
        // Desenhar setas de fluxo
        this.drawFluxArrows();
        
        // Desenhar gráfico de concentração
        this.drawConcentrationChart();
    }
    
    /**
     * Desenha a estrutura da célula de Arnold
     */
    drawCell() {
        const cellWidth = this.canvas.width * 0.6;
        const cellHeight = this.canvas.height * 0.8;
        const startX = (this.canvas.width - cellWidth) / 2;
        const startY = (this.canvas.height - cellHeight) / 2;
        
        // Paredes da célula
        this.ctx.strokeStyle = '#2d3748';
        this.ctx.lineWidth = 3;
        this.ctx.strokeRect(startX, startY, cellWidth, cellHeight);
        
        // Reservatórios
        this.ctx.fillStyle = '#ff6b6b';
        this.ctx.fillRect(startX - 20, startY - 30, cellWidth + 40, 30);
        this.ctx.fillStyle = '#4ecdc4';
        this.ctx.fillRect(startX - 20, startY + cellHeight, cellWidth + 40, 30);
        
        // Labels
        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 14px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Componente A', this.canvas.width / 2, startY - 10);
        this.ctx.fillText('Componente B', this.canvas.width / 2, startY + cellHeight + 20);
        
        // Indicadores de altura
        this.ctx.strokeStyle = '#666';
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 5]);
        this.ctx.beginPath();
        this.ctx.moveTo(startX + cellWidth + 10, startY);
        this.ctx.lineTo(startX + cellWidth + 30, startY);
        this.ctx.moveTo(startX + cellWidth + 10, startY + cellHeight);
        this.ctx.lineTo(startX + cellWidth + 30, startY + cellHeight);
        this.ctx.moveTo(startX + cellWidth + 20, startY);
        this.ctx.lineTo(startX + cellWidth + 20, startY + cellHeight);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
        
        this.ctx.fillStyle = '#666';
        this.ctx.font = '12px Arial';
        this.ctx.fillText('Δz', startX + cellWidth + 35, startY + cellHeight / 2);
        
        // Desenhar interface móvel para caso 3
        if (this.parameters.simulationType === 'pseudo-steady') {
            const interfaceY = startY + (this.pseudoSteadyParams.interfacePosition / this.parameters.cellHeight) * cellHeight;
            
            // Linha da interface
            this.ctx.strokeStyle = '#ff9500';
            this.ctx.lineWidth = 3;
            this.ctx.setLineDash([10, 5]);
            this.ctx.beginPath();
            this.ctx.moveTo(startX, interfaceY);
            this.ctx.lineTo(startX + cellWidth, interfaceY);
            this.ctx.stroke();
            this.ctx.setLineDash([]);
            
            // Região líquida
            this.ctx.fillStyle = 'rgba(255, 107, 107, 0.2)';
            this.ctx.fillRect(startX, startY, cellWidth, interfaceY - startY);
            
            // Região gasosa
            this.ctx.fillStyle = 'rgba(78, 205, 196, 0.2)';
            this.ctx.fillRect(startX, interfaceY, cellWidth, startY + cellHeight - interfaceY);
            
            // Label da interface
            this.ctx.fillStyle = '#ff9500';
            this.ctx.font = 'bold 12px Arial';
            this.ctx.textAlign = 'left';
            this.ctx.fillText('Interface Móvel', startX + 10, interfaceY - 10);
            
            // Seta indicando movimento
            this.ctx.strokeStyle = '#ff9500';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.moveTo(startX + cellWidth - 30, interfaceY - 15);
            this.ctx.lineTo(startX + cellWidth - 30, interfaceY + 15);
            this.ctx.moveTo(startX + cellWidth - 35, interfaceY + 10);
            this.ctx.lineTo(startX + cellWidth - 30, interfaceY + 15);
            this.ctx.lineTo(startX + cellWidth - 25, interfaceY + 10);
            this.ctx.stroke();
        }
    }
    
    /**
     * Desenha as partículas
     */
    drawParticles() {
        this.particles.forEach(particle => {
            this.ctx.globalAlpha = particle.opacity;
            this.ctx.fillStyle = particle.type === 'A' ? '#ff6b6b' : '#4ecdc4';
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, 2 * Math.PI);
            this.ctx.fill();
        });
        this.ctx.globalAlpha = 1;
    }
    
    /**
     * Desenha os perfis de concentração na lateral
     */
    drawConcentrationProfiles() {
        const cellHeight = this.canvas.height * 0.8;
        const startY = (this.canvas.height - cellHeight) / 2;
        const profileWidth = 60;
        const profileX = 20;
        
        // Fundo do perfil
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        this.ctx.fillRect(profileX - 5, startY - 5, profileWidth + 10, cellHeight + 10);
        
        // Perfil do componente A
        this.ctx.strokeStyle = '#ff6b6b';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        for (let i = 0; i < this.gridPoints; i++) {
            const y = startY + (i / (this.gridPoints - 1)) * cellHeight;
            const x = profileX + this.concentrationA[i] * profileWidth;
            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        }
        this.ctx.stroke();
        
        // Perfil do componente B
        this.ctx.strokeStyle = '#4ecdc4';
        this.ctx.beginPath();
        for (let i = 0; i < this.gridPoints; i++) {
            const y = startY + (i / (this.gridPoints - 1)) * cellHeight;
            const x = profileX + this.concentrationB[i] * profileWidth;
            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        }
        this.ctx.stroke();
        
        // Eixos
        this.ctx.strokeStyle = '#666';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.moveTo(profileX, startY);
        this.ctx.lineTo(profileX, startY + cellHeight);
        this.ctx.moveTo(profileX, startY + cellHeight);
        this.ctx.lineTo(profileX + profileWidth, startY + cellHeight);
        this.ctx.stroke();
        
        // Labels
        this.ctx.fillStyle = '#666';
        this.ctx.font = '10px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('0', profileX, startY + cellHeight + 15);
        this.ctx.fillText('1', profileX + profileWidth, startY + cellHeight + 15);
        this.ctx.save();
        this.ctx.translate(profileX - 15, startY + cellHeight / 2);
        this.ctx.rotate(-Math.PI / 2);
        this.ctx.fillText('Concentração', 0, 0);
        this.ctx.restore();
    }
    
    /**
     * Desenha as setas de fluxo
     */
    drawFluxArrows() {
        const cellWidth = this.canvas.width * 0.6;
        const cellHeight = this.canvas.height * 0.8;
        const startX = (this.canvas.width - cellWidth) / 2;
        const startY = (this.canvas.height - cellHeight) / 2;
        const centerX = this.canvas.width / 2;
        
        // Seta do fluxo A
        if (Math.abs(this.fluxA) > 1e-10) {
            const arrowLength = Math.min(50, Math.abs(this.fluxA) * 1e6);
            const direction = this.fluxA > 0 ? 1 : -1;
            
            this.ctx.strokeStyle = '#ff6b6b';
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();
            this.ctx.moveTo(centerX - 30, startY + cellHeight * 0.3);
            this.ctx.lineTo(centerX - 30, startY + cellHeight * 0.3 + arrowLength * direction);
            this.ctx.stroke();
            
            // Ponta da seta
            this.drawArrowHead(centerX - 30, startY + cellHeight * 0.3 + arrowLength * direction, direction > 0 ? Math.PI/2 : -Math.PI/2, '#ff6b6b');
        }
        
        // Seta do fluxo B
        if (Math.abs(this.fluxB) > 1e-10) {
            const arrowLength = Math.min(50, Math.abs(this.fluxB) * 1e6);
            const direction = this.fluxB > 0 ? 1 : -1;
            
            this.ctx.strokeStyle = '#4ecdc4';
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();
            this.ctx.moveTo(centerX + 30, startY + cellHeight * 0.7);
            this.ctx.lineTo(centerX + 30, startY + cellHeight * 0.7 + arrowLength * direction);
            this.ctx.stroke();
            
            // Ponta da seta
            this.drawArrowHead(centerX + 30, startY + cellHeight * 0.7 + arrowLength * direction, direction > 0 ? Math.PI/2 : -Math.PI/2, '#4ecdc4');
        }
    }
    
    /**
     * Desenha uma ponta de seta
     */
    drawArrowHead(x, y, angle, color) {
        this.ctx.fillStyle = color;
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.rotate(angle);
        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);
        this.ctx.lineTo(-8, -5);
        this.ctx.lineTo(-8, 5);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.restore();
    }
    
    /**
     * Desenha o gráfico de concentração vs posição
     */
    drawConcentrationChart() {
        const canvas = this.chartCanvas;
        const ctx = this.chartCtx;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const margin = 60;
        const chartWidth = canvas.width - 2 * margin;
        const chartHeight = canvas.height - 2 * margin;
        
        // Fundo do gráfico
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(margin, margin, chartWidth, chartHeight);
        
        // Grade
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 10; i++) {
            const x = margin + (i / 10) * chartWidth;
            const y = margin + (i / 10) * chartHeight;
            
            ctx.beginPath();
            ctx.moveTo(x, margin);
            ctx.lineTo(x, margin + chartHeight);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(margin, y);
            ctx.lineTo(margin + chartWidth, y);
            ctx.stroke();
        }
        
        // Eixos
        ctx.strokeStyle = '#4a5568';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(margin, margin);
        ctx.lineTo(margin, margin + chartHeight);
        ctx.lineTo(margin + chartWidth, margin + chartHeight);
        ctx.stroke();
        
        // Perfil A
        ctx.strokeStyle = '#ff6b6b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < this.gridPoints; i++) {
            const x = margin + (i / (this.gridPoints - 1)) * chartWidth;
            const y = margin + chartHeight - this.concentrationA[i] * chartHeight;
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();
        
        // Perfil B
        ctx.strokeStyle = '#4ecdc4';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < this.gridPoints; i++) {
            const x = margin + (i / (this.gridPoints - 1)) * chartWidth;
            const y = margin + chartHeight - this.concentrationB[i] * chartHeight;
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();
        
        // Labels dos eixos
        ctx.fillStyle = '#4a5568';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Posição na Célula (z/L)', canvas.width / 2, canvas.height - 20);
        
        ctx.save();
        ctx.translate(20, canvas.height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('Fração Molar', 0, 0);
        ctx.restore();
        
        // Valores dos eixos
        ctx.font = '12px Arial';
        for (let i = 0; i <= 10; i++) {
            const x = margin + (i / 10) * chartWidth;
            const y = margin + chartHeight + 20;
            ctx.fillText((i / 10).toFixed(1), x, y);
        }
        
        for (let i = 0; i <= 10; i++) {
            const x = margin - 10;
            const y = margin + chartHeight - (i / 10) * chartHeight + 5;
            ctx.textAlign = 'right';
            ctx.fillText((i / 10).toFixed(1), x, y);
        }
        ctx.textAlign = 'center';
    }
    
    /**
     * Atualiza os displays de informação
     */
    updateDisplay() {
        document.getElementById('timeDisplay').textContent = this.time.toFixed(2) + ' s';
        document.getElementById('fluxA').textContent = (this.fluxA * 1e6).toFixed(3) + ' ×10⁻⁶ mol/m²·s';
        document.getElementById('fluxB').textContent = (this.fluxB * 1e6).toFixed(3) + ' ×10⁻⁶ mol/m²·s';
        
        // Informações específicas para caso 3
        if (this.parameters.simulationType === 'pseudo-steady') {
            const interfaceInfo = document.getElementById('interfaceInfo');
            if (interfaceInfo) {
                interfaceInfo.textContent = `Posição da Interface: ${(this.pseudoSteadyParams.interfacePosition * 100).toFixed(1)} cm`;
            }
        }
    }
}

// Inicializar o simulador quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    new ArnoldCellSimulator();
});