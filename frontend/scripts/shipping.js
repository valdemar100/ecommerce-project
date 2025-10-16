// ===== LÓGICA DE CÁLCULO DE FRETE =====

class ShippingCalculator {
    constructor() {
        // Simulação de dados de frete por região
        this.shippingRates = {
            // Região Norte (AC, AM, AP, PA, RO, RR, TO)
            'norte': { 
                base: 15.90, 
                perItem: 2.50, 
                regions: ['AC', 'AM', 'AP', 'PA', 'RO', 'RR', 'TO'] 
            },
            // Região Nordeste (AL, BA, CE, MA, PB, PE, PI, RN, SE)
            'nordeste': { 
                base: 12.90, 
                perItem: 2.00, 
                regions: ['AL', 'BA', 'CE', 'MA', 'PB', 'PE', 'PI', 'RN', 'SE'] 
            },
            // Região Centro-Oeste (DF, GO, MT, MS)
            'centro-oeste': { 
                base: 10.90, 
                perItem: 1.80, 
                regions: ['DF', 'GO', 'MT', 'MS'] 
            },
            // Região Sudeste (ES, MG, RJ, SP)
            'sudeste': { 
                base: 8.90, 
                perItem: 1.50, 
                regions: ['ES', 'MG', 'RJ', 'SP'] 
            },
            // Região Sul (PR, RS, SC)
            'sul': { 
                base: 9.90, 
                perItem: 1.60, 
                regions: ['PR', 'RS', 'SC'] 
            }
        };
        
        // CEPs especiais com desconto (capitais)
        this.capitalDiscounts = {
            'SP': 0.2, // 20% desconto em São Paulo
            'RJ': 0.15, // 15% desconto no Rio de Janeiro
            'MG': 0.1, // 10% desconto em Minas Gerais
            'RS': 0.1, // 10% desconto no Rio Grande do Sul
            'PR': 0.1, // 10% desconto no Paraná
            'SC': 0.1, // 10% desconto em Santa Catarina
            'BA': 0.1, // 10% desconto na Bahia
            'GO': 0.1, // 10% desconto em Goiás
            'DF': 0.15 // 15% desconto no Distrito Federal
        };
    }

    // Validar formato do CEP
    validateCEP(cep) {
        const cleanCEP = cep.replace(/\D/g, '');
        return /^\d{8}$/.test(cleanCEP);
    }

    // Extrair estado do CEP
    getStateFromCEP(cep) {
        const cleanCEP = cep.replace(/\D/g, '');
        
        // Mapeamento simplificado de CEP para estado
        const cepToState = {
            // São Paulo
            '01000': 'SP', '02000': 'SP', '03000': 'SP', '04000': 'SP', '05000': 'SP',
            '06000': 'SP', '07000': 'SP', '08000': 'SP', '09000': 'SP', '10000': 'SP',
            '11000': 'SP', '12000': 'SP', '13000': 'SP', '14000': 'SP', '15000': 'SP',
            '16000': 'SP', '17000': 'SP', '18000': 'SP', '19000': 'SP', '20000': 'SP',
            
            // Rio de Janeiro
            '20000': 'RJ', '21000': 'RJ', '22000': 'RJ', '23000': 'RJ', '24000': 'RJ',
            '25000': 'RJ', '26000': 'RJ', '27000': 'RJ', '28000': 'RJ', '29000': 'RJ',
            
            // Minas Gerais
            '30000': 'MG', '31000': 'MG', '32000': 'MG', '33000': 'MG', '34000': 'MG',
            '35000': 'MG', '36000': 'MG', '37000': 'MG', '38000': 'MG', '39000': 'MG',
            
            // Rio Grande do Sul
            '90000': 'RS', '91000': 'RS', '92000': 'RS', '93000': 'RS', '94000': 'RS',
            '95000': 'RS', '96000': 'RS', '97000': 'RS', '98000': 'RS', '99000': 'RS',
            
            // Paraná
            '80000': 'PR', '81000': 'PR', '82000': 'PR', '83000': 'PR', '84000': 'PR',
            '85000': 'PR', '86000': 'PR', '87000': 'PR', '88000': 'PR', '89000': 'PR',
            
            // Santa Catarina
            '88000': 'SC', '89000': 'SC', '89200': 'SC', '89300': 'SC', '89400': 'SC',
            '89500': 'SC', '89600': 'SC', '89700': 'SC', '89800': 'SC', '89900': 'SC',
            
            // Bahia
            '40000': 'BA', '41000': 'BA', '42000': 'BA', '43000': 'BA', '44000': 'BA',
            '45000': 'BA', '46000': 'BA', '47000': 'BA', '48000': 'BA', '49000': 'BA',
            
            // Goiás
            '70000': 'GO', '71000': 'GO', '72000': 'GO', '73000': 'GO', '74000': 'GO',
            '75000': 'GO', '76000': 'GO', '77000': 'GO', '78000': 'GO', '79000': 'GO',
            
            // Distrito Federal
            '70000': 'DF', '71000': 'DF', '72000': 'DF', '73000': 'DF', '74000': 'DF',
            
            // Ceará
            '60000': 'CE', '61000': 'CE', '62000': 'CE', '63000': 'CE', '64000': 'CE',
            '65000': 'CE', '66000': 'CE', '67000': 'CE', '68000': 'CE', '69000': 'CE',
            
            // Pernambuco
            '50000': 'PE', '51000': 'PE', '52000': 'PE', '53000': 'PE', '54000': 'PE',
            '55000': 'PE', '56000': 'PE', '57000': 'PE', '58000': 'PE', '59000': 'PE',
            
            // Pará
            '66000': 'PA', '67000': 'PA', '68000': 'PA', '69000': 'PA', '70000': 'PA',
            '71000': 'PA', '72000': 'PA', '73000': 'PA', '74000': 'PA', '75000': 'PA',
            
            // Amazonas
            '69000': 'AM', '70000': 'AM', '71000': 'AM', '72000': 'AM', '73000': 'AM',
            '74000': 'AM', '75000': 'AM', '76000': 'AM', '77000': 'AM', '78000': 'AM'
        };
        
        const prefix = cleanCEP.substring(0, 5);
        return cepToState[prefix] || 'SP'; // Default para SP se não encontrar
    }

    // Determinar região baseada no estado
    getRegionFromState(state) {
        for (const [region, data] of Object.entries(this.shippingRates)) {
            if (data.regions.includes(state)) {
                return region;
            }
        }
        return 'sudeste'; // Default para sudeste
    }

    // Calcular frete baseado no CEP e quantidade de itens
    calculateShipping(cep, itemCount) {
        if (!this.validateCEP(cep)) {
            throw new Error('CEP inválido. Digite um CEP com 8 dígitos.');
        }

        const state = this.getStateFromCEP(cep);
        const region = this.getRegionFromState(state);
        const rate = this.shippingRates[region];
        
        if (!rate) {
            throw new Error('Região não encontrada para cálculo de frete.');
        }

        // Cálculo básico: taxa base + (quantidade de itens * taxa por item)
        let shippingCost = rate.base + (itemCount * rate.perItem);
        
        // Aplicar desconto se for capital
        if (this.capitalDiscounts[state]) {
            const discount = this.capitalDiscounts[state];
            shippingCost = shippingCost * (1 - discount);
        }

        // Arredondar para 2 casas decimais
        shippingCost = Math.round(shippingCost * 100) / 100;

        // Frete grátis para pedidos acima de R$ 150,00
        return {
            cost: shippingCost,
            region: region,
            state: state,
            freeShipping: false, // Será calculado no checkout
            estimatedDays: this.getEstimatedDeliveryDays(region)
        };
    }

    // Estimar dias de entrega por região
    getEstimatedDeliveryDays(region) {
        const deliveryDays = {
            'sudeste': { min: 1, max: 3 },
            'sul': { min: 2, max: 4 },
            'centro-oeste': { min: 3, max: 5 },
            'nordeste': { min: 4, max: 7 },
            'norte': { min: 5, max: 10 }
        };
        
        return deliveryDays[region] || { min: 3, max: 7 };
    }

    // Formatar valor para exibição
    formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    }

    // Obter informações completas de frete
    getShippingInfo(cep, itemCount, subtotal = 0) {
        try {
            const shipping = this.calculateShipping(cep, itemCount);
            const isFreeShipping = subtotal >= 150;
            
            return {
                ...shipping,
                freeShipping: isFreeShipping,
                finalCost: isFreeShipping ? 0 : shipping.cost,
                formattedCost: isFreeShipping ? 'Grátis' : this.formatCurrency(shipping.cost),
                deliveryText: this.getDeliveryText(shipping.estimatedDays)
            };
        } catch (error) {
            return {
                error: error.message,
                cost: 0,
                formattedCost: 'Não disponível',
                deliveryText: 'CEP inválido'
            };
        }
    }

    // Gerar texto de entrega
    getDeliveryText(estimatedDays) {
        if (estimatedDays.min === estimatedDays.max) {
            return `Entrega em ${estimatedDays.min} dia${estimatedDays.min > 1 ? 's' : ''}`;
        }
        return `Entrega em ${estimatedDays.min} a ${estimatedDays.max} dias úteis`;
    }
}

// ===== INSTÂNCIA GLOBAL =====
window.shippingCalculator = new ShippingCalculator();
