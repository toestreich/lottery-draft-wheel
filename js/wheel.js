class LotteryWheel {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.centerX = canvas.width / 2;
        this.centerY = canvas.height / 2;
        this.radius = Math.min(canvas.width, canvas.height) / 2 - 20;
        this.teams = [];
        this.segments = [];
        this.individualSlices = [];
        this.teamColors = {};
        this.currentRotation = 0;
        this.isSpinning = false;
        this.targetRotation = 0;
        this.animationId = null;
    }

    initializeLottery(teams, weights) {
        this.teams = teams;
        this.teamColors = Utils.assignTeamColors(teams);
        this.createIndividualSlices(teams, weights);
        this.draw();
    }

    setRemainingTeams(remainingTeams) {
        const remainingSlices = this.individualSlices.filter(slice => 
            remainingTeams.some(team => team.name === slice.teamName)
        );
        
        // Redistribute the remaining slices evenly around the wheel
        const totalRemainingSlices = remainingSlices.length;
        const anglePerSlice = 360 / totalRemainingSlices;
        
        // Keep the same relative order but redistribute angles
        this.segments = remainingSlices.map((slice, index) => ({
            ...slice,
            startAngle: index * anglePerSlice,
            endAngle: (index + 1) * anglePerSlice
        }));
        
        console.log('Updated segments for remaining teams:', this.segments.map(s => `${s.teamName}: ${s.startAngle}° to ${s.endAngle}°`));
        
        this.draw();
    }

    createIndividualSlices(teams, weights) {
        const totalEntries = weights.reduce((sum, weight) => sum + weight, 0);
        const anglePerSlice = 360 / totalEntries;
        
        const allSlices = [];
        teams.forEach((team, teamIndex) => {
            const weight = weights[teamIndex];
            for (let i = 0; i < weight; i++) {
                allSlices.push({
                    teamName: team.name,
                    team: team,
                    color: this.teamColors[team.name],
                    entryNumber: i + 1
                });
            }
        });

        const shuffledSlices = Utils.shuffleArray(allSlices);
        
        this.individualSlices = shuffledSlices.map((slice, index) => ({
            ...slice,
            startAngle: index * anglePerSlice,
            endAngle: (index + 1) * anglePerSlice
        }));

        this.segments = [...this.individualSlices];
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.save();
        this.ctx.translate(this.centerX, this.centerY);
        this.ctx.rotate(Utils.degreesToRadians(this.currentRotation));

        this.segments.forEach(segment => {
            this.drawSegment(segment);
        });

        this.ctx.restore();

        this.drawCenter();
        
        // Debug: log what's at the top only after spin completes
        if (this.segments.length > 0 && !this.isSpinning && this.showDebugAfterSpin) {
            const winner = this.getCurrentWinner();
            console.log('=== FINAL POSITION DEBUG ===');
            console.log('Current rotation:', this.currentRotation);
            console.log('Normalized rotation:', ((this.currentRotation % 360) + 360) % 360);
            
            this.segments.forEach((seg, i) => {
                console.log(`Segment ${i}: ${seg.teamName} from ${seg.startAngle}° to ${seg.endAngle}°`);
            });
            
            if (winner) {
                console.log('Winner under arrow:', winner.teamName);
            } else {
                console.log('NO WINNER FOUND - this is the problem!');
            }
            console.log('============================');
            this.showDebugAfterSpin = false; // Reset flag
        }
    }

    drawSegment(segment) {
        const startAngle = Utils.degreesToRadians(segment.startAngle);
        const endAngle = Utils.degreesToRadians(segment.endAngle);
        
        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);
        this.ctx.arc(0, 0, this.radius, startAngle, endAngle);
        this.ctx.closePath();

        this.ctx.fillStyle = segment.color;
        this.ctx.fill();
        
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        this.drawSegmentText(segment, startAngle, endAngle);
    }

    drawSegmentText(segment, startAngle, endAngle) {
        const midAngle = (startAngle + endAngle) / 2;
        const textRadius = this.radius * 0.7;
        
        this.ctx.save();
        this.ctx.translate(
            Math.cos(midAngle) * textRadius,
            Math.sin(midAngle) * textRadius
        );
        // Remove rotation to keep text horizontal
        
        this.ctx.fillStyle = Utils.getContrastColor(segment.color);
        this.ctx.font = 'bold 14px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        const segmentWidth = endAngle - startAngle;
        if (segmentWidth > 0.03) {
            const maxWidth = segmentWidth * this.radius * 0.8;
            this.ctx.fillText(segment.teamName, 0, 0, maxWidth);
        }
        
        this.ctx.restore();
    }

    drawCenter() {
        this.ctx.beginPath();
        this.ctx.arc(this.centerX, this.centerY, 15, 0, 2 * Math.PI);
        this.ctx.fillStyle = '#333';
        this.ctx.fill();
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 3;
        this.ctx.stroke();
    }

    selectRandomWinner() {
        console.log('Current segments available for selection:');
        this.segments.forEach((seg, i) => {
            console.log(`  ${i}: ${seg.teamName} (${seg.startAngle}° to ${seg.endAngle}°)`);
        });
        
        if (this.segments.length === 0) {
            console.error('No segments available for selection!');
            return null;
        }
        
        // Use weighted random selection from current segments
        const pool = [];
        this.segments.forEach((segment, index) => {
            // Each segment gets 1 entry in the pool (they're already weighted by size)
            pool.push(segment);
        });
        
        if (pool.length === 0) {
            console.error('Pool is empty!');
            return null;
        }
        
        const randomIndex = Math.floor(Math.random() * pool.length);
        const selectedSegment = pool[randomIndex];
        
        console.log(`Selected segment: ${selectedSegment.teamName} at index ${randomIndex}`);
        
        return selectedSegment;
    }

    calculateTargetAngle(targetSegment) {
        const segmentCenter = (targetSegment.startAngle + targetSegment.endAngle) / 2;
        const startingRotation = this.currentRotation;
        
        console.log('\n--- SIMPLE SPIN CALCULATION ---');
        console.log('Target segment:', targetSegment.teamName);
        console.log('Segment range:', targetSegment.startAngle, 'to', targetSegment.endAngle);
        console.log('Segment center:', segmentCenter);
        console.log('Starting wheel rotation:', startingRotation);
        
        // Simple logic: winning angle relative to current segments
        // We want the segment center to end up at the top (0°)
        // So the winning angle is just the segment center
        const winningAngle = segmentCenter;
        console.log('Winning angle (where arrow should point):', winningAngle);
        
        // Add 5-7 full rotations for drama
        const fullRotations = 5 + Math.random() * 2;
        const dramaticRotation = fullRotations * 360;
        
        // Total rotation = start + dramatic spins + winning offset
        const totalRotation = dramaticRotation + winningAngle;
        const finalRotation = startingRotation + totalRotation;
        
        console.log('Dramatic rotations (full spins):', fullRotations, '=', dramaticRotation, '°');
        console.log('Total rotation to add:', totalRotation);
        console.log('Final wheel rotation will be:', finalRotation);
        console.log('Final normalized position:', (finalRotation % 360 + 360) % 360);
        console.log('Arrow should point to segment containing:', winningAngle);
        console.log('--------------------------------\n');
        
        return totalRotation;
    }

    async spinToSegment(targetSegment) {
        if (this.isSpinning) return;
        
        this.isSpinning = true;
        this.expectedWinner = targetSegment.teamName; // Store for verification
        this.showDebugAfterSpin = true;
        this.targetRotation = this.currentRotation + this.calculateTargetAngle(targetSegment);
        
        const duration = 4000 + Math.random() * 2000;
        const startTime = Date.now();
        const startRotation = this.currentRotation;
        const totalRotation = this.targetRotation - startRotation;

        return new Promise((resolve) => {
            const animate = () => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                const easedProgress = Utils.easeOutCubic(progress);
                this.currentRotation = startRotation + (totalRotation * easedProgress);
                
                this.draw();

                if (progress < 1) {
                    this.animationId = requestAnimationFrame(animate);
                } else {
                    this.isSpinning = false;
                    console.log('\n--- SPIN COMPLETED ---');
                    console.log('Final rotation:', this.currentRotation);
                    console.log('Final normalized rotation:', ((this.currentRotation % 360) + 360) % 360);
                    
                    // Check what's actually under the arrow
                    const actualWinner = this.getCurrentWinner();
                    console.log('Team actually under arrow:', actualWinner ? actualWinner.teamName : 'NONE');
                    console.log('Expected winner was:', this.expectedWinner);
                    
                    if (actualWinner && this.expectedWinner && actualWinner.teamName !== this.expectedWinner) {
                        console.error('❌ MISMATCH! Expected:', this.expectedWinner, 'Got:', actualWinner.teamName);
                    } else if (actualWinner && this.expectedWinner && actualWinner.teamName === this.expectedWinner) {
                        console.log('✅ SUCCESS! Wheel landed on correct team');
                    }
                    console.log('---------------------\n');
                    
                    resolve();
                }
            };

            this.animationId = requestAnimationFrame(animate);
        });
    }

    getCurrentWinner() {
        // Simple logic: arrow always points at top (0°)
        // Find which segment contains 0° after accounting for wheel rotation
        const normalizedRotation = ((this.currentRotation % 360) + 360) % 360;
        
        // The position we're checking is just the normalized rotation
        // because the arrow is fixed at 0° and segments rotate with the wheel
        const arrowPosition = normalizedRotation;
        
        console.log('Finding winner: arrow at 0° is checking wheel position', arrowPosition);
        
        const winner = this.segments.find(segment => {
            const isInRange = arrowPosition >= segment.startAngle && arrowPosition < segment.endAngle;
            console.log(`  Checking ${segment.teamName} (${segment.startAngle}° to ${segment.endAngle}°): ${isInRange ? 'MATCH' : 'no'}`);
            return isInRange;
        });
        
        if (!winner) {
            console.log('No winner found! This should not happen.');
            console.log('Arrow position:', arrowPosition);
            console.log('Available segments:');
            this.segments.forEach((seg, i) => {
                console.log(`  ${i}: ${seg.teamName} (${seg.startAngle}° to ${seg.endAngle}°)`);
            });
        }
        
        return winner;
    }

    reset() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        this.currentRotation = 0;
        this.isSpinning = false;
        this.draw();
    }
}