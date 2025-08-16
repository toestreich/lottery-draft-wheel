const Lottery = {
    calculateWeights(teams, weightingType) {
        const numTeams = teams.length;
        let weights = [];

        switch (weightingType) {
            case 'linear':
                for (let i = 0; i < numTeams; i++) {
                    weights.push(numTeams - i);
                }
                break;

            case 'logarithmic':
                for (let i = 0; i < numTeams; i++) {
                    const position = i + 1;
                    const weight = Math.ceil(20 * Math.log(numTeams + 2 - position) / Math.log(numTeams + 1));
                    weights.push(Math.max(1, weight));
                }
                break;

            default:
                weights = new Array(numTeams).fill(1);
        }

        return weights.reverse();
    },

    createWeightedPool(teams, weights) {
        const pool = [];
        
        teams.forEach((team, index) => {
            const weight = weights[index];
            for (let i = 0; i < weight; i++) {
                pool.push(index);
            }
        });

        return pool;
    },

    selectRandomFromPool(pool) {
        const randomIndex = Math.floor(Math.random() * pool.length);
        return pool[randomIndex];
    },

    generateDraftOrder(teams, weightingType) {
        const weights = this.calculateWeights(teams, weightingType);
        const draftOrder = [];
        const remainingTeams = [...teams];
        const remainingWeights = [...weights];

        while (remainingTeams.length > 0) {
            const pool = this.createWeightedPool(remainingTeams, remainingWeights);
            const selectedIndex = this.selectRandomFromPool(pool);
            
            draftOrder.push({
                team: remainingTeams[selectedIndex],
                originalIndex: teams.indexOf(remainingTeams[selectedIndex]),
                pick: draftOrder.length + 1,
                weight: remainingWeights[selectedIndex]
            });

            remainingTeams.splice(selectedIndex, 1);
            remainingWeights.splice(selectedIndex, 1);
        }

        return draftOrder;
    },

    getWeightingDescription(weightingType, numTeams) {
        switch (weightingType) {
            case 'linear':
                return `Last place team has ${numTeams} entries, decreasing by 1 for each better finish`;
            case 'logarithmic':
                return 'Heavily weighted toward worse-finishing teams using logarithmic distribution';
            default:
                return 'Equal odds for all teams';
        }
    },

    calculateOdds(weights) {
        const total = weights.reduce((sum, weight) => sum + weight, 0);
        return weights.map(weight => ((weight / total) * 100).toFixed(1));
    }
};