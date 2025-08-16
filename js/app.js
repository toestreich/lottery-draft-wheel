class DraftLotteryApp {
    constructor() {
        this.teams = [];
        this.draftOrder = [];
        this.currentPick = 0;
        this.wheel = null;
        
        this.initializeElements();
        this.bindEvents();
        this.generateTeamInputs();
    }

    initializeElements() {
        this.teamCountSelect = document.getElementById('team-count');
        this.teamsListContainer = document.getElementById('teams-list');
        this.startLotteryBtn = document.getElementById('start-lottery');
        this.spinWheelBtn = document.getElementById('spin-wheel');
        this.nextSpinBtn = document.getElementById('next-spin');
        this.resetLotteryBtn = document.getElementById('reset-lottery');
        this.newLotteryBtn = document.getElementById('new-lottery');
        
        this.setupSection = document.querySelector('.setup-section');
        this.lotterySection = document.getElementById('lottery-section');
        this.resultsSection = document.getElementById('results-section');
        this.resultsList = document.getElementById('results-list');
        
        this.canvas = document.getElementById('lottery-wheel');
        this.wheel = new LotteryWheel(this.canvas);
        this.legendItems = document.getElementById('legend-items');
    }

    bindEvents() {
        this.teamCountSelect.addEventListener('change', () => {
            this.generateTeamInputs();
        });

        this.startLotteryBtn.addEventListener('click', () => {
            this.startLottery();
        });

        this.spinWheelBtn.addEventListener('click', () => {
            this.spinForNextPick();
        });

        if (this.nextSpinBtn) {
            this.nextSpinBtn.addEventListener('click', () => {
                this.prepareNextSpin();
            });
        }

        this.resetLotteryBtn.addEventListener('click', () => {
            this.resetLottery();
        });

        this.newLotteryBtn.addEventListener('click', () => {
            this.newLottery();
        });
    }

    generateTeamInputs() {
        const teamCount = parseInt(this.teamCountSelect.value);
        this.teamsListContainer.innerHTML = '';

        for (let i = 0; i < teamCount; i++) {
            const teamDiv = document.createElement('div');
            teamDiv.className = 'team-input';
            
            teamDiv.innerHTML = `
                <label>${Utils.formatOrdinal(i + 1)} Place:</label>
                <input type="text" placeholder="Team ${i + 1}" data-team-index="${i}">
                <span class="entry-count" id="entry-count-${i}"></span>
            `;
            
            this.teamsListContainer.appendChild(teamDiv);
        }
        
        this.updateEntryCountsDisplay();
        
        document.querySelectorAll('input[name="weighting"]').forEach(radio => {
            radio.addEventListener('change', () => this.updateEntryCountsDisplay());
        });
    }

    validateTeams() {
        const inputs = this.teamsListContainer.querySelectorAll('input');
        const teams = [];
        
        inputs.forEach((input, index) => {
            const teamName = input.value.trim() || `Team ${index + 1}`;
            teams.push({
                name: teamName,
                standing: index + 1
            });
        });

        return teams;
    }

    getSelectedWeighting() {
        const weightingRadio = document.querySelector('input[name="weighting"]:checked');
        return weightingRadio ? weightingRadio.value : 'linear';
    }

    updateEntryCountsDisplay() {
        const teamCount = parseInt(this.teamCountSelect.value);
        const weighting = this.getSelectedWeighting();
        const dummyTeams = Array.from({length: teamCount}, (_, i) => ({name: `Team ${i + 1}`, standing: i + 1}));
        const weights = Lottery.calculateWeights(dummyTeams, weighting);
        
        weights.forEach((weight, index) => {
            const entryCountElement = document.getElementById(`entry-count-${index}`);
            if (entryCountElement) {
                entryCountElement.textContent = `(${weight} entries)`;
            }
        });
    }

    startLottery() {
        this.teams = this.validateTeams();
        const weighting = this.getSelectedWeighting();
        
        // Don't predetermine entire draft order - do it pick by pick
        this.draftOrder = [];
        this.currentPick = 0;
        
        const weights = Lottery.calculateWeights(this.teams, weighting);
        this.wheel.initializeLottery(this.teams, weights);
        this.createTeamLegend();
        
        this.setupSection.style.display = 'none';
        this.lotterySection.style.display = 'block';
        
        this.setupWheelForNextPick();
    }

    setupWheelForNextPick() {
        const remainingTeams = this.teams.filter(team => 
            !this.draftOrder.some(pick => pick.team.name === team.name)
        );
        
        if (remainingTeams.length === 0) {
            this.showResults();
            return;
        }

        this.wheel.setRemainingTeams(remainingTeams);
        this.spinWheelBtn.disabled = false;
        this.spinWheelBtn.textContent = `SPIN FOR ${Utils.formatOrdinal(this.currentPick + 1)} PICK`;
    }

    async spinForNextPick() {
        try {
            this.spinWheelBtn.disabled = true;
            this.spinWheelBtn.textContent = 'SPINNING...';

            console.log(`\n=== STARTING PICK #${this.currentPick + 1} ===`);
            
            // Log current state before selection
            const remainingTeams = this.teams.filter(team => 
                !this.draftOrder.some(pick => pick.team.name === team.name)
            );
            console.log('Remaining teams:', remainingTeams.map(t => t.name));
            
            // Select winner from current wheel segments (not predetermined)
            const winnerSegment = this.wheel.selectRandomWinner();
            if (!winnerSegment) {
                throw new Error('No winner segment found');
            }
            
            console.log('App selected winner segment:', winnerSegment.teamName);
            console.log('Winner segment details:', {
                teamName: winnerSegment.teamName,
                startAngle: winnerSegment.startAngle,
                endAngle: winnerSegment.endAngle
            });
            
            // Add to draft order
            this.draftOrder.push({
                team: winnerSegment.team,
                pick: this.currentPick + 1,
                segment: winnerSegment
            });
            
            // Spin to that segment
            console.log('About to spin to segment...');
            await this.wheel.spinToSegment(winnerSegment);
            
            // Show results and wait for user to continue
            await Utils.sleep(1000);
            
            // Verify the spin result matches our expectation
            const actualWinner = this.wheel.getCurrentWinner();
            console.log('Post-spin verification:');
            console.log('  Expected:', winnerSegment.teamName);
            console.log('  Actual:', actualWinner ? actualWinner.teamName : 'NONE');
            
            this.updateResults();
            
            // NOW update the wheel for next pick (after current spin is complete)
            const remainingTeamsAfterSpin = this.teams.filter(team => 
                !this.draftOrder.some(pick => pick.team.name === team.name)
            );
            console.log('Updating wheel segments for remaining teams after spin:', remainingTeamsAfterSpin.map(t => t.name));
            this.wheel.setRemainingTeams(remainingTeamsAfterSpin);
            
            // Hide spin button, show next button or finish
            this.spinWheelBtn.style.display = 'none';
            
            const stillRemainingTeams = this.teams.filter(team => 
                !this.draftOrder.some(pick => pick.team.name === team.name)
            );
            
            if (stillRemainingTeams.length > 0) {
                if (this.nextSpinBtn) {
                    this.nextSpinBtn.style.display = 'inline-block';
                    this.nextSpinBtn.textContent = `CONTINUE TO ${Utils.formatOrdinal(this.currentPick + 2)} PICK`;
                }
            } else {
                // This was the last pick
                if (this.nextSpinBtn) {
                    this.nextSpinBtn.textContent = 'VIEW FINAL RESULTS';
                    this.nextSpinBtn.style.display = 'inline-block';
                }
            }
        } catch (error) {
            console.error('Error during spin:', error);
            // Reset button state on error
            this.spinWheelBtn.disabled = false;
            this.spinWheelBtn.textContent = `SPIN FOR ${Utils.formatOrdinal(this.currentPick + 1)} PICK`;
            this.spinWheelBtn.style.display = 'inline-block';
        }
    }

    updateResults() {
        const pick = this.draftOrder[this.currentPick];
        const resultItem = document.createElement('div');
        resultItem.className = `result-item ${this.currentPick === 0 ? 'first-pick' : ''}`;
        
        resultItem.innerHTML = `
            <span class="draft-pick">${Utils.formatOrdinal(pick.pick)} Pick</span>
            <span class="team-name">${pick.team.name}</span>
        `;
        
        this.resultsList.appendChild(resultItem);
        this.resultsSection.style.display = 'block';
    }

    showResults() {
        this.lotterySection.style.display = 'none';
        this.resultsSection.style.display = 'block';
        
        this.resultsList.innerHTML = '';
        this.draftOrder.forEach(pick => {
            const resultItem = document.createElement('div');
            resultItem.className = `result-item ${pick.pick === 1 ? 'first-pick' : ''}`;
            
            resultItem.innerHTML = `
                <span class="draft-pick">${Utils.formatOrdinal(pick.pick)} Pick</span>
                <span class="team-name">${pick.team.name}</span>
            `;
            
            this.resultsList.appendChild(resultItem);
        });
    }

    resetLottery() {
        this.wheel.reset();
        this.currentPick = 0;
        this.resultsList.innerHTML = '';
        this.resultsSection.style.display = 'none';
        this.setupWheelForNextPick();
    }

    newLottery() {
        this.teams = [];
        this.draftOrder = [];
        this.currentPick = 0;
        this.wheel.reset();
        
        this.setupSection.style.display = 'block';
        this.lotterySection.style.display = 'none';
        this.resultsSection.style.display = 'none';
        this.resultsList.innerHTML = '';
        
        this.generateTeamInputs();
    }

    createTeamLegend() {
        if (!this.legendItems) return;
        
        this.legendItems.innerHTML = '';
        
        this.teams.forEach(team => {
            const legendItem = document.createElement('div');
            legendItem.className = 'legend-item';
            legendItem.id = `legend-${team.name.replace(/\\s+/g, '-')}`;
            
            const teamColor = this.wheel.teamColors[team.name];
            
            legendItem.innerHTML = `
                <div class="legend-color" style="background-color: ${teamColor}"></div>
                <div class="legend-name">${team.name}</div>
            `;
            
            this.legendItems.appendChild(legendItem);
        });
    }

    updateLegend() {
        if (!this.legendItems) return;
        
        const eliminatedTeams = this.draftOrder.map(pick => pick.team.name);
        
        this.teams.forEach(team => {
            const legendItem = document.getElementById(`legend-${team.name.replace(/\\s+/g, '-')}`);
            if (legendItem) {
                if (eliminatedTeams.includes(team.name)) {
                    legendItem.classList.add('eliminated');
                } else {
                    legendItem.classList.remove('eliminated');
                }
            }
        });
    }

    prepareNextSpin() {
        this.currentPick++;
        
        const remainingTeams = this.teams.filter(team => 
            !this.draftOrder.some(pick => pick.team.name === team.name)
        );
        
        if (remainingTeams.length === 0) {
            this.showResults();
            return;
        }
        
        // Hide next button, show spin button
        if (this.nextSpinBtn) {
            this.nextSpinBtn.style.display = 'none';
        }
        if (this.spinWheelBtn) {
            this.spinWheelBtn.style.display = 'inline-block';
        }
        
        // Setup wheel for the next pick
        this.setupWheelForNextPick();
        this.updateLegend();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new DraftLotteryApp();
});