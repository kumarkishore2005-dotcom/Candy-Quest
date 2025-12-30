// ========================================
// CANDY QUEST - Game Logic
// ========================================

// Game State
const game = {
    players: [],
    currentPlayerIndex: 0,
    difficulty: 'medium',
    boardSpaces: [],
    canvas: null,
    ctx: null,
    isRolling: false
};

// Character Options
const characters = [
    { id: 'unicorn', name: 'Unicorn', icon: '🦄', color: '#ff6b9d' },
    { id: 'dragon', name: 'Dragon', icon: '🐉', color: '#38ef7d' },
    { id: 'fairy', name: 'Fairy', icon: '🧚', color: '#667eea' },
    { id: 'knight', name: 'Knight', icon: '⚔️', color: '#f5576c' }
];

// Space Types
const spaceTypes = {
    normal: { icon: '⚪', color: '#e0e0e0' },
    coin: { icon: '🪙', color: '#ffd700', reward: 0.50 },
    treasure: { icon: '💎', color: '#ff69b4', reward: 1.00 },
    star: { icon: '⭐', color: '#ffeb3b', reward: 0.25 },
    rainbowBridge: { icon: '🌈', color: '#9c27b0', cost: 0.50, jump: 5 },
    woodenBridge: { icon: '🪵', color: '#8d6e63', jump: 3 },
    mushroomToll: { icon: '🍄', color: '#e91e63', cost: 0.25, penalty: -2 },
    spiderWeb: { icon: '🕷️', color: '#424242', cost: 0.50, penalty: 'skip' },
    river: { icon: '🌊', color: '#2196f3', cost: 0.25 },
    candyBoost: { icon: '🍭', color: '#ff4081', boost: 3 },
    magicSparkle: { icon: '🌟', color: '#ffc107', effect: 'rollAgain' },
    sleepyCloud: { icon: '😴', color: '#9e9e9e', effect: 'skip' },
    challenge: { icon: '📖', color: '#4caf50' }
};

// Challenge Questions Database
const challenges = {
    easy: {
        math: [
            { q: 'What is 5 + 3?', a: '8' },
            { q: 'What is 10 - 4?', a: '6' },
            { q: 'How many legs do 2 spiders have?', a: '16' },
            { q: 'If you have 10 candies and eat 4, how many are left?', a: '6' },
            { q: 'What is 2 + 2?', a: '4' }
        ],
        spelling: [
            { q: 'Spell: CANDY', a: 'candy' },
            { q: 'Spell: MAGIC', a: 'magic' },
            { q: 'Spell: HAPPY', a: 'happy' },
            { q: 'Spell: STAR', a: 'star' }
        ],
        riddles: [
            { q: 'What has hands but can\'t clap?', a: 'clock' },
            { q: 'What gets wetter the more it dries?', a: 'towel' },
            { q: 'What do bees make?', a: 'honey' }
        ],
        facts: [
            { q: 'How many colors are in a rainbow?', a: '7' },
            { q: 'What is the fastest land animal?', a: 'cheetah' }
        ]
    },
    medium: {
        math: [
            { q: 'What is 12 + 15?', a: '27' },
            { q: 'What is 20 - 8?', a: '12' },
            { q: 'What is 7 × 3?', a: '21' },
            { q: 'If a candy costs $0.75 and you have $2, how much change?', a: '1.25' },
            { q: 'What is half of 50?', a: '25' }
        ],
        spelling: [
            { q: 'Spell: TREASURE', a: 'treasure' },
            { q: 'Spell: RAINBOW', a: 'rainbow' },
            { q: 'Spell: ADVENTURE', a: 'adventure' }
        ],
        riddles: [
            { q: 'I\'m tall when I\'m young and short when I\'m old. What am I?', a: 'candle' },
            { q: 'What has a face and two hands but no arms or legs?', a: 'clock' }
        ],
        facts: [
            { q: 'What planet is known as the Red Planet?', a: 'mars' },
            { q: 'How many days are in a year?', a: '365' }
        ]
    },
    hard: {
        math: [
            { q: 'What is 12 × 8?', a: '96' },
            { q: 'What is 144 ÷ 12?', a: '12' },
            { q: 'If you buy 3 candies at $1.25 each, what\'s the total?', a: '3.75' },
            { q: 'What is 15% of 100?', a: '15' }
        ],
        spelling: [
            { q: 'Spell: MYSTERIOUS', a: 'mysterious' },
            { q: 'Spell: MAGNIFICENT', a: 'magnificent' },
            { q: 'Spell: EXTRAORDINARY', a: 'extraordinary' }
        ],
        riddles: [
            { q: 'The more you take, the more you leave behind. What am I?', a: 'footsteps' },
            { q: 'What can travel around the world while staying in a corner?', a: 'stamp' }
        ],
        facts: [
            { q: 'What is the largest ocean on Earth?', a: 'pacific' },
            { q: 'How many continents are there?', a: '7' }
        ]
    }
};

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    initializeStartScreen();
    setupEventListeners();
});

function initializeStartScreen() {
    const characterGrid = document.getElementById('characterSelection');
    characters.forEach(char => {
        const card = document.createElement('div');
        card.className = 'character-card';
        card.dataset.charId = char.id;
        card.innerHTML = `
            <div class="character-icon">${char.icon}</div>
            <div class="character-name">${char.name}</div>
            <div class="player-label"></div>
        `;
        card.addEventListener('click', () => selectCharacter(char.id));
        characterGrid.appendChild(card);
    });
}

function setupEventListeners() {
    // Player count selection
    document.querySelectorAll('.player-count-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.player-count-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            updateCharacterSelection();
        });
    });

    // Difficulty selection
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            game.difficulty = e.target.dataset.level;
        });
    });

    // Start game
    document.getElementById('startGameBtn').addEventListener('click', startGame);

    // Roll dice
    document.getElementById('rollDiceBtn').addEventListener('click', rollDice);

    // Play again
    document.getElementById('playAgainBtn').addEventListener('click', () => location.reload());

    // Challenge modal
    document.getElementById('submitAnswer').addEventListener('click', checkChallengeAnswer);
    document.getElementById('skipChallenge').addEventListener('click', skipChallenge);

    // Result modal
    document.getElementById('resultOk').addEventListener('click', () => {
        document.getElementById('resultModal').classList.remove('active');
        nextTurn();
    });

    // Audio controls
    document.getElementById('muteBtn').addEventListener('click', toggleMute);
    document.getElementById('volumeSlider').addEventListener('input', (e) => {
        // Volume control would be implemented here with actual audio
        console.log('Volume:', e.target.value);
    });
}

let selectedCharacters = [];

function selectCharacter(charId) {
    const playerCount = parseInt(document.querySelector('.player-count-btn.active').dataset.count);
    const card = document.querySelector(`[data-char-id="${charId}"]`);

    if (selectedCharacters.includes(charId)) {
        // Deselect
        selectedCharacters = selectedCharacters.filter(id => id !== charId);
        card.classList.remove('selected');
        card.querySelector('.player-label').textContent = '';
    } else if (selectedCharacters.length < playerCount) {
        // Select
        selectedCharacters.push(charId);
        card.classList.add('selected');
        card.querySelector('.player-label').textContent = `Player ${selectedCharacters.length}`;
    }
}

function updateCharacterSelection() {
    selectedCharacters = [];
    document.querySelectorAll('.character-card').forEach(card => {
        card.classList.remove('selected');
        card.querySelector('.player-label').textContent = '';
    });
}

// ========================================
// GAME START
// ========================================

function startGame() {
    const playerCount = parseInt(document.querySelector('.player-count-btn.active').dataset.count);

    if (selectedCharacters.length !== playerCount) {
        alert(`Please select exactly ${playerCount} characters!`);
        return;
    }

    // Initialize players
    game.players = selectedCharacters.map((charId, index) => {
        const char = characters.find(c => c.id === charId);
        return {
            id: index,
            character: char,
            position: 0,
            money: 1.00,
            skipNextTurn: false
        };
    });

    // Generate board
    generateBoard();

    // Setup canvas
    game.canvas = document.getElementById('gameBoard');
    game.ctx = game.canvas.getContext('2d');

    // Create player cards
    createPlayerCards();

    // Draw initial board
    drawBoard();

    // Switch to game screen
    document.getElementById('startScreen').classList.remove('active');
    document.getElementById('gameScreen').classList.add('active');

    updateCurrentPlayerIndicator();
}

function generateBoard() {
    const totalSpaces = 30;
    game.boardSpaces = [];

    // Start space
    game.boardSpaces.push({ type: 'start', ...spaceTypes.normal });

    // Generate path with varied spaces
    for (let i = 1; i < totalSpaces - 1; i++) {
        let spaceType;
        const rand = Math.random();

        if (rand < 0.15) spaceType = 'coin';
        else if (rand < 0.20) spaceType = 'treasure';
        else if (rand < 0.25) spaceType = 'star';
        else if (rand < 0.30) spaceType = 'challenge';
        else if (rand < 0.35) spaceType = 'candyBoost';
        else if (rand < 0.40) spaceType = 'magicSparkle';
        else if (rand < 0.43) spaceType = 'rainbowBridge';
        else if (rand < 0.46) spaceType = 'woodenBridge';
        else if (rand < 0.49) spaceType = 'mushroomToll';
        else if (rand < 0.52) spaceType = 'spiderWeb';
        else if (rand < 0.55) spaceType = 'river';
        else if (rand < 0.58) spaceType = 'sleepyCloud';
        else spaceType = 'normal';

        game.boardSpaces.push({ type: spaceType, ...spaceTypes[spaceType] });
    }

    // End space (Candy Station)
    game.boardSpaces.push({ type: 'end', icon: '🍬', color: '#ff1744' });
}

function createPlayerCards() {
    const container = document.getElementById('playerCards');
    container.innerHTML = '';

    game.players.forEach(player => {
        const card = document.createElement('div');
        card.className = 'player-card';
        card.id = `player-card-${player.id}`;
        card.innerHTML = `
            <div class="player-card-header">
                <div class="player-card-icon">${player.character.icon}</div>
                <div class="player-card-name">${player.character.name}</div>
            </div>
            <div class="player-card-money">$${player.money.toFixed(2)}</div>
        `;
        container.appendChild(card);
    });
}

// ========================================
// BOARD DRAWING
// ========================================

function drawBoard() {
    const canvas = game.canvas;
    const ctx = game.ctx;
    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw path
    const spaceSize = 60;
    const padding = 50;
    const pathPoints = generatePathPoints(game.boardSpaces.length, width, height, padding);

    // Draw connections
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 8;
    ctx.beginPath();
    pathPoints.forEach((point, i) => {
        if (i === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
    });
    ctx.stroke();

    // Draw spaces
    game.boardSpaces.forEach((space, index) => {
        const point = pathPoints[index];

        // Space circle
        ctx.fillStyle = space.color;
        ctx.beginPath();
        ctx.arc(point.x, point.y, spaceSize / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Space icon
        ctx.font = '32px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(space.icon, point.x, point.y);

        // Space number
        ctx.font = 'bold 14px Arial';
        ctx.fillStyle = '#333';
        ctx.fillText(index, point.x, point.y + spaceSize / 2 + 15);
    });

    // Draw players
    game.players.forEach(player => {
        const point = pathPoints[player.position];
        const offset = player.id * 15 - 22; // Offset players so they don't overlap

        ctx.font = '28px Arial';
        ctx.fillText(player.character.icon, point.x + offset, point.y - spaceSize / 2 - 20);
    });

    // Store path points for later use
    game.pathPoints = pathPoints;
}

function generatePathPoints(count, width, height, padding) {
    const points = [];
    const cols = 6;
    const rows = Math.ceil(count / cols);
    const spaceX = (width - 2 * padding) / (cols - 1);
    const spaceY = (height - 2 * padding) / (rows - 1);

    let x = padding;
    let y = height - padding;
    let direction = 1; // 1 = right, -1 = left
    let row = 0;

    for (let i = 0; i < count; i++) {
        points.push({ x, y });

        if ((i + 1) % cols === 0 && i < count - 1) {
            // Move up and change direction
            row++;
            y = height - padding - row * spaceY;
            direction *= -1;
        } else {
            x += spaceX * direction;
        }
    }

    return points;
}

// ========================================
// GAME PLAY
// ========================================

function updateCurrentPlayerIndicator() {
    const currentPlayer = game.players[game.currentPlayerIndex];
    document.getElementById('currentPlayerIndicator').textContent =
        `${currentPlayer.character.icon} ${currentPlayer.character.name}'s Turn!`;

    // Highlight current player card
    document.querySelectorAll('.player-card').forEach(card => card.classList.remove('active'));
    document.getElementById(`player-card-${currentPlayer.id}`).classList.add('active');
}

function rollDice() {
    if (game.isRolling) return;

    const currentPlayer = game.players[game.currentPlayerIndex];

    // Check if player should skip turn
    if (currentPlayer.skipNextTurn) {
        showResult('😴 Skipped Turn!', 'You were sleeping! Your turn is skipped.');
        currentPlayer.skipNextTurn = false;
        nextTurn();
        return;
    }

    game.isRolling = true;
    const diceEl = document.getElementById('dice');
    const rollBtn = document.getElementById('rollDiceBtn');

    diceEl.classList.add('rolling');
    rollBtn.disabled = true;

    // Animate dice roll
    let rollCount = 0;
    const rollInterval = setInterval(() => {
        diceEl.textContent = Math.floor(Math.random() * 6) + 1;
        rollCount++;

        if (rollCount >= 10) {
            clearInterval(rollInterval);
            const finalRoll = Math.floor(Math.random() * 6) + 1;
            diceEl.textContent = finalRoll;
            diceEl.classList.remove('rolling');

            setTimeout(() => {
                movePlayer(finalRoll);
                game.isRolling = false;
                rollBtn.disabled = false;
            }, 500);
        }
    }, 100);
}

function movePlayer(spaces) {
    const currentPlayer = game.players[game.currentPlayerIndex];
    const targetPosition = Math.min(currentPlayer.position + spaces, game.boardSpaces.length - 1);

    // Animate movement
    let currentPos = currentPlayer.position;
    const moveInterval = setInterval(() => {
        if (currentPos < targetPosition) {
            currentPos++;
            currentPlayer.position = currentPos;
            drawBoard();
        } else {
            clearInterval(moveInterval);
            handleSpaceLanding();
        }
    }, 300);
}

function handleSpaceLanding() {
    const currentPlayer = game.players[game.currentPlayerIndex];
    const space = game.boardSpaces[currentPlayer.position];

    // Check if player reached the end
    if (currentPlayer.position === game.boardSpaces.length - 1) {
        endGame();
        return;
    }

    // Handle different space types
    switch (space.type) {
        case 'coin':
        case 'treasure':
        case 'star':
            collectMoney(space.reward);
            break;
        case 'rainbowBridge':
            showChoice(
                '🌈 Rainbow Bridge!',
                `Pay $${space.cost.toFixed(2)} to jump ahead ${space.jump} spaces?`,
                () => {
                    if (currentPlayer.money >= space.cost) {
                        currentPlayer.money -= space.cost;
                        movePlayer(space.jump);
                    } else {
                        showResult('❌ Not Enough Money!', 'You don\'t have enough money to use the bridge.');
                        nextTurn();
                    }
                },
                () => nextTurn()
            );
            return;
        case 'woodenBridge':
            showResult('🪵 Wooden Bridge!', `Free shortcut! Moving ${space.jump} spaces ahead!`);
            setTimeout(() => {
                movePlayer(space.jump);
            }, 1500);
            return;
        case 'mushroomToll':
            showChoice(
                '🍄 Mushroom Toll!',
                `Pay $${space.cost.toFixed(2)} or go back ${Math.abs(space.penalty)} spaces?`,
                () => {
                    if (currentPlayer.money >= space.cost) {
                        currentPlayer.money -= space.cost;
                        updatePlayerCard(currentPlayer);
                        nextTurn();
                    } else {
                        showResult('❌ Not Enough Money!', 'You don\'t have enough money. Going back!');
                        setTimeout(() => {
                            currentPlayer.position = Math.max(0, currentPlayer.position + space.penalty);
                            drawBoard();
                            nextTurn();
                        }, 1500);
                    }
                },
                () => {
                    currentPlayer.position = Math.max(0, currentPlayer.position + space.penalty);
                    drawBoard();
                    nextTurn();
                }
            );
            return;
        case 'spiderWeb':
            showChoice(
                '🕷️ Spider Web!',
                `Pay $${space.cost.toFixed(2)} to break free or skip next turn?`,
                () => {
                    if (currentPlayer.money >= space.cost) {
                        currentPlayer.money -= space.cost;
                        updatePlayerCard(currentPlayer);
                        nextTurn();
                    } else {
                        showResult('❌ Not Enough Money!', 'You\'re stuck! Skipping next turn.');
                        currentPlayer.skipNextTurn = true;
                        setTimeout(nextTurn, 1500);
                    }
                },
                () => {
                    currentPlayer.skipNextTurn = true;
                    nextTurn();
                }
            );
            return;
        case 'river':
            if (currentPlayer.money >= space.cost) {
                currentPlayer.money -= space.cost;
                updatePlayerCard(currentPlayer);
                showResult('🌊 River Crossing!', `Paid $${space.cost.toFixed(2)} to cross safely.`);
            } else {
                showResult('🌊 River Crossing!', 'Free crossing this time!');
            }
            setTimeout(nextTurn, 1500);
            return;
        case 'candyBoost':
            showResult('🍭 Candy Boost!', `Sweet! Moving ${space.boost} extra spaces!`);
            setTimeout(() => {
                movePlayer(space.boost);
            }, 1500);
            return;
        case 'magicSparkle':
            showResult('🌟 Magic Sparkle!', 'Roll again!');
            setTimeout(() => {
                document.getElementById('resultModal').classList.remove('active');
                // Don't call nextTurn, let player roll again
            }, 1500);
            return;
        case 'sleepyCloud':
            showResult('😴 Sleepy Cloud!', 'You fell asleep! Skip next turn.');
            currentPlayer.skipNextTurn = true;
            setTimeout(nextTurn, 1500);
            return;
        case 'challenge':
            showChallengeCard();
            return;
        default:
            nextTurn();
    }
}

function collectMoney(amount) {
    const currentPlayer = game.players[game.currentPlayerIndex];
    currentPlayer.money += amount;
    updatePlayerCard(currentPlayer);
    showResult('💰 Money Collected!', `You earned $${amount.toFixed(2)}!`);
    setTimeout(nextTurn, 1500);
}

function updatePlayerCard(player) {
    const card = document.getElementById(`player-card-${player.id}`);
    card.querySelector('.player-card-money').textContent = `$${player.money.toFixed(2)}`;
}

function showChoice(title, description, onYes, onNo) {
    document.getElementById('choiceTitle').textContent = title;
    document.getElementById('choiceDescription').textContent = description;
    document.getElementById('choiceYes').textContent = 'Yes';
    document.getElementById('choiceNo').textContent = 'No';

    document.getElementById('choiceYes').onclick = () => {
        document.getElementById('choiceModal').classList.remove('active');
        onYes();
    };

    document.getElementById('choiceNo').onclick = () => {
        document.getElementById('choiceModal').classList.remove('active');
        onNo();
    };

    document.getElementById('choiceModal').classList.add('active');
}

function showResult(title, message) {
    document.getElementById('resultTitle').textContent = title;
    document.getElementById('resultMessage').textContent = message;
    document.getElementById('resultModal').classList.add('active');
}

// ========================================
// CHALLENGE CARDS
// ========================================

let currentChallenge = null;

function showChallengeCard() {
    const categories = Object.keys(challenges[game.difficulty]);
    const category = categories[Math.floor(Math.random() * categories.length)];
    const questionSet = challenges[game.difficulty][category];
    const question = questionSet[Math.floor(Math.random() * questionSet.length)];

    currentChallenge = { category, question };

    const categoryIcons = {
        math: '🔢 Math Challenge',
        spelling: '📝 Spelling Challenge',
        riddles: '🧠 Riddle Challenge',
        facts: '🌍 Fun Facts Challenge'
    };

    document.getElementById('challengeCategory').textContent = categoryIcons[category];
    document.getElementById('challengeQuestion').textContent = question.q;
    document.getElementById('challengeAnswer').value = '';
    document.getElementById('challengeModal').classList.add('active');
    document.getElementById('challengeAnswer').focus();
}

function checkChallengeAnswer() {
    const userAnswer = document.getElementById('challengeAnswer').value.trim().toLowerCase();
    const correctAnswer = currentChallenge.question.a.toLowerCase();

    document.getElementById('challengeModal').classList.remove('active');

    if (userAnswer === correctAnswer) {
        const currentPlayer = game.players[game.currentPlayerIndex];
        currentPlayer.money += 0.50;
        updatePlayerCard(currentPlayer);

        showResult('✅ Correct!', 'Great job! You earned $0.50 and move forward 2 spaces!');
        setTimeout(() => {
            document.getElementById('resultModal').classList.remove('active');
            movePlayer(2);
        }, 2000);
    } else {
        showResult('❌ Not Quite!', `The correct answer was: ${currentChallenge.question.a}\n\nKeep trying!`);
        setTimeout(nextTurn, 2500);
    }
}

function skipChallenge() {
    document.getElementById('challengeModal').classList.remove('active');
    showResult('❓ Challenge Skipped', 'Maybe next time!');
    setTimeout(nextTurn, 1500);
}

// ========================================
// GAME FLOW
// ========================================

function nextTurn() {
    game.currentPlayerIndex = (game.currentPlayerIndex + 1) % game.players.length;
    updateCurrentPlayerIndicator();
}

function endGame() {
    // Find winner (first to finish)
    const winner = game.players[game.currentPlayerIndex];

    // Find richest player
    const richest = game.players.reduce((prev, current) =>
        (prev.money > current.money) ? prev : current
    );

    // Sort players by position and money
    const standings = [...game.players].sort((a, b) => {
        if (b.position !== a.position) return b.position - a.position;
        return b.money - a.money;
    });

    // Show win screen
    document.getElementById('gameScreen').classList.remove('active');
    document.getElementById('winScreen').classList.add('active');

    let announcement = `🏆 ${winner.character.icon} ${winner.character.name} reached the Candy Station first!<br>`;
    announcement += `💰 ${richest.character.icon} ${richest.character.name} collected the most money: $${richest.money.toFixed(2)}!`;

    document.getElementById('winnerAnnouncement').innerHTML = announcement;

    // Show standings
    const standingsHTML = standings.map((player, index) => `
        <div class="standing-item ${index === 0 ? 'first' : ''}">
            <span>${player.character.icon} ${player.character.name}</span>
            <span>$${player.money.toFixed(2)}</span>
        </div>
    `).join('');

    document.getElementById('finalStandings').innerHTML = standingsHTML;

    // Create confetti
    createConfetti();
}

function createConfetti() {
    const confetti = document.querySelector('.confetti');
    const colors = ['#ff6b9d', '#667eea', '#f5576c', '#38ef7d', '#ffd700'];

    for (let i = 0; i < 50; i++) {
        const piece = document.createElement('div');
        piece.style.position = 'absolute';
        piece.style.width = '10px';
        piece.style.height = '10px';
        piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        piece.style.left = Math.random() * 100 + '%';
        piece.style.top = '-10px';
        piece.style.borderRadius = '50%';
        piece.style.animation = `fall ${2 + Math.random() * 3}s linear infinite`;
        piece.style.animationDelay = Math.random() * 2 + 's';
        confetti.appendChild(piece);
    }
}

// ========================================
// AUDIO (Placeholder)
// ========================================

function toggleMute() {
    const btn = document.getElementById('muteBtn');
    // Toggle mute state
    // In a full implementation, this would mute/unmute actual audio
    btn.textContent = btn.textContent === '🔊' ? '🔇' : '🔊';
}

// Add CSS animation for confetti
const style = document.createElement('style');
style.textContent = `
    @keyframes fall {
        to {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
